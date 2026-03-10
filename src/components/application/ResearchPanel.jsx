import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Globe, Loader2, ExternalLink, AlertTriangle, TrendingUp, Scale, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const sentimentConfig = {
  Positive: "bg-emerald-100 text-emerald-700",
  Neutral: "bg-muted text-muted-foreground",
  Negative: "bg-amber-100 text-amber-700",
  Critical: "bg-red-100 text-red-700",
};

const impactConfig = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-amber-100 text-amber-600",
  High: "bg-orange-100 text-orange-700",
  Critical: "bg-red-100 text-red-700",
};

const typeIcons = {
  News: Globe,
  Regulatory: Scale,
  Litigation: AlertTriangle,
  "Sector Analysis": TrendingUp,
  "Promoter Background": Building2,
  "MCA Filing": Building2,
  "Credit Rating": TrendingUp,
  "Market Intelligence": Globe,
};

export default function ResearchPanel({ application }) {
  const [isResearching, setIsResearching] = useState(false);
  const queryClient = useQueryClient();

  const { data: findings = [] } = useQuery({
    queryKey: ["research", application.id],
    queryFn: () => base44.entities.ResearchFinding.filter({ application_id: application.id }),
  });

  const runResearch = async () => {
    setIsResearching(true);
    const researchPrompt = `You are a credit research analyst for Indian corporate lending. Research the following company comprehensively:

Company: ${application.company_name}
Sector: ${application.sector}
Promoters: ${application.promoter_names || "Not specified"}
CIN: ${application.cin_number || "Not available"}
GSTIN: ${application.gstin || "Not available"}

Provide detailed findings in these categories:
1. Recent news about the company and its promoters
2. Sector analysis and headwinds/tailwinds (especially India-specific regulations like RBI guidelines)
3. Any litigation, legal disputes, or NCLT cases
4. Regulatory compliance and MCA filings status
5. Promoter background and track record
6. Credit rating history if available
7. Market intelligence and competitive position

For each finding, assess sentiment (Positive/Neutral/Negative/Critical) and impact on creditworthiness (Low/Medium/High/Critical).`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: researchPrompt,
      add_context_from_internet: true,
      model: "gemini_3_flash",
      response_json_schema: {
        type: "object",
        properties: {
          findings: {
            type: "array",
            items: {
              type: "object",
              properties: {
                research_type: { type: "string", enum: ["News", "Regulatory", "Litigation", "Sector Analysis", "Promoter Background", "MCA Filing", "Credit Rating", "Market Intelligence"] },
                title: { type: "string" },
                summary: { type: "string" },
                details: { type: "string" },
                sentiment: { type: "string", enum: ["Positive", "Neutral", "Negative", "Critical"] },
                impact_level: { type: "string", enum: ["Low", "Medium", "High", "Critical"] },
                source_url: { type: "string" },
              },
            },
          },
        },
      },
    });

    if (result?.findings?.length) {
      await base44.entities.ResearchFinding.bulkCreate(
        result.findings.map((f) => ({ ...f, application_id: application.id }))
      );
      queryClient.invalidateQueries({ queryKey: ["research", application.id] });
      toast.success(`Found ${result.findings.length} research insights`);
    }
    setIsResearching(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Globe className="w-5 h-5" /> Research Findings ({findings.length})
        </CardTitle>
        <Button onClick={runResearch} disabled={isResearching} size="sm">
          {isResearching ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Globe className="w-4 h-4 mr-2" />}
          {isResearching ? "Researching..." : "Run AI Research"}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {findings.map((f) => {
            const TypeIcon = typeIcons[f.research_type] || Globe;
            return (
              <div key={f.id} className="p-4 rounded-lg border hover:shadow-sm transition-shadow">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/5 mt-0.5">
                    <TypeIcon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold">{f.title}</h4>
                      <div className="flex gap-1.5 flex-shrink-0">
                        <Badge className={cn("text-xs", sentimentConfig[f.sentiment])}>{f.sentiment}</Badge>
                        <Badge className={cn("text-xs", impactConfig[f.impact_level])}>{f.impact_level}</Badge>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs mt-1">{f.research_type}</Badge>
                    <p className="text-sm text-muted-foreground mt-2">{f.summary}</p>
                    {f.details && <p className="text-xs text-muted-foreground mt-1">{f.details}</p>}
                    {f.source_url && (
                      <a href={f.source_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary flex items-center gap-1 mt-2 hover:underline">
                        <ExternalLink className="w-3 h-3" /> Source
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {findings.length === 0 && !isResearching && (
            <p className="text-sm text-muted-foreground text-center py-8">
              Click "Run AI Research" to automatically research this company across news, regulatory filings, and litigation databases.
            </p>
          )}
          {isResearching && (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Researching across web, news, regulatory filings...</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}