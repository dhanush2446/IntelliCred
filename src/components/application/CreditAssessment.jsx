import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, TrendingUp, Shield, Landmark, Boxes, FileWarning } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

const recommendationConfig = {
  "Approve": { color: "bg-emerald-100 text-emerald-800 border-emerald-200", text: "APPROVE" },
  "Approve with Conditions": { color: "bg-amber-100 text-amber-800 border-amber-200", text: "APPROVE WITH CONDITIONS" },
  "Refer to Committee": { color: "bg-blue-100 text-blue-800 border-blue-200", text: "REFER TO COMMITTEE" },
  "Reject": { color: "bg-red-100 text-red-800 border-red-200", text: "REJECT" },
};

export default function CreditAssessment({ application }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const queryClient = useQueryClient();

  const { data: documents = [] } = useQuery({
    queryKey: ["documents", application.id],
    queryFn: () => base44.entities.FinancialDocument.filter({ application_id: application.id }),
  });

  const { data: findings = [] } = useQuery({
    queryKey: ["research", application.id],
    queryFn: () => base44.entities.ResearchFinding.filter({ application_id: application.id }),
  });

  const { data: notes = [] } = useQuery({
    queryKey: ["notes", application.id],
    queryFn: () => base44.entities.OfficerNote.filter({ application_id: application.id }),
  });

  const generateCAM = async () => {
    setIsGenerating(true);

    const documentSummaries = documents
      .filter((d) => d.extracted_data)
      .map((d) => `[${d.document_type} - ${d.financial_year || "N/A"}]: ${d.key_findings || ""} Risk Flags: ${d.risk_flags || "None"}`)
      .join("\n");

    const researchSummaries = findings
      .map((f) => `[${f.research_type} - ${f.sentiment}/${f.impact_level}] ${f.title}: ${f.summary}`)
      .join("\n");

    const officerNotes = notes
      .map((n) => `[${n.note_type} - ${n.risk_impact || "N/A"}] ${n.title}: ${n.content}`)
      .join("\n");

    const prompt = `You are a senior credit analyst at an Indian commercial bank. Generate a comprehensive Credit Appraisal Memo (CAM) for the following corporate loan application.

## APPLICANT DETAILS
Company: ${application.company_name}
Sector: ${application.sector}
CIN: ${application.cin_number || "N/A"}
GSTIN: ${application.gstin || "N/A"}
Promoters: ${application.promoter_names || "N/A"}
Loan Type: ${application.loan_type || "N/A"}
Requested Amount: ₹${application.requested_loan_amount || 0} Lakhs
Purpose: ${application.loan_purpose || "N/A"}
Annual Turnover: ₹${application.annual_turnover || 0} Lakhs
Net Profit: ₹${application.net_profit || 0} Lakhs
Net Worth: ₹${application.net_worth || 0} Lakhs
Existing Debt: ₹${application.existing_debt || 0} Lakhs
CIBIL Score: ${application.cibil_score || "N/A"}

## DOCUMENT ANALYSIS
${documentSummaries || "No documents analyzed yet"}

## RESEARCH FINDINGS
${researchSummaries || "No research conducted yet"}

## CREDIT OFFICER OBSERVATIONS
${officerNotes || "No officer notes yet"}

Generate the CAM with these sections using the Five Cs of Credit framework:

1. **CHARACTER** - Promoter integrity, track record, CIBIL history, management quality
2. **CAPACITY** - Revenue analysis, DSCR, cash flow adequacy, GST vs bank statement cross-verification
3. **CAPITAL** - Net worth, debt-to-equity, capital adequacy, tangible net worth
4. **COLLATERAL** - Available security, collateral coverage ratio
5. **CONDITIONS** - Sector outlook, regulatory environment, economic conditions

Also provide:
- Cross-verification findings (GST vs bank statement analysis, circular trading flags)
- Key risk factors with severity
- Mitigants for identified risks
- An overall risk score (0-100, where 100 is highest risk)
- Recommended loan amount (may differ from requested)
- Recommended interest rate (base rate + risk premium)
- Final recommendation with detailed reasoning

IMPORTANT: Be specific about India-context nuances (GSTR-2A vs 3B reconciliation, RBI guidelines, NPA norms, etc.)
Explain your reasoning transparently for each assessment.`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: true,
      model: "gemini_3_pro",
      response_json_schema: {
        type: "object",
        properties: {
          cam_report: { type: "string", description: "Full CAM report in markdown format" },
          risk_score: { type: "number", description: "Risk score 0-100" },
          recommended_amount: { type: "number", description: "Recommended loan amount in Lakhs" },
          recommended_rate: { type: "number", description: "Recommended interest rate %" },
          recommendation: { type: "string", enum: ["Approve", "Approve with Conditions", "Refer to Committee", "Reject"] },
          recommendation_reasoning: { type: "string", description: "Key reasoning summary" },
          five_cs_scores: {
            type: "object",
            properties: {
              character: { type: "number" },
              capacity: { type: "number" },
              capital: { type: "number" },
              collateral: { type: "number" },
              conditions: { type: "number" },
            },
          },
        },
      },
    });

    await base44.entities.CreditApplication.update(application.id, {
      risk_score: result.risk_score,
      recommended_amount: result.recommended_amount,
      recommended_rate: result.recommended_rate,
      recommendation: result.recommendation,
      recommendation_reasoning: result.recommendation_reasoning,
      cam_report: result.cam_report,
      status: "Assessment Ready",
    });

    queryClient.invalidateQueries({ queryKey: ["application", application.id] });
    queryClient.invalidateQueries({ queryKey: ["applications"] });
    toast.success("Credit Assessment generated successfully");
    setIsGenerating(false);
  };

  const rec = recommendationConfig[application.recommendation];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Shield className="w-5 h-5" /> Credit Assessment
        </CardTitle>
        <Button onClick={generateCAM} disabled={isGenerating} size="sm">
          {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          {isGenerating ? "Generating CAM..." : application.cam_report ? "Regenerate CAM" : "Generate CAM"}
        </Button>
      </CardHeader>
      <CardContent>
        {isGenerating && (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <div className="text-center">
              <p className="text-sm font-medium">Generating Credit Appraisal Memo...</p>
              <p className="text-xs text-muted-foreground mt-1">Analyzing documents, research, and officer notes using AI (uses more credits)</p>
            </div>
          </div>
        )}

        {!isGenerating && application.recommendation && (
          <div className="space-y-6">
            {/* Recommendation Banner */}
            <div className={cn("p-4 rounded-xl border-2", rec?.color || "bg-muted")}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider opacity-70">AI Recommendation</p>
                  <p className="text-2xl font-bold mt-1">{rec?.text || application.recommendation}</p>
                </div>
                <div className="flex gap-6 text-center">
                  <div>
                    <p className="text-xs opacity-70">Risk Score</p>
                    <p className={cn("text-2xl font-bold", application.risk_score <= 30 ? "text-emerald-700" : application.risk_score <= 60 ? "text-amber-700" : "text-red-700")}>
                      {application.risk_score}/100
                    </p>
                  </div>
                  {application.recommended_amount && (
                    <div>
                      <p className="text-xs opacity-70">Recommended</p>
                      <p className="text-2xl font-bold">₹{application.recommended_amount}L</p>
                    </div>
                  )}
                  {application.recommended_rate && (
                    <div>
                      <p className="text-xs opacity-70">Rate</p>
                      <p className="text-2xl font-bold">{application.recommended_rate}%</p>
                    </div>
                  )}
                </div>
              </div>
              {application.recommendation_reasoning && (
                <p className="text-sm mt-3 opacity-80">{application.recommendation_reasoning}</p>
              )}
            </div>

            {/* Full CAM Report */}
            {application.cam_report && (
              <div className="prose prose-sm max-w-none">
                <ReactMarkdown>{application.cam_report}</ReactMarkdown>
              </div>
            )}
          </div>
        )}

        {!isGenerating && !application.recommendation && (
          <div className="text-center py-12 space-y-2">
            <FileWarning className="w-10 h-10 text-muted-foreground mx-auto" />
            <p className="text-sm text-muted-foreground">No assessment generated yet.</p>
            <p className="text-xs text-muted-foreground">Upload documents, run research, and add notes before generating the CAM.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}