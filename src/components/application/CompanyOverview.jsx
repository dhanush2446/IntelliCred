import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, MapPin, Users, Calendar, Pencil, Save, X, Loader2 } from "lucide-react";
import { format } from "date-fns";

// FIXED 1: Capital 'L' for Lib
import { cn } from "@/lib/utils"; 
// FIXED 2: Replaced 'sonner' with standard shadcn toast
import { useToast } from "@/components/ui/use-toast";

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
  const { toast } = useToast(); // Initialized the toast hook here
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(application);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      // Ensure numerical fields are parsed correctly
      const payload = {
        ...(data || {}),
        requested_loan_amount: Number(data?.requested_loan_amount) || 0,
        annual_turnover: Number(data?.annual_turnover) || 0,
        net_worth: Number(data?.net_worth) || 0,
        existing_debt: Number(data?.existing_debt) || 0,
        cibil_score: Number(data?.cibil_score) || 0,
      };
      return await base44.entities.CreditApplication.update(application.id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["application", application.id] });
      setIsEditing(false);
    },
    onError: () => {
      toast({ 
        variant: "destructive", 
        title: "Error", 
        description: "Failed to update application details" 
      });
    },
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCancel = () => {
    setFormData(application); // Revert changes
    setIsEditing(false);
  };

  const a = application;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between flex-wrap gap-4 border-b pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Building2 className="w-6 h-6 text-primary" />
          </div>
          <div>
            {isEditing ? (
              <Input
                className="font-bold text-lg h-8 w-[250px]"
                value={formData.company_name || ""}
                onChange={(e) => handleChange("company_name", e.target.value)}
                placeholder="Company Name"
              />
            ) : (
              <CardTitle className="text-xl">{a.company_name}</CardTitle>
            )}

            {!isEditing && (
              <div className="flex flex-wrap gap-2 mt-1">
                <Badge variant="outline" className="text-xs">{a.sector}</Badge>
                {a.loan_type && <Badge variant="outline" className="text-xs">{a.loan_type}</Badge>}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Status Dropdown */}
          {isEditing ? (
            <Select value={formData.status} onValueChange={(val) => handleChange("status", val)}>
              <SelectTrigger className="w-[180px] h-8 text-xs">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(statusConfig).map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Badge variant="secondary" className={cn("text-xs px-2 py-1", statusConfig[a.status] || "bg-muted text-muted-foreground")}>{a.status}</Badge>
          )}

          {!isEditing ? (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Pencil className="w-4 h-4 mr-2" /> Edit Details
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={handleCancel} disabled={updateMutation.isPending}>
                <X className="w-4 h-4 mr-1" /> Cancel
              </Button>
              <Button size="sm" onClick={() => updateMutation.mutate(formData)} disabled={updateMutation.isPending}>
                {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-1" />} 
                Save
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {isEditing ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">Sector</Label>
              <Input className="h-8 text-sm mt-1" value={formData.sector || ""} onChange={(e) => handleChange("sector", e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Loan Type</Label>
              <Input className="h-8 text-sm mt-1" value={formData.loan_type || ""} onChange={(e) => handleChange("loan_type", e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">CIN Number</Label>
              <Input className="h-8 text-sm mt-1" value={formData.cin_number || ""} onChange={(e) => handleChange("cin_number", e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">PAN</Label>
              <Input className="h-8 text-sm mt-1" value={formData.pan_number || ""} onChange={(e) => handleChange("pan_number", e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">GSTIN</Label>
              <Input className="h-8 text-sm mt-1" value={formData.gstin || ""} onChange={(e) => handleChange("gstin", e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">CIBIL Score</Label>
              <Input type="number" min="0" max="900" className="h-8 text-sm mt-1" value={formData.cibil_score || ""} onChange={(e) => handleChange("cibil_score", e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Incorporation Date</Label>
              <Input type="date" className="h-8 text-sm mt-1" value={formData.incorporation_date ? formData.incorporation_date.split('T')[0] : ""} onChange={(e) => handleChange("incorporation_date", e.target.value)} />
            </div>
            <div className="col-span-2">
              <Label className="text-xs text-muted-foreground">Promoter Names</Label>
              <Input className="h-8 text-sm mt-1" value={formData.promoter_names || ""} onChange={(e) => handleChange("promoter_names", e.target.value)} />
            </div>
            <div className="col-span-2 md:col-span-4">
              <Label className="text-xs text-muted-foreground">Registered Address</Label>
              <Input className="h-8 text-sm mt-1" value={formData.registered_address || ""} onChange={(e) => handleChange("registered_address", e.target.value)} />
            </div>
          </div>
        ) : (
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
        )}

        {/* Financials Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t">
          <div>
            <Label className="text-xs text-muted-foreground">Requested Amount (₹)</Label>
            {isEditing ? (
              <Input type="number" min="0" step="0.5" className="h-8 text-sm mt-1" value={formData.requested_loan_amount || ""} onChange={(e) => handleChange("requested_loan_amount", e.target.value)} />
            ) : (
              <p className="text-lg font-bold text-primary mt-0.5">
                {a.requested_loan_amount ? `₹${Number(a.requested_loan_amount).toLocaleString("en-IN")}` : "—"}
              </p>
            )}
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Annual Turnover (₹)</Label>
            {isEditing ? (
              <Input type="number" min="0" step="0.5" className="h-8 text-sm mt-1" value={formData.annual_turnover || ""} onChange={(e) => handleChange("annual_turnover", e.target.value)} />
            ) : (
              <p className="text-lg font-bold mt-0.5">
                {a.annual_turnover ? `₹${Number(a.annual_turnover).toLocaleString("en-IN")}` : "—"}
              </p>
            )}
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Net Worth (₹)</Label>
            {isEditing ? (
              <Input type="number" step="0.5" className="h-8 text-sm mt-1" value={formData.net_worth || ""} onChange={(e) => handleChange("net_worth", e.target.value)} />
            ) : (
              <p className="text-lg font-bold mt-0.5">
                {a.net_worth ? `₹${Number(a.net_worth).toLocaleString("en-IN")}` : "—"}
              </p>
            )}
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Existing Debt (₹)</Label>
            {isEditing ? (
              <Input type="number" min="0" step="0.5" className="h-8 text-sm mt-1" value={formData.existing_debt || ""} onChange={(e) => handleChange("existing_debt", e.target.value)} />
            ) : (
              <p className="text-lg font-bold mt-0.5">
                {a.existing_debt ? `₹${Number(a.existing_debt).toLocaleString("en-IN")}` : "—"}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}