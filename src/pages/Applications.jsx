import React, { useState } from 'react';
import { useQueryClient } from "@tanstack/react-query";
import { RotateCw, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ApplicationsTable from "../components/dashboard/ApplicationsTable.jsx";
import NewApplicationDialog from "../components/application/NewApplicationDialog.jsx";

export default function Applications() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Credit Applications</h1>
          <p className="text-muted-foreground">Manage and review all credit applications</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => queryClient.invalidateQueries(['applications'])}
          >
            <RotateCw className="w-4 h-4" />
          </Button>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Application
          </Button>
        </div>
      </div>

      <ApplicationsTable showAll={true} title="All Applications" />

      <NewApplicationDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}