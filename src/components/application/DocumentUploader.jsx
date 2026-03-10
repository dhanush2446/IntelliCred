import React, { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle, Clock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DOC_TYPES = ["GST Return", "ITR", "Bank Statement", "Annual Report", "Balance Sheet", "P&L Statement", "Board Minutes", "Rating Report", "Shareholding Pattern", "Sanction Letter", "Legal Notice", "Other"];

const extractionStatusConfig = {
  "Pending": { icon: Clock, color: "text-muted-foreground", bg: "bg-muted" },
  "Processing": { icon: Loader2, color: "text-blue-600", bg: "bg-blue-50", spin: true },
  "Completed": { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
  "Failed": { icon: AlertCircle, color: "text-red-600", bg: "bg-red-50" },
};

export default function DocumentUploader({ applicationId }) {
  const [docType, setDocType] = useState("");
  const [financialYear, setFinancialYear] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: documents = [] } = useQuery({
    queryKey: ["documents", applicationId],
    queryFn: () => base44.entities.FinancialDocument.filter({ application_id: applicationId }),
  });

  const createDocMutation = useMutation({
    mutationFn: (data) => base44.entities.FinancialDocument.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents", applicationId] }),
  });

  const extractMutation = useMutation({
    mutationFn: async (doc) => {
      await base44.entities.FinancialDocument.update(doc.id, { extraction_status: "Processing" });
      queryClient.invalidateQueries({ queryKey: ["documents", applicationId] });

      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: doc.file_url,
        json_schema: {
          type: "object",
          properties: {
            document_summary: { type: "string" },
            key_financial_figures: {
              type: "object",
              properties: {
                revenue: { type: "number" },
                profit: { type: "number" },
                total_assets: { type: "number" },
                total_liabilities: { type: "number" },
                net_worth: { type: "number" },
              },
            },
            key_findings: { type: "array", items: { type: "string" } },
            risk_flags: { type: "array", items: { type: "string" } },
            compliance_notes: { type: "array", items: { type: "string" } },
          },
        },
      });

      if (result.status === "success") {
        await base44.entities.FinancialDocument.update(doc.id, {
          extraction_status: "Completed",
          extracted_data: JSON.stringify(result.output),
          key_findings: result.output.key_findings?.join("; ") || "",
          risk_flags: result.output.risk_flags?.join("; ") || "",
        });
      } else {
        await base44.entities.FinancialDocument.update(doc.id, { extraction_status: "Failed" });
      }
      queryClient.invalidateQueries({ queryKey: ["documents", applicationId] });
    },
  });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !docType) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await createDocMutation.mutateAsync({
      application_id: applicationId,
      document_type: docType,
      file_url,
      file_name: file.name,
      financial_year: financialYear,
      extraction_status: "Pending",
    });
    setUploading(false);
    setDocType("");
    setFinancialYear("");
    if (fileRef.current) fileRef.current.value = "";
    toast.success("Document uploaded successfully");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <FileText className="w-5 h-5" /> Documents ({documents.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Section */}
        <div className="p-4 border-2 border-dashed rounded-xl bg-muted/30 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Document Type *</Label>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Financial Year</Label>
              <Input className="mt-1" value={financialYear} onChange={(e) => setFinancialYear(e.target.value)} placeholder="2023-24" />
            </div>
            <div className="flex items-end">
              <Button
                className="w-full"
                variant="outline"
                disabled={!docType || uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                {uploading ? "Uploading..." : "Upload File"}
              </Button>
              <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} accept=".pdf,.xlsx,.csv,.jpg,.jpeg,.png" />
            </div>
          </div>
        </div>

        {/* Documents List */}
        <div className="space-y-2">
          {documents.map((doc) => {
            const statusCfg = extractionStatusConfig[doc.extraction_status] || extractionStatusConfig.Pending;
            const StatusIcon = statusCfg.icon;
            return (
              <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                <div className={cn("p-2 rounded-lg", statusCfg.bg)}>
                  <StatusIcon className={cn("w-4 h-4", statusCfg.color, statusCfg.spin && "animate-spin")} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{doc.file_name || doc.document_type}</p>
                  <div className="flex gap-2 mt-0.5">
                    <Badge variant="outline" className="text-xs">{doc.document_type}</Badge>
                    {doc.financial_year && <Badge variant="outline" className="text-xs">{doc.financial_year}</Badge>}
                  </div>
                </div>
                <div className="flex gap-2">
                  {doc.extraction_status === "Pending" && (
                    <Button size="sm" variant="outline" onClick={() => extractMutation.mutate(doc)} disabled={extractMutation.isPending}>
                      <Sparkles className="w-3 h-3 mr-1" /> Extract
                    </Button>
                  )}
                  {doc.file_url && (
                    <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="ghost">View</Button>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
          {documents.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">No documents uploaded yet</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}