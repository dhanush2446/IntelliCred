import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Loader2,
  Sparkles,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Scale,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileSpreadsheet,
  FileImage,
  File,
} from "lucide-react";

// Keyword categories with color-coded highlighting
const KEYWORD_CATEGORIES = {
  growth: {
    label: "Growth",
    color: "bg-emerald-100 text-emerald-800 border-emerald-200",
    dotColor: "bg-emerald-500",
    icon: TrendingUp,
    words: [
      "growth", "increase", "profit", "expansion", "revenue", "upgrade",
      "rising", "gain", "improvement", "surge", "boost", "upward", "uptick",
      "strong", "robust", "healthy", "positive", "recovery", "turnaround",
      "record", "milestone", "achievement", "success", "outperform",
    ],
  },
  risk: {
    label: "Risk / Loss",
    color: "bg-red-100 text-red-800 border-red-200",
    dotColor: "bg-red-500",
    icon: TrendingDown,
    words: [
      "loss", "decline", "deficit", "default", "write-off", "downgrade",
      "falling", "decrease", "negative", "deterioration", "downturn", "slump",
      "underperform", "impairment", "delinquent", "overdue", "stress",
      "distress", "insolvency", "bankruptcy", "npa", "restructuring",
      "warning", "concern", "risk", "volatile",
    ],
  },
  legal: {
    label: "Legal / Regulatory",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    dotColor: "bg-amber-500",
    icon: Scale,
    words: [
      "lawsuit", "litigation", "acquisition", "merger", "nclt", "sebi",
      "compliance", "penalty", "investigation", "prosecution", "tribunal",
      "arbitration", "settlement", "injunction", "fraud", "violation",
      "regulatory", "enforcement", "sanction", "fine", "contempt",
      "petition", "appeal", "hearing", "verdict", "judgement",
      "takeover", "buyout", "divestiture", "spin-off",
    ],
  },
};

// Highlight keywords in a text string
function highlightText(text) {
  if (!text) return null;

  const allKeywords = {};
  Object.entries(KEYWORD_CATEGORIES).forEach(([category, config]) => {
    config.words.forEach((word) => {
      allKeywords[word.toLowerCase()] = category;
    });
  });

  // Create a regex pattern that matches whole words
  const pattern = Object.keys(allKeywords)
    .sort((a, b) => b.length - a.length)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");

  if (!pattern) return text;

  const regex = new RegExp(`\\b(${pattern})\\b`, "gi");
  const parts = text.split(regex);

  return parts.map((part, i) => {
    const category = allKeywords[part.toLowerCase()];
    if (category) {
      const config = KEYWORD_CATEGORIES[category];
      return (
        <span
          key={i}
          className={cn(
            "inline-block px-1.5 py-0.5 rounded-md text-xs font-semibold border mx-0.5",
            config.color
          )}
          title={`${config.label}: ${part}`}
        >
          {part}
        </span>
      );
    }
    return part;
  });
}

// Extract keyword counts from a text
function extractKeywordCounts(text) {
  if (!text) return {};
  const counts = {};
  Object.entries(KEYWORD_CATEGORIES).forEach(([category, config]) => {
    let count = 0;
    config.words.forEach((word) => {
      const regex = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi");
      const matches = text.match(regex);
      if (matches) count += matches.length;
    });
    if (count > 0) counts[category] = count;
  });
  return counts;
}

const getFileIcon = (fileName) => {
  if (!fileName) return File;
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (["pdf"].includes(ext)) return FileText;
  if (["xls", "xlsx", "csv"].includes(ext)) return FileSpreadsheet;
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return FileImage;
  return File;
};

