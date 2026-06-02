import React, { useState, useCallback, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import {
  Upload,
  FileText,
  Trash2,
  CheckCircle2,
  Loader2,
  CloudUpload,
  File,
  FileSpreadsheet,
  FileImage,
  X,
  Sparkles,
  Eye,
  Download,
  Calendar,
  HardDrive,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/seperator";

const getFileIcon = (fileName) => {
  if (!fileName) return File;
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (["pdf"].includes(ext)) return FileText;
  if (["xls", "xlsx", "csv"].includes(ext)) return FileSpreadsheet;
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return FileImage;
  return File;
};

const formatFileSize = (bytes) => {
  if (!bytes) return "N/A";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
};

const DocumentUploader = ({ application, applicationId }) => {
  const appId = applicationId || application?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingFile, setProcessingFile] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const {
    data: documents = [],
    isLoading: docsLoading,
  } = useQuery({
    queryKey: ["financial-documents", appId],
    queryFn: () =>
      base44.entities.FinancialDocument.filter({ application_id: appId }),
    enabled: !!appId,
  });

  const uploadMutation = useMutation({
    mutationFn: async (file) => {
      setProcessingFile(file.name);
      setUploadProgress(10);

      // Step 1: Upload the file
      const uploadResult = await base44.integrations.Core.UploadFile({ file });
      setUploadProgress(40);

      // Step 2: Extract data using AI OCR
      const extractedData =
        await base44.integrations.Core.ExtractDataFromUploadedFile({
          file_url: uploadResult.file_url,
          json_schema: {
            type: "object",
            properties: {
              document_type: { type: "string" },
              extracted_fields: { type: "object" },
              summary: { type: "string" },
              confidence_score: { type: "number" },
            },
          },
        });
      setUploadProgress(75);

      // Step 3: Save the document record
      const savedDoc = await base44.entities.FinancialDocument.create({
        application_id: appId,
        file_name: file.name,
        file_url: uploadResult.file_url,
        file_size: file.size,
        document_type: extractedData.document_type || "Other",
        extracted_data: extractedData.extracted_fields || {},
        ai_summary: extractedData.summary || "",
        confidence_score: extractedData.confidence_score || 0,
        uploaded_at: new Date().toISOString(),
        status: "processed",
      });
      setUploadProgress(100);

      return savedDoc;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["financial-documents", appId]);
      setTimeout(() => {
        setProcessingFile(null);
        setUploadProgress(0);
      }, 800);
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error.message || "Something went wrong during upload.",
        variant: "destructive",
      });
      setProcessingFile(null);
      setUploadProgress(0);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (docId) => base44.entities.FinancialDocument.delete(docId),
    onSuccess: () => {
      queryClient.invalidateQueries(["financial-documents", appId]);
      setDeleteTargetId(null);
    },
    onError: (error) => {
      toast({
        title: "Deletion Failed",
        description: error.message || "Could not delete the document.",
        variant: "destructive",
      });
    },
  });

  const handleFiles = useCallback(
    (files) => {
      if (files && files.length > 0) {
        Array.from(files).forEach((file) => {
          uploadMutation.mutate(file);
        });
      }
    },
    [uploadMutation]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  return (
    <div className="space-y-8">
      {/* Upload Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-500 ease-out overflow-hidden group",
          isDragOver
            ? "border-violet-400 bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 scale-[1.01] shadow-2xl shadow-violet-200/50"
            : "border-slate-200 bg-gradient-to-br from-slate-50/50 via-white to-slate-50/50 hover:border-violet-300 hover:bg-gradient-to-br hover:from-violet-50/50 hover:via-purple-50/30 hover:to-fuchsia-50/50 hover:shadow-lg hover:shadow-violet-100/30",
          processingFile && "pointer-events-none opacity-70"
        )}
      >
        {/* Animated background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className={cn(
              "absolute -top-20 -right-20 w-60 h-60 rounded-full bg-gradient-to-br from-violet-200/20 to-fuchsia-200/20 blur-3xl transition-all duration-700",
              isDragOver ? "scale-150 opacity-100" : "scale-100 opacity-0 group-hover:opacity-60"
            )}
          />
          <div
            className={cn(
              "absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-gradient-to-tr from-blue-200/20 to-violet-200/20 blur-3xl transition-all duration-700",
              isDragOver ? "scale-150 opacity-100" : "scale-100 opacity-0 group-hover:opacity-60"
            )}
          />
        </div>

        <div className="relative p-12 flex flex-col items-center justify-center text-center space-y-4">
          <div
            className={cn(
              "w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500",
              isDragOver
                ? "bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-xl shadow-violet-300/50 scale-110 rotate-3"
                : "bg-gradient-to-br from-slate-100 to-slate-200 group-hover:from-violet-100 group-hover:to-fuchsia-100 group-hover:shadow-lg group-hover:shadow-violet-200/30"
            )}
          >
            <CloudUpload
              className={cn(
                "w-9 h-9 transition-all duration-500",
                isDragOver
                  ? "text-white animate-bounce"
                  : "text-slate-400 group-hover:text-violet-500"
              )}
            />
          </div>

          <div>
            <h3
              className={cn(
                "text-lg font-semibold transition-colors duration-300",
                isDragOver ? "text-violet-700" : "text-slate-700"
              )}
            >
              {isDragOver
                ? "Drop your files here"
                : "Drag & drop financial documents"}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              PDF, Excel, Images — AI will extract data automatically
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            className={cn(
              "rounded-full px-6 border-2 transition-all duration-300",
              isDragOver
                ? "border-violet-400 text-violet-600 bg-violet-50"
                : "border-slate-200 text-slate-500 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50"
            )}
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            <Upload className="w-4 h-4 mr-2" />
            Browse Files
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          accept=".pdf,.xlsx,.xls,.csv,.jpg,.jpeg,.png,.gif,.webp"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {/* Processing Indicator */}
      {processingFile && (
        <Card className="border-0 shadow-xl shadow-violet-100/50 bg-gradient-to-r from-violet-50 via-white to-fuchsia-50 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-300/50 animate-pulse">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-slate-700 truncate">
                    Processing: {processingFile}
                  </p>
                  <span className="text-xs font-bold text-violet-600 ml-2">
                    {uploadProgress}%
                  </span>
                </div>
                <Progress
                  value={uploadProgress}
                  className="h-2 bg-violet-100"
                />
                <p className="text-xs text-slate-400 mt-1.5">
                  {uploadProgress < 40
                    ? "Uploading file..."
                    : uploadProgress < 75
                      ? "AI is extracting document data..."
                      : uploadProgress < 100
                        ? "Saving to database..."
                        : "Complete!"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Documents List */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md shadow-violet-200/50">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-800">
                Uploaded Documents
              </h3>
              <p className="text-xs text-slate-400">
                {documents.length} document{documents.length !== 1 ? "s" : ""}{" "}
                on file
              </p>
            </div>
          </div>
        </div>

        {docsLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-sm font-medium text-slate-400">
              No documents uploaded yet
            </p>
            <p className="text-xs text-slate-300 mt-1">
              Upload your first document to get started
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {documents.map((doc, index) => {
              const IconComponent = getFileIcon(doc.file_name);
              return (
                <Card
                  key={doc.id}
                  className="group border-0 shadow-sm hover:shadow-xl hover:shadow-violet-100/30 transition-all duration-500 bg-white hover:-translate-y-0.5 overflow-hidden"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center gap-4 p-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center flex-shrink-0 group-hover:from-violet-200 group-hover:to-fuchsia-200 transition-all duration-300">
                        <IconComponent className="w-6 h-6 text-violet-600" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {doc.file_name || "Untitled Document"}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          {doc.document_type && (
                            <Badge
                              variant="secondary"
                              className="text-[10px] px-2 py-0 h-5 bg-violet-50 text-violet-600 border-0 font-medium"
                            >
                              {doc.document_type}
                            </Badge>
                          )}
                          <span className="text-[11px] text-slate-400 flex items-center gap-1">
                            <HardDrive className="w-3 h-3" />
                            {formatFileSize(doc.file_size)}
                          </span>
                          {doc.uploaded_at && (
                            <span className="text-[11px] text-slate-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(doc.uploaded_at).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        {doc.ai_summary && (
                          <p className="text-xs text-slate-400 mt-1.5 line-clamp-1">
                            {doc.ai_summary}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
                        {doc.confidence_score != null && (
                          <Badge
                            className={cn(
                              "text-[10px] mr-2 border-0 font-bold",
                              doc.confidence_score >= 0.8
                                ? "bg-emerald-50 text-emerald-600"
                                : doc.confidence_score >= 0.5
                                  ? "bg-amber-50 text-amber-600"
                                  : "bg-red-50 text-red-600"
                            )}
                          >
                            {Math.round(doc.confidence_score * 100)}% confidence
                          </Badge>
                        )}

                        {doc.file_url && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 transition-all duration-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(doc.file_url, '_blank');
                            }}
                            title="Open in browser"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        )}

                        <AlertDialog
                          open={deleteTargetId === doc.id}
                          onOpenChange={(open) =>
                            !open && setDeleteTargetId(null)
                          }
                        >
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-8 h-8 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all duration-200"
                              onClick={() => setDeleteTargetId(doc.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-2xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete Document?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. The document and
                                its extracted data will be permanently removed.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-xl">
                                Cancel
                              </AlertDialogCancel>
                              <AlertDialogAction
                                className="rounded-xl bg-red-500 hover:bg-red-600"
                                onClick={() => deleteMutation.mutate(doc.id)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentUploader;