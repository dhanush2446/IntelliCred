import React, { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Building2, Calendar, DollarSign, Shield, FileText, Search, MessageSquare, BarChart3, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createPageUrl } from '@/utils';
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
} from '@/components/ui/alert-dialog';

import DocumentUploader from '@/components/application/DocumentUploader';
import ResearchPanel from '@/components/application/ResearchPanel';
import OfficerNotes from '@/components/application/OfficerNotes';
import CreditAssessment from '@/components/application/CreditAssessment';
import CompanyOverview from '@/components/application/CompanyOverview';
import DocumentAnalysis from '@/components/application/DocumentAnalysis';

const statusConfig = {
  "Draft": { color: "bg-slate-100 text-slate-700", label: "Draft" },
  "Data Collection": { color: "bg-blue-50 text-blue-700", label: "Collecting Data" },
  "Under Review": { color: "bg-amber-50 text-amber-700", label: "Under Review" },
  "Research In Progress": { color: "bg-purple-50 text-purple-700", label: "Researching" },
  "Assessment Ready": { color: "bg-emerald-50 text-emerald-700", label: "Assessment Ready" },
  "Approved": { color: "bg-green-50 text-green-800", label: "Approved" },
  "Rejected": { color: "bg-red-50 text-red-700", label: "Rejected" },
};

const tabConfig = [
  { value: 'overview', label: 'Overview', icon: Building2 },
  { value: 'documents', label: 'Documents', icon: FileText },
  { value: 'analysis', label: 'Analysis', icon: Sparkles },
  { value: 'research', label: 'Research', icon: Search },
  { value: 'notes', label: 'Notes', icon: MessageSquare },
  { value: 'assessment', label: 'Assessment', icon: BarChart3 },
];

export default function ApplicationDetail() {
  const [searchParams] = useSearchParams();
  const applicationId = searchParams.get('id');
  const [activeTab, setActiveTab] = useState('overview');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.CreditApplication.delete(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      navigate(createPageUrl('Applications') || '/Applications');
    },
  });

  const { data: application, isLoading } = useQuery({
    queryKey: ['application', applicationId],
    queryFn: () => base44.entities.CreditApplication.get(applicationId),
    enabled: !!applicationId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-muted-foreground">Loading application...</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <Building2 className="w-8 h-8 text-muted-foreground/50" />
        </div>
        <h2 className="text-lg font-semibold mb-2">Application Not Found</h2>
        <p className="text-sm text-muted-foreground mb-6">The application you're looking for doesn't exist or has been removed.</p>
        <Link to={createPageUrl('Applications')}>
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Applications
          </Button>
        </Link>
      </div>
    );
  }

  const status = application.status || "Draft";
  const statusStyle = statusConfig[status] || statusConfig["Draft"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Link to={createPageUrl('Applications')}>
            <Button variant="ghost" size="icon" className="rounded-xl hover:bg-muted">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-foreground">{application.company_name}</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {application.cin_number || application.gstin || application.sector}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={cn("text-xs px-3 py-1.5 font-medium border-0", statusStyle.color)}>
            {statusStyle.label}
          </Badge>
          <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 hover:border-red-300">
                <Trash2 className="w-4 h-4 mr-1.5" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Application?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the application for <strong>{application.company_name}</strong> and all associated data. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="rounded-xl bg-red-500 hover:bg-red-600"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Delete Application
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Requested</p>
            <p className="text-xl font-bold text-foreground mt-1 tabular-nums">
              ₹{(application.requested_loan_amount || 0).toLocaleString('en-IN')}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Risk Score</p>
            <p className={cn(
              "text-xl font-bold mt-1 tabular-nums",
              application.risk_score != null
                ? application.risk_score <= 30 ? "text-emerald-600" :
                  application.risk_score <= 60 ? "text-amber-600" : "text-red-600"
                : "text-muted-foreground"
            )}>
              {application.risk_score ?? "—"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Sector</p>
            <p className="text-sm font-semibold text-foreground mt-1.5">{application.sector || "—"}</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Loan Type</p>
            <p className="text-sm font-semibold text-foreground mt-1.5">{application.loan_type || "—"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tab Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="border-b px-1">
            <TabsList className="bg-transparent h-auto p-0 w-full justify-start gap-0">
              {tabConfig.map(tab => {
                const isActive = activeTab === tab.value;
                return (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className={cn(
                      "relative rounded-none border-b-2 px-4 py-3 text-sm font-medium transition-all",
                      "data-[state=active]:shadow-none",
                      isActive
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30"
                    )}
                  >
                    <tab.icon className="w-4 h-4 mr-2 inline-block" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          <div className="p-6">
            <TabsContent value="overview" className="mt-0">
              <CompanyOverview application={application} />
            </TabsContent>
            <TabsContent value="documents" className="mt-0">
              <DocumentUploader applicationId={application.id} />
            </TabsContent>
            <TabsContent value="analysis" className="mt-0">
              <DocumentAnalysis applicationId={application.id} />
            </TabsContent>
            <TabsContent value="research" className="mt-0">
              <ResearchPanel applicationId={application.id} application={application} />
            </TabsContent>
            <TabsContent value="notes" className="mt-0">
              <OfficerNotes applicationId={application.id} />
            </TabsContent>
            <TabsContent value="assessment" className="mt-0">
              <CreditAssessment application={application} />
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </div>
  );
}