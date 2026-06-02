import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

const statusConfig = {
  "Draft": "bg-slate-100 text-slate-600",
  "Data Collection": "bg-blue-50 text-blue-700",
  "Under Review": "bg-amber-50 text-amber-700",
  "Research In Progress": "bg-purple-50 text-purple-700",
  "Assessment Ready": "bg-emerald-50 text-emerald-700",
  "Approved": "bg-green-50 text-green-800",
  "Rejected": "bg-red-50 text-red-700",
  "On Hold": "bg-orange-50 text-orange-700",
};

const recommendationConfig = {
  "Approve": "bg-emerald-50 text-emerald-800",
  "Approve with Conditions": "bg-amber-50 text-amber-800",
  "Refer to Committee": "bg-blue-50 text-blue-800",
  "Reject": "bg-red-50 text-red-800",
};

export default function ApplicationsTable({ title = "Recent Applications", showAll = false }) {
  const navigate = useNavigate();

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["applications"],
    queryFn: () => base44.entities.CreditApplication.list("-created_date"),
  });

  const display = showAll ? applications : applications.slice(0, 5);

  const handleRowClick = (appId) => {
    const baseUrl = createPageUrl("ApplicationDetail") || "/ApplicationDetail";
    navigate(`${baseUrl}?id=${appId}`);
  };

  return (
    <Card className="border-0 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
        {!showAll && applications.length > 5 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-primary hover:text-primary"
            onClick={() => navigate(createPageUrl("Applications") || "/Applications")}
          >
            View All <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-t border-b bg-muted/30">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider">Company</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Sector</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider">Amount</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden sm:table-cell">Status</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">Risk</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">Recommendation</th>
                <th className="w-10 py-3 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-muted-foreground">
                    <div className="w-6 h-6 border-2 border-muted border-t-primary rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-sm">Loading applications...</p>
                  </td>
                </tr>
              ) : display.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Building2 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No applications yet</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Create your first application to get started</p>
                  </td>
                </tr>
              ) : (
                display.map((app) => (
                  <tr
                    key={app.id}
                    className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer group"
                    onClick={() => handleRowClick(app.id)}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center flex-shrink-0 group-hover:from-primary/20 group-hover:to-primary/10 transition-all">
                          <Building2 className="w-4 h-4 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate max-w-[200px]">{app.company_name}</p>
                          <p className="text-[11px] text-muted-foreground">{app.cin_number || app.gstin || "—"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 hidden md:table-cell">
                      <span className="text-muted-foreground text-sm">{app.sector}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-semibold tabular-nums">
                        {app.requested_loan_amount ? `₹${Number(app.requested_loan_amount).toLocaleString("en-IN")}` : "—"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center hidden sm:table-cell">
                      <Badge variant="secondary" className={cn("text-[11px] font-medium border-0", statusConfig[app.status] || statusConfig["Draft"])}>
                        {app.status || "Draft"}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-center hidden lg:table-cell">
                      {app.risk_score != null ? (
                        <span className={cn(
                          "text-sm font-bold tabular-nums",
                          app.risk_score <= 30 ? "text-emerald-600" : app.risk_score <= 60 ? "text-amber-600" : "text-red-600"
                        )}>
                          {app.risk_score}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center hidden lg:table-cell">
                      {app.recommendation ? (
                        <Badge variant="secondary" className={cn("text-[11px] font-medium border-0", recommendationConfig[app.recommendation])}>
                          {app.recommendation}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <ArrowRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}