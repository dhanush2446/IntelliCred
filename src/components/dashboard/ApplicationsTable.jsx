import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

const statusConfig = {
  "Draft": "bg-muted text-muted-foreground",
  "Data Collection": "bg-blue-100 text-blue-700",
  "Under Review": "bg-amber-100 text-amber-700",
  "Research In Progress": "bg-purple-100 text-purple-700",
  "Assessment Ready": "bg-emerald-100 text-emerald-700",
  "Approved": "bg-green-100 text-green-800",
  "Rejected": "bg-red-100 text-red-700",
  "On Hold": "bg-orange-100 text-orange-700",
};

const recommendationConfig = {
  "Approve": "bg-emerald-100 text-emerald-800",
  "Approve with Conditions": "bg-amber-100 text-amber-800",
  "Refer to Committee": "bg-blue-100 text-blue-800",
  "Reject": "bg-red-100 text-red-800",
};

export default function ApplicationsTable({ applications, title = "Recent Applications", showAll = false }) {
  const navigate = useNavigate();
  const display = showAll ? applications : applications.slice(0, 5);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
        {!showAll && applications.length > 5 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-xs"
            onClick={() => navigate(createPageUrl("Applications"))}
          >
            View All <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="text-left py-3 px-2 font-medium">Company</th>
                <th className="text-left py-3 px-2 font-medium hidden md:table-cell">Sector</th>
                <th className="text-right py-3 px-2 font-medium">Amount (₹L)</th>
                <th className="text-center py-3 px-2 font-medium hidden sm:table-cell">Status</th>
                <th className="text-center py-3 px-2 font-medium hidden lg:table-cell">Risk Score</th>
                <th className="text-center py-3 px-2 font-medium hidden lg:table-cell">Recommendation</th>
                <th className="text-right py-3 px-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {display.map((app) => (
                <tr
                  key={app.id}
                  className="border-b last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => navigate(createPageUrl("ApplicationDetail") + `?id=${app.id}`)}
                >
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground truncate max-w-[180px]">{app.company_name}</p>
                        <p className="text-xs text-muted-foreground">{app.cin_number || app.gstin || "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 hidden md:table-cell text-muted-foreground">{app.sector}</td>
                  <td className="py-3 px-2 text-right font-semibold">
                    {app.requested_loan_amount ? `₹${app.requested_loan_amount.toLocaleString("en-IN")}` : "—"}
                  </td>
                  <td className="py-3 px-2 text-center hidden sm:table-cell">
                    <Badge variant="secondary" className={cn("text-xs", statusConfig[app.status])}>
                      {app.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-2 text-center hidden lg:table-cell">
                    {app.risk_score != null ? (
                      <span className={cn(
                        "font-semibold",
                        app.risk_score <= 30 ? "text-emerald-600" : app.risk_score <= 60 ? "text-amber-600" : "text-red-600"
                      )}>
                        {app.risk_score}
                      </span>
                    ) : "—"}
                  </td>
                  <td className="py-3 px-2 text-center hidden lg:table-cell">
                    {app.recommendation ? (
                      <Badge variant="secondary" className={cn("text-xs", recommendationConfig[app.recommendation])}>
                        {app.recommendation}
                      </Badge>
                    ) : "—"}
                  </td>
                  <td className="py-3 px-2 text-right">
                    <ArrowRight className="w-4 h-4 text-muted-foreground inline-block" />
                  </td>
                </tr>
              ))}
              {display.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    No applications yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}