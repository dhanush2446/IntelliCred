import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, MapPin, Users, Calendar } from "lucide-react";
import { format } from "date-fns";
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

export default function CompanyOverview({ application }) {
  const a = application;
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Building2 className="w-6 h-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl">{a.company_name}</CardTitle>
            <div className="flex flex-wrap gap-2 mt-1">
              <Badge variant="outline" className="text-xs">{a.sector}</Badge>
              {a.loan_type && <Badge variant="outline" className="text-xs">{a.loan_type}</Badge>}
            </div>
          </div>
        </div>
        <Badge className={cn("text-xs", statusConfig[a.status])}>{a.status}</Badge>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {a.cin_number && (
            <div>
              <p className="text-xs text-muted-foreground">CIN</p>
              <p className="text-sm font-medium mt-0.5">{a.cin_number}</p>
            </div>
          )}
          {a.pan_number && (
            <div>
              <p className="text-xs text-muted-foreground">PAN</p>
              <p className="text-sm font-medium mt-0.5">{a.pan_number}</p>
            </div>
          )}
          {a.gstin && (
            <div>
              <p className="text-xs text-muted-foreground">GSTIN</p>
              <p className="text-sm font-medium mt-0.5">{a.gstin}</p>
            </div>
          )}
          {a.cibil_score && (
            <div>
              <p className="text-xs text-muted-foreground">CIBIL Score</p>
              <p className="text-sm font-bold mt-0.5">{a.cibil_score}</p>
            </div>
          )}
          {a.promoter_names && (
            <div className="col-span-2">
              <p className="text-xs text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> Promoters</p>
              <p className="text-sm font-medium mt-0.5">{a.promoter_names}</p>
            </div>
          )}
          {a.incorporation_date && (
            <div>
              <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> Incorporated</p>
              <p className="text-sm font-medium mt-0.5">{format(new Date(a.incorporation_date), "MMM d, yyyy")}</p>
            </div>
          )}
          {a.registered_address && (
            <div className="col-span-2">
              <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> Address</p>
              <p className="text-sm font-medium mt-0.5">{a.registered_address}</p>
            </div>
          )}
        </div>

        {/* Financials */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t">
          <div>
            <p className="text-xs text-muted-foreground">Requested Amount</p>
            <p className="text-lg font-bold text-primary mt-0.5">
              {a.requested_loan_amount ? `₹${a.requested_loan_amount.toLocaleString("en-IN")}L` : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Annual Turnover</p>
            <p className="text-lg font-bold mt-0.5">
              {a.annual_turnover ? `₹${a.annual_turnover.toLocaleString("en-IN")}L` : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Net Worth</p>
            <p className="text-lg font-bold mt-0.5">
              {a.net_worth ? `₹${a.net_worth.toLocaleString("en-IN")}L` : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Existing Debt</p>
            <p className="text-lg font-bold mt-0.5">
              {a.existing_debt ? `₹${a.existing_debt.toLocaleString("en-IN")}L` : "—"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}