import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, Building2, Shield, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";

const recommendationConfig = {
  "Approve": { color: "bg-emerald-50 text-emerald-800", icon: CheckCircle2 },
  "Approve with Conditions": { color: "bg-amber-50 text-amber-800", icon: AlertTriangle },
  "Refer to Committee": { color: "bg-blue-50 text-blue-800", icon: Shield },
  "Reject": { color: "bg-red-50 text-red-800", icon: AlertTriangle },
};

const CHART_COLORS = ["hsl(160, 60%, 40%)", "hsl(40, 70%, 50%)", "hsl(200, 70%, 50%)", "hsl(0, 72%, 51%)"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white shadow-xl rounded-xl px-4 py-2.5 border text-sm">
        <p className="font-semibold">{label}</p>
        <p className="text-muted-foreground">{payload[0].value} application{payload[0].value !== 1 ? 's' : ''}</p>
      </div>
    );
  }
  return null;
};

export default function Assessment() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["applications"],
    queryFn: () => base44.entities.CreditApplication.list("-created_date"),
  });

  const assessed = applications.filter((a) => a.recommendation);
  const filtered = filter === "all" ? assessed : assessed.filter((a) => a.recommendation === filter);

  const chartData = [
    { name: "Approve", count: assessed.filter((a) => a.recommendation === "Approve").length },
    { name: "Conditional", count: assessed.filter((a) => a.recommendation === "Approve with Conditions").length },
    { name: "Refer", count: assessed.filter((a) => a.recommendation === "Refer to Committee").length },
    { name: "Reject", count: assessed.filter((a) => a.recommendation === "Reject").length },
  ];

  if (isLoading) return <Skeleton className="h-96 rounded-xl" />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold">Assessment Summary</h1>
        <p className="text-muted-foreground">Overview of all credit assessments and recommendations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Assessed</p>
          <p className="text-3xl font-bold mt-1 tabular-nums">{assessed.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">of {applications.length} total</p>
        </Card>
        <Card className="border-0 shadow-sm p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Avg Risk Score</p>
          <p className={cn(
            "text-3xl font-bold mt-1 tabular-nums",
            assessed.length > 0 && Math.round(assessed.reduce((s, a) => s + (a.risk_score || 0), 0) / assessed.length) <= 40
              ? "text-emerald-600" : "text-amber-600"
          )}>
            {assessed.length > 0
              ? Math.round(assessed.reduce((s, a) => s + (a.risk_score || 0), 0) / assessed.length)
              : "—"}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">out of 100</p>
        </Card>
        <Card className="border-0 shadow-sm p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Total Recommended</p>
          <p className="text-3xl font-bold mt-1 tabular-nums">
            ₹{(assessed.reduce((s, a) => s + (a.recommended_amount || 0), 0) / 100).toFixed(1)}Cr
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">exposure recommended</p>
        </Card>
      </div>

      {/* Chart */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Recommendation Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {assessed.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(220, 9%, 46%)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={44}>
                  {chartData.map((_, index) => (
                    <Cell key={index} fill={CHART_COLORS[index]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center py-12 text-sm text-muted-foreground">No assessments yet</p>
          )}
        </CardContent>
      </Card>

      {/* Filter and List */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Assessed Applications</h3>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-52 bg-white border-0 shadow-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Recommendations</SelectItem>
            <SelectItem value="Approve">Approve</SelectItem>
            <SelectItem value="Approve with Conditions">Approve with Conditions</SelectItem>
            <SelectItem value="Refer to Committee">Refer to Committee</SelectItem>
            <SelectItem value="Reject">Reject</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {filtered.map((app) => {
          const recCfg = recommendationConfig[app.recommendation];
          return (
            <Card
              key={app.id}
              className="border-0 shadow-sm hover:shadow-md transition-all cursor-pointer card-hover"
              onClick={() => navigate(createPageUrl("ApplicationDetail") + `?id=${app.id}`)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{app.company_name}</p>
                    <div className="flex gap-2 mt-1 flex-wrap">
                      <Badge variant="outline" className="text-[10px] border-0 bg-muted">{app.sector}</Badge>
                      <Badge className={cn("text-[10px] border-0", recCfg?.color)}>{app.recommendation}</Badge>
                    </div>
                  </div>
                  <div className="flex gap-6 items-center text-center flex-shrink-0">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Risk</p>
                      <p className={cn(
                        "text-lg font-bold tabular-nums",
                        app.risk_score <= 30 ? "text-emerald-600" : app.risk_score <= 60 ? "text-amber-600" : "text-red-600"
                      )}>{app.risk_score}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Amount</p>
                      <p className="text-lg font-bold tabular-nums">₹{app.recommended_amount}L</p>
                    </div>
                    <div className="hidden sm:block">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Rate</p>
                      <p className="text-lg font-bold tabular-nums">{app.recommended_rate}%</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground/40" />
                  </div>
                </div>
                {app.recommendation_reasoning && (
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2 pl-[60px]">{app.recommendation_reasoning}</p>
                )}
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <Shield className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No assessed applications yet. Generate CAM from application detail pages.</p>
          </div>
        )}
      </div>
    </div>
  );
}