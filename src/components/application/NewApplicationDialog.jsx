import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const SECTORS = ["Manufacturing", "IT/ITES", "NBFC", "Infrastructure", "Real Estate", "Pharma", "Textiles", "Agriculture", "Retail", "Energy", "Telecom", "Other"];
const LOAN_TYPES = ["Term Loan", "Working Capital", "CC/OD", "Letter of Credit", "Bank Guarantee", "Project Finance"];

export default function NewApplicationDialog({ open, onOpenChange, onSubmit, isSubmitting }) {
  const [form, setForm] = useState({
    company_name: "",
    cin_number: "",
    pan_number: "",
    gstin: "",
    sector: "",
    loan_type: "",
    requested_loan_amount: "",
    loan_purpose: "",
    promoter_names: "",
    annual_turnover: "",
    net_worth: "",
    existing_debt: "",
    cibil_score: "",
  });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    const data = { ...form };
    ["requested_loan_amount", "annual_turnover", "net_worth", "existing_debt", "cibil_score"].forEach((f) => {
      if (data[f]) data[f] = parseFloat(data[f]);
      else delete data[f];
    });
    onSubmit(data);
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
            <Label>Requested Amount (₹ Lakhs)</Label>
            <Input type="number" value={form.requested_loan_amount} onChange={(e) => update("requested_loan_amount", e.target.value)} placeholder="500" />
          </div>
          <div className="md:col-span-2">
            <Label>Purpose of Loan</Label>
            <Textarea value={form.loan_purpose} onChange={(e) => update("loan_purpose", e.target.value)} placeholder="Working capital for expansion..." rows={2} />
          </div>
          <div className="md:col-span-2">
            <Label>Key Promoters/Directors</Label>
            <Input value={form.promoter_names} onChange={(e) => update("promoter_names", e.target.value)} placeholder="Mukesh Ambani, Nita Ambani" />
          </div>
          <div>
            <Label>Annual Turnover (₹ Lakhs)</Label>
            <Input type="number" value={form.annual_turnover} onChange={(e) => update("annual_turnover", e.target.value)} />
          </div>
          <div>
            <Label>Net Worth (₹ Lakhs)</Label>
            <Input type="number" value={form.net_worth} onChange={(e) => update("net_worth", e.target.value)} />
          </div>
          <div>
            <Label>Existing Debt (₹ Lakhs)</Label>
            <Input type="number" value={form.existing_debt} onChange={(e) => update("existing_debt", e.target.value)} />
          </div>
          <div>
            <Label>CIBIL Commercial Score</Label>
            <Input type="number" value={form.cibil_score} onChange={(e) => update("cibil_score", e.target.value)} placeholder="1-10" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!form.company_name || !form.sector || isSubmitting}>
            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Create Application
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}