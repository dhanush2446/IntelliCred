import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { FileStack, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";
import StatsCard from "../components/dashboard/StatsCard";
import ApplicationsTable from "../components/dashboard/ApplicationsTable";
import RiskDistributionChart from "../components/dashboard/RiskDistributionChart";
import SectorChart from "../components/dashboard/SectorChart";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["applications"],
    queryFn: () => base44.entities.CreditApplication.list("-created_date"),
  });

  const totalAmount = applications.reduce((sum, a) => sum + (a.requested_loan_amount || 0), 0);
  const highRisk = applications.filter((a) => a.risk_score != null && a.risk_score > 60).length;
  const approved = applications.filter((a) => a.recommendation === "Approve" || a.recommendation === "Approve with Conditions").length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Applications"
          value={applications.length}
          subtitle="All credit applications"
          icon={FileStack}
        />
        <StatsCard
          title="Total Exposure"
          value={`₹${(totalAmount / 100).toFixed(1)}Cr`}
          subtitle="Requested amount"
          icon={TrendingUp}
        />
        <StatsCard
          title="High Risk"
          value={highRisk}
          subtitle="Score > 60"
          icon={AlertTriangle}
        />
        <StatsCard
          title="Approved"
          value={approved}
          subtitle="Recommended"
          icon={CheckCircle2}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RiskDistributionChart applications={applications} />
        <SectorChart applications={applications} />
      </div>

      {/* Recent Applications */}
      <ApplicationsTable applications={applications} />
    </div>
  );
}