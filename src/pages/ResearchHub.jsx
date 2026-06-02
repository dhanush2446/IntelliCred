import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Globe, AlertTriangle, TrendingUp, Scale, Building2, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

const sentimentConfig = {
  Positive: "bg-emerald-50 text-emerald-700",
  Neutral: "bg-slate-100 text-slate-600",
  Negative: "bg-amber-50 text-amber-700",
  Critical: "bg-red-50 text-red-700",
};

const impactConfig = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-amber-50 text-amber-600",
  High: "bg-orange-50 text-orange-700",
  Critical: "bg-red-50 text-red-700",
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

export default function ResearchHub() {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterSentiment, setFilterSentiment] = useState("all");

  const { data: findings = [], isLoading } = useQuery({
    queryKey: ["allResearch"],
    queryFn: () => base44.entities.ResearchFinding.list("-created_date"),
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["applications"],
    queryFn: () => base44.entities.CreditApplication.list(),
  });

  const appMap = {};
  applications.forEach((a) => { appMap[a.id] = a.company_name; });

  const filtered = findings.filter((f) => {
    const matchSearch = !search || f.title?.toLowerCase().includes(search.toLowerCase()) || f.summary?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || f.research_type === filterType;
    const matchSentiment = filterSentiment === "all" || f.sentiment === filterSentiment;
    return matchSearch && matchType && matchSentiment;
  });

  if (isLoading) return <Skeleton className="h-96 rounded-xl" />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold">Research Hub</h1>
        <p className="text-muted-foreground">AI-powered research findings across all applications</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9 bg-white border-0 shadow-sm" placeholder="Search findings..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-44 bg-white border-0 shadow-sm"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {["News", "Regulatory", "Litigation", "Sector Analysis", "Promoter Background", "MCA Filing", "Credit Rating", "Market Intelligence"].map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterSentiment} onValueChange={setFilterSentiment}>
          <SelectTrigger className="w-full sm:w-36 bg-white border-0 shadow-sm"><SelectValue placeholder="Sentiment" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {["Positive", "Neutral", "Negative", "Critical"].map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Findings", value: findings.length, color: "text-primary" },
          { label: "Critical", value: findings.filter((f) => f.sentiment === "Critical").length, color: "text-red-600" },
          { label: "Negative", value: findings.filter((f) => f.sentiment === "Negative").length, color: "text-amber-600" },
          { label: "High Impact", value: findings.filter((f) => f.impact_level === "High" || f.impact_level === "Critical").length, color: "text-orange-600" },
        ].map((s) => (
          <Card key={s.label} className="p-4 border-0 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{s.label}</p>
            <p className={cn("text-2xl font-bold mt-1 tabular-nums", s.color)}>{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Findings List */}
      <div className="space-y-3">
        {filtered.map((f) => {
          const TypeIcon = typeIcons[f.research_type] || Globe;
          return (
            <Card key={f.id} className="border-0 shadow-sm hover:shadow-md transition-shadow card-hover">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-primary/5 mt-0.5 flex-shrink-0">
                    <TypeIcon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <h4 className="text-sm font-semibold">{f.title}</h4>
                        <div className="flex gap-1.5 mt-1.5 flex-wrap">
                          <Badge variant="outline" className="text-[10px] border-0 bg-muted">{f.research_type}</Badge>
                          <Badge className={cn("text-[10px] border-0", sentimentConfig[f.sentiment])}>{f.sentiment}</Badge>
                          <Badge className={cn("text-[10px] border-0", impactConfig[f.impact_level])}>{f.impact_level}</Badge>
                          {appMap[f.application_id] && (
                            <Badge variant="secondary" className="text-[10px] border-0">{appMap[f.application_id]}</Badge>
                          )}
                        </div>
                      </div>
                      {f.created_date && (
                        <p className="text-[11px] text-muted-foreground flex-shrink-0">{format(new Date(f.created_date), "MMM d, yyyy")}</p>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.summary}</p>
                    {f.source_url && (
                      <a href={f.source_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary flex items-center gap-1 mt-2 hover:underline font-medium">
                        <ExternalLink className="w-3 h-3" /> View Source
                      </a>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <Globe className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No research findings found. Run AI Research from an application detail page.</p>
          </div>
        )}
      </div>
    </div>
  );
}