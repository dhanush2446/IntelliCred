import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

const SECTORS = ["Manufacturing", "IT/ITES", "NBFC", "Infrastructure", "Real Estate", "Pharma", "Textiles", "Agriculture", "Retail", "Energy", "Telecom", "Other"];
const LOAN_TYPES = ["Term Loan", "Working Capital", "CC/OD", "Letter of Credit", "Bank Guarantee", "Project Finance"];

export default function NewApplicationDialog({ open, onOpenChange }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    company_name: "", cin_number: "", pan_number: "", gstin: "", sector: "", loan_type: "",
    requested_loan_amount: "", loan_purpose: "", promoter_names: "", annual_turnover: "",
    net_worth: "", existing_debt: "", cibil_score: "",
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CreditApplication.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      onOpenChange(false);
      // Clear form
      setForm({
        company_name: "", cin_number: "", pan_number: "", gstin: "", sector: "", loan_type: "",
        requested_loan_amount: "", loan_purpose: "", promoter_names: "", annual_turnover: "",
        net_worth: "", existing_debt: "", cibil_score: ""
      });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to create application." });
    }
  });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    if (!form.company_name.trim() || !form.sector) {
      toast({ variant: "destructive", title: "Validation Error", description: "Company name and sector are required." });
      return;
    }

    const data = { ...form, status: "Draft" };
    
    // Convert numeric fields
    ["requested_loan_amount", "annual_turnover", "net_worth", "existing_debt", "cibil_score"].forEach((f) => {
      if (data[f]) data[f] = parseFloat(data[f]);
      else delete data[f];
    });
    
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Credit Application</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
          <div className="md:col-span-2">
            <Label>Company Name *</Label>
            <Input value={form.company_name} onChange={(e) => update("company_name", e.target.value)} placeholder="e.g. Reliance Industries Ltd" />
          </div>
          <div>
            <Label>CIN Number</Label>
            <Input value={form.cin_number} onChange={(e) => update("cin_number", e.target.value)} placeholder="L17110MH1973PLC019786" />
          </div>
          <div>
            <Label>PAN Number</Label>
            <Input value={form.pan_number} onChange={(e) => update("pan_number", e.target.value)} placeholder="AAACR5055K" />
          </div>
          <div>
            <Label>GSTIN</Label>
            <Input value={form.gstin} onChange={(e) => update("gstin", e.target.value)} placeholder="27AAACR5055K1Z5" />
          </div>
          <div>
            <Label>Sector *</Label>
            <Select value={form.sector} onValueChange={(v) => update("sector", v)}>
              <SelectTrigger><SelectValue placeholder="Select sector" /></SelectTrigger>
              <SelectContent>
                {SECTORS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Loan Type</Label>
            <Select value={form.loan_type} onValueChange={(v) => update("loan_type", v)}>
              <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent>
                {LOAN_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Requested Amount (₹)</Label>
            <Input type="number" value={form.requested_loan_amount} onChange={(e) => update("requested_loan_amount", e.target.value)} placeholder="500" />
          </div>
          <div className="md:col-span-2">
            <Label>Purpose of Loan</Label>
            {/* 3. Fallback to native HTML textarea to prevent UI component crashes */}
            <textarea 
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={form.loan_purpose} 
              onChange={(e) => update("loan_purpose", e.target.value)} 
              placeholder="Working capital for expansion..." 
              rows={2} 
            />
          </div>
          <div className="md:col-span-2">
            <Label>Key Promoters/Directors</Label>
            <Input value={form.promoter_names} onChange={(e) => update("promoter_names", e.target.value)} placeholder="Mukesh Ambani, Nita Ambani" />
          </div>
          <div>
            <Label>Annual Turnover (₹)</Label>
            <Input type="number" value={form.annual_turnover} onChange={(e) => update("annual_turnover", e.target.value)} />
          </div>
          <div>
            <Label>Net Worth (₹)</Label>
            <Input type="number" value={form.net_worth} onChange={(e) => update("net_worth", e.target.value)} />
          </div>
          <div>
            <Label>Existing Debt (₹)</Label>
            <Input type="number" value={form.existing_debt} onChange={(e) => update("existing_debt", e.target.value)} />
          </div>
          <div>
            <Label>CIBIL Commercial Score</Label>
            <Input type="number" value={form.cibil_score} onChange={(e) => update("cibil_score", e.target.value)} placeholder="1-10" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!form.company_name || !form.sector || createMutation.isPending}>
            {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Create Application
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}