export default function DocumentAnalysis({ applicationId }) {
  const [expandedDocs, setExpandedDocs] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState("");
  const queryClient = useQueryClient();

  const {
    data: documents = [],
    isLoading,
  } = useQuery({
    queryKey: ["financial-documents", applicationId],
    queryFn: () =>
      base44.entities.FinancialDocument.filter({ application_id: applicationId }),
    enabled: !!applicationId,
  });

  // Automatically determine if analysis has been run based on saved document data
  // If ANY document has an ai_summary, we consider analysis as "run"
  const hasRunAnalysis = documents.some(doc => !!doc.ai_summary);

  // For the "Reset" button, we need a way to force the view back to the "Run Analysis" screen
  // We'll use a local override state for this session
  const [forceReset, setForceReset] = useState(false);
  
  // The effective state is: analysis is run IF (backend has data AND user hasn't hit reset)
  const isAnalysisVisible = hasRunAnalysis && !forceReset;

  const toggleExpand = (docId) => {
    setExpandedDocs((prev) => ({ ...prev, [docId]: !prev[docId] }));
  };

  // Aggregate all text for overview analysis
  const allText = documents
    .map((d) => [d.ai_summary, JSON.stringify(d.extracted_data)].filter(Boolean).join(" "))
    .join(" ");
  const overallCounts = extractKeywordCounts(allText);
  const totalFlags = Object.values(overallCounts).reduce((a, b) => a + b, 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
          <Sparkles className="w-8 h-8 text-slate-300" />
        </div>
        <p className="text-sm font-medium text-slate-500">No documents to analyze</p>
        <p className="text-xs text-slate-400 mt-1">
          Upload documents in the Documents tab to see AI analysis here
        </p>
      </div>
    );
  }

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setForceReset(false); // Clear the reset override if they click run again
    try {
      for (let i = 0; i < documents.length; i++) {
        const doc = documents[i];
        setAnalysisProgress(`Analyzing ${doc.file_name || `Document ${i + 1}`}... (${i + 1}/${documents.length})`);

        // Call the LLM to generate analysis for this document
        const analysisResult = await base44.integrations.Core.InvokeLLM({
          prompt: `Analyze the financial document "${doc.file_name}" of type "${doc.document_type || 'Unknown'}". Provide a detailed summary highlighting growth indicators, risk factors, and any legal or regulatory concerns.`,
          response_json_schema: { document_analysis: true },
        });

        // Update the document record with the AI-generated analysis
        // Using optional chaining because analysisResult might not have these on mock fallbacks
        // @ts-ignore - Dynamic mock return type causes TS issues
        await base44.entities.FinancialDocument.update(doc.id, {
          // @ts-ignore
          ai_summary: analysisResult?.ai_summary || doc.ai_summary,
          // @ts-ignore
          extracted_data: analysisResult?.extracted_data || doc.extracted_data,
        });
      }

      // Refresh the documents list to show updated analysis
      await queryClient.invalidateQueries({ queryKey: ["financial-documents", applicationId] });
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
      setAnalysisProgress("");
    }
  };

  if (!isAnalysisVisible) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center border rounded-xl bg-slate-50/50">
        <div className="w-16 h-16 rounded-2xl bg-violet-100 flex items-center justify-center mb-6 shadow-inner">
          <Sparkles className="w-8 h-8 text-violet-600" />
        </div>
        <h3 className="text-lg font-semibold text-slate-800 mb-2">Ready for Analysis</h3>
        <p className="text-sm text-slate-500 max-w-md mb-8">
          {documents.length} document{documents.length !== 1 ? 's' : ''} uploaded and ready for AI-powered processing. Run the analysis to extract key financial metrics, risk flags, and legal insights.
        </p>
        <Button 
          onClick={handleRunAnalysis} 
          disabled={isAnalyzing}
          className="bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-200"
          size="lg"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {analysisProgress || "Starting analysis..."}
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Run AI Analysis
            </>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Analysis Results</h2>
          <p className="text-sm text-slate-500">AI-generated insights across {documents.length} document{documents.length !== 1 ? 's' : ''}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setForceReset(true)} className="text-slate-500">
          Reset
        </Button>
      </div>

      {/* Key Insights Overview */}
      <Card className="border-0 shadow-lg overflow-hidden bg-gradient-to-br from-violet-50 via-white to-fuchsia-50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md shadow-violet-200/50">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-base">Key Insights</CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                AI-detected patterns across {documents.length} document{documents.length !== 1 ? "s" : ""} · {totalFlags} flag{totalFlags !== 1 ? "s" : ""} found
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {Object.entries(KEYWORD_CATEGORIES).map(([key, config]) => {
              const count = overallCounts[key] || 0;
              const IconComp = config.icon;
              return (
                <div
                  key={key}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border transition-all",
                    count > 0
                      ? `${config.color} border-current/10`
                      : "bg-slate-50 text-slate-400 border-slate-100"
                  )}
                >
                  <div className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center",
                    count > 0 ? "bg-white/60" : "bg-white"
                  )}>
                    <IconComp className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium opacity-80">{config.label}</p>
                    <p className="text-lg font-bold tabular-nums">{count}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {totalFlags === 0 && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm">
              ✅ No significant risk keywords detected across uploaded documents.
            </div>
          )}

          {overallCounts.risk > 0 && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>
                <strong>{overallCounts.risk}</strong> risk/loss related keyword{overallCounts.risk !== 1 ? "s" : ""} detected. Review highlighted sections below for details.
              </span>
            </div>
          )}

          {overallCounts.legal > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-sm flex items-start gap-2">
              <Scale className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>
                <strong>{overallCounts.legal}</strong> legal/regulatory keyword{overallCounts.legal !== 1 ? "s" : ""} found. Check for lawsuits, acquisitions, or compliance issues.
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Document-by-Document Analysis */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md shadow-violet-200/50">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">Document Analysis</h3>
            <p className="text-xs text-slate-400">Detailed breakdown per uploaded document</p>
          </div>
        </div>

        <div className="space-y-3">
          {documents.map((doc, index) => {
            const docText = [doc.ai_summary, JSON.stringify(doc.extracted_data)].filter(Boolean).join(" ");
            const docCounts = extractKeywordCounts(docText);
            const docFlags = Object.values(docCounts).reduce((a, b) => a + b, 0);
            const isExpanded = expandedDocs[doc.id];
            const IconComponent = getFileIcon(doc.file_name);

            return (
              <Card
                key={doc.id}
                className="border-0 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-0">
                  {/* Document Header - Always Visible */}
                  <button
                    onClick={() => toggleExpand(doc.id)}
                    className="w-full flex items-center gap-4 p-4 text-left hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center flex-shrink-0">
                      <IconComponent className="w-5 h-5 text-violet-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {doc.file_name || "Untitled Document"}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {doc.document_type && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] px-2 py-0 h-5 bg-violet-50 text-violet-600 border-0 font-medium"
                          >
                            {doc.document_type}
                          </Badge>
                        )}
                        {docFlags > 0 ? (
                          <span className="text-[11px] text-slate-500">
                            {docFlags} flag{docFlags !== 1 ? "s" : ""} detected
                          </span>
                        ) : (
                          <span className="text-[11px] text-emerald-500 font-medium">
                            No flags
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Flag indicators */}
                    <div className="flex items-center gap-1.5 mr-2">
                      {Object.entries(KEYWORD_CATEGORIES).map(([key, config]) => {
                        const count = docCounts[key] || 0;
                        if (count === 0) return null;
                        return (
                          <div
                            key={key}
                            className={cn("w-2.5 h-2.5 rounded-full", config.dotColor)}
                            title={`${config.label}: ${count}`}
                          />
                        );
                      })}
                    </div>

                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    )}
                  </button>

                  {/* Expanded Analysis Content */}
                  {isExpanded && (
                    <div className="border-t bg-slate-50/30 p-4 space-y-4">
                      {/* AI Summary with Highlighting */}
                      {doc.ai_summary && (
                        <div>
                          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                            AI Summary
                          </p>
                          <div className="text-sm text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-100">
                            {highlightText(doc.ai_summary)}
                          </div>
                        </div>
                      )}

                      {/* Extracted Data with Highlighting */}
                      {doc.extracted_data && Object.keys(doc.extracted_data).length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                            Extracted Data
                          </p>
                          <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                            <table className="w-full text-sm">
                              <tbody>
                                {Object.entries(doc.extracted_data).map(([key, value], idx) => (
                                  <tr key={key} className={idx !== 0 ? "border-t border-slate-50" : ""}>
                                    <td className="px-3 py-2 text-xs font-medium text-slate-500 w-1/3 align-top bg-slate-50/50">
                                      {key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                                    </td>
                                    <td className="px-3 py-2 text-sm text-slate-700">
                                      {typeof value === "string"
                                        ? highlightText(value)
                                        : typeof value === "object"
                                          ? highlightText(JSON.stringify(value, null, 2))
                                          : String(value)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Keyword Summary for this document */}
                      {docFlags > 0 && (
                        <div>
                          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                            Keyword Summary
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(KEYWORD_CATEGORIES).map(([key, config]) => {
                              const count = docCounts[key] || 0;
                              if (count === 0) return null;
                              const IconComp = config.icon;
                              return (
                                <Badge
                                  key={key}
                                  variant="secondary"
                                  className={cn("text-xs px-2.5 py-1 border font-medium", config.color)}
                                >
                                  <IconComp className="w-3 h-3 mr-1" />
                                  {config.label}: {count}
                                </Badge>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Open file button */}
                      {doc.file_url && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl text-violet-600 border-violet-200 hover:bg-violet-50"
                          onClick={() => window.open(doc.file_url, "_blank")}
                        >
                          <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                          Open Document
                        </Button>
                      )}

                      {/* No data message */}
                      {!doc.ai_summary && (!doc.extracted_data || Object.keys(doc.extracted_data).length === 0) && (
                        <div className="text-center py-4 text-slate-400 text-sm">
                          No AI analysis data available for this document.
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
            Highlight Legend
          </p>
          <div className="flex flex-wrap gap-3">
            {Object.entries(KEYWORD_CATEGORIES).map(([key, config]) => {
              const IconComp = config.icon;
              return (
                <div key={key} className="flex items-center gap-1.5">
                  <div className={cn("w-2.5 h-2.5 rounded-full", config.dotColor)} />
                  <IconComp className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs text-slate-600 font-medium">{config.label}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
