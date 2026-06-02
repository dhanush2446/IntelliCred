import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import {
  Search, Loader2, Globe, AlertTriangle, TrendingUp, Scale,
  Building2, ExternalLink, Sparkles, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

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

export default function ResearchPanel({ application, applicationId }) {
  const appId = applicationId || application?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: findings = [], isLoading } = useQuery({
    queryKey: ["research-findings", appId],
    queryFn: () => base44.entities.ResearchFinding.filter({ application_id: appId }),
    enabled: !!appId,
  });

  const runResearch = useMutation({
    mutationFn: async () => {
      // Validate that the company name is meaningful (at least 2 alphabetic chars)
      const companyName = application?.company_name?.trim() || "";
      const alphaChars = companyName.replace(/[^a-zA-Z]/g, "");
      if (alphaChars.length < 2) {
        throw new Error("INVALID_COMPANY");
      }

      // Require at least one uploaded document before running research
      const docs = await base44.entities.FinancialDocument.filter({ application_id: appId });
      if (!docs || docs.length === 0) {
        throw new Error("NO_DOCUMENTS");
      }

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Research the company: ${application?.company_name}, Sector: ${application?.sector}. Find news, regulatory filings, and litigation.`,
        response_json_schema: {
          findings: [
            {
              research_type: "string",
              title: "string",
              summary: "string",
              sentiment: "string",
              impact_level: "string",
            },
          ],
        },
      });

      // Save each finding
      if (result.findings && result.findings.length > 0) {
        await base44.entities.ResearchFinding.bulkCreate(
          result.findings.map((f) => ({
            application_id: appId,
            ...f,
            source_url: "",
          }))
        );
      }

      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["research-findings", appId] });
      queryClient.invalidateQueries({ queryKey: ["research-findings", appId] });
      // Update application status
      base44.entities.CreditApplication.update(appId, { status: "Research In Progress" });
    },
    onError: (error) => {
      if (error?.message === "INVALID_COMPANY") {
        const name = application?.company_name?.trim() || "unknown";
        toast({
          variant: "destructive",
          title: "Invalid Company Name",
          description: `There is no company named "${name}". Please enter a valid company name.`,
        });
      } else if (error?.message === "NO_DOCUMENTS") {
        toast({
          variant: "destructive",
          title: "No Documents Found",
          description: "Please upload financial documents before running AI research.",
        });
      } else {
        toast({ variant: "destructive", title: "Error", description: "Research failed. Try again." });
      }
    },
  });

  const filtered = findings.filter((f) => {
    if (!searchTerm) return true;
    return (
      f.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.summary?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Globe className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold">AI Research</h3>
            <p className="text-xs text-muted-foreground">
              {findings.length} finding{findings.length !== 1 ? "s" : ""} collected
            </p>
          </div>
        </div>
        <Button
          onClick={() => runResearch.mutate()}
          disabled={runResearch.isPending}
          className="gap-2"
        >
          {runResearch.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {runResearch.isPending ? "Researching..." : "Run AI Research"}
        </Button>
      </div>

      {/* Search */}
      {findings.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            className="w-full pl-9 pr-4 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Search findings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      )}

      {/* Summary Stats */}
      {findings.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total", value: findings.length, color: "text-primary" },
            { label: "Critical", value: findings.filter((f) => f.sentiment === "Critical").length, color: "text-red-600" },
            { label: "Negative", value: findings.filter((f) => f.sentiment === "Negative").length, color: "text-amber-600" },
            { label: "Positive", value: findings.filter((f) => f.sentiment === "Positive").length, color: "text-emerald-600" },
          ].map((s) => (
            <Card key={s.label} className="p-3">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={cn("text-xl font-bold", s.color)}>{s.value}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Findings List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-2 border-dashed">
          <CardContent className="py-12 flex flex-col items-center text-center">
            <Globe className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <p className="text-sm text-muted-foreground">
              {findings.length === 0
                ? 'No research findings yet. Click "Run AI Research" to start.'
                : "No findings match your search."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((f) => {
            const TypeIcon = typeIcons[f.research_type] || Globe;
            return (
              <Card key={f.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/5 mt-0.5 flex-shrink-0">
                      <TypeIcon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <h4 className="text-sm font-semibold">{f.title}</h4>
                          <div className="flex gap-1.5 mt-1 flex-wrap">
                            <Badge variant="outline" className="text-xs">{f.research_type}</Badge>
                            <Badge className={cn("text-xs", sentimentConfig[f.sentiment])}>{f.sentiment}</Badge>
                            <Badge className={cn("text-xs", impactConfig[f.impact_level])}>{f.impact_level}</Badge>
                          </div>
                        </div>
                        {f.created_date && (
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(f.created_date), "MMM d, yyyy")}
                          </p>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{f.summary}</p>
                      {f.source_url && (
                        <a
                          href={f.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary flex items-center gap-1 mt-2 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> Source
                        </a>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}