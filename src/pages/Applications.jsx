import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import ApplicationsTable from "../components/dashboard/ApplicationsTable";
import NewApplicationDialog from "../components/application/NewApplicationDialog";
import { Skeleton } from "@/components/ui/skeleton";

export default function Applications() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["applications"],
    queryFn: () => base44.entities.CreditApplication.list("-created_date"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CreditApplication.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      setDialogOpen(false);
    },
  });

  const filtered = applications.filter((app) =>
    app.company_name?.toLowerCase().includes(search.toLowerCase()) ||
    app.sector?.toLowerCase().includes(search.toLowerCase()) ||
    app.cin_number?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return <Skeleton className="h-96 rounded-xl" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search company, sector, CIN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Application
        </Button>
      </div>

      <ApplicationsTable applications={filtered} title="All Applications" showAll />

      <NewApplicationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={(data) => createMutation.mutate(data)}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}