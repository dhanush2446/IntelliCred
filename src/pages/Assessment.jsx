import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, Building2, Shield, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const recommendationConfig = {
  "Approve": { color: "bg-emerald-100 text-emerald-800", icon: CheckCircle2 },
  "Approve with Conditions": { color: "bg-amber-100 text-amber-800", icon: AlertTriangle },
  "Refer to Committee": { color: "bg-blue-100 text-blue-800", icon: Shield },
  "Reject": { color: "bg-red-100 text-red-800", icon: AlertTriangle },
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

  // Chart data
  const chartData = [
    { name: "Approve", count: assessed.filter((a) => a.recommendation === "Approve").length, fill: "hsl(160, 60%, 40%)" },
    { name: "Conditional", count: assessed.filter((a) => a.recommendation === "Approve with Conditions").length, fill: "hsl(40, 70%, 50%)" },
    { name: "Refer", count: assessed.filter((a) => a.recommendation === "Refer to Committee").length, fill: "hsl(200, 70%, 50%)" },
    { name: "Reject", count: assessed.filter((a) => a.recommendation === "Reject").length, fill: "hsl(0, 72%, 51%)" },
  ];

  if (isLoading) return <Skeleton className="h-96 rounded-xl" />;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Assessed</p>
          <p className="text-3xl font-bold mt-1">{assessed.length}</p>
          <p className="text-sm text-muted-foreground">of {applications.length} total</p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Avg Risk Score</p>
          <p className="text-3xl font-bold mt-1">
            {assessed.length > 0
              ? Math.round(assessed.reduce((s, a) => s + (a.risk_score || 0), 0) / assessed.length)
              : "—"}
          </p>
          <p className="text-sm text-muted-foreground">out of 100</p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Recommended</p>
          <p className="text-3xl font-bold mt-1">
            ₹{(assessed.reduce((s, a) => s + (a.recommended_amount || 0), 0) / 100).toFixed(1)}Cr
          </p>
          <p className="text-sm text-muted-foreground">exposure recommended</p>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Recommendation Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {assessed.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Bar key={index} dataKey="count" fill={entry.fill} />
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
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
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
              className="p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => navigate(createPageUrl("ApplicationDetail") + `?id=${app.id}`)}
            >
              <div className="flex items-center gap-4 flex-wrap">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{app.company_name}</p>
                  <div className="flex gap-2 mt-1 flex-wrap">
                    <Badge variant="outline" className="text-xs">{app.sector}</Badge>
                    <Badge className={cn("text-xs", recCfg?.color)}>{app.recommendation}</Badge>
                  </div>
                </div>
                <div className="flex gap-6 items-center text-center flex-shrink-0">
                  <div>
                    <p className="text-xs text-muted-foreground">Risk</p>
                    <p className={cn(
                      "text-lg font-bold",
                      app.risk_score <= 30 ? "text-emerald-600" : app.risk_score <= 60 ? "text-amber-600" : "text-red-600"
                    )}>{app.risk_score}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Amount</p>
                    <p className="text-lg font-bold">₹{app.recommended_amount}L</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Rate</p>
                    <p className="text-lg font-bold">{app.recommended_rate}%</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
              {app.recommendation_reasoning && (
                <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{app.recommendation_reasoning}</p>
              )}
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <Shield className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No assessed applications yet. Generate CAM from application detail pages.</p>
          </div>
        )}
      </div>
    </div>
  );
}