import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CompanyOverview from "../components/application/CompanyOverview";
import DocumentUploader from "../components/application/DocumentUploader";
import ResearchPanel from "../components/application/ResearchPanel";
import OfficerNotes from "../components/application/OfficerNotes";
import CreditAssessment from "../components/application/CreditAssessment";

export default function ApplicationDetail() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  const { data: application, isLoading } = useQuery({
    queryKey: ["application", id],
    queryFn: async () => {
      const apps = await base44.entities.CreditApplication.filter({ id });
      return apps[0];
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Application not found</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(createPageUrl("Applications"))}>
          Back to Applications
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(createPageUrl("Applications"))}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Applications
      </Button>

      <CompanyOverview application={application} />

      <Tabs defaultValue="documents" className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="research">AI Research</TabsTrigger>
          <TabsTrigger value="notes">Officer Notes</TabsTrigger>
          <TabsTrigger value="assessment">Credit Assessment</TabsTrigger>
        </TabsList>
        <TabsContent value="documents" className="mt-4">
          <DocumentUploader applicationId={application.id} />
        </TabsContent>
        <TabsContent value="research" className="mt-4">
          <ResearchPanel application={application} />
        </TabsContent>
        <TabsContent value="notes" className="mt-4">
          <OfficerNotes applicationId={application.id} />
        </TabsContent>
        <TabsContent value="assessment" className="mt-4">
          <CreditAssessment application={application} />
        </TabsContent>
      </Tabs>
    </div>
  );
}