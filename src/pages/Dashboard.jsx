import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import ApplicationsTable from '@/components/dashboard/ApplicationsTable';
import RiskDistributionChart from '@/components/dashboard/RiskDistributionChart';
import SectorChart from '@/components/dashboard/SectorChart';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp,
  IndianRupee,
  ArrowUpRight,
  Plus,
  Sparkles,
  Shield,
  Activity,
  BarChart3,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

/* ─── Premium Stats Card ─── */
function PremiumStatsCard({ title, value, icon: Icon, subtitle, trend, trendUp, accent }) {
  const accentColors = {
    blue: {
      bg: "from-blue-50 to-indigo-50/50",
      icon: "from-blue-500 to-indigo-600",
      shadow: "shadow-blue-100",
      text: "text-blue-600",
    },
    emerald: {
      bg: "from-emerald-50 to-green-50/50",
      icon: "from-emerald-500 to-green-600",
      shadow: "shadow-emerald-100",
      text: "text-emerald-600",
    },
    amber: {
      bg: "from-amber-50 to-orange-50/50",
      icon: "from-amber-500 to-orange-500",
      shadow: "shadow-amber-100",
      text: "text-amber-600",
    },
    rose: {
      bg: "from-rose-50 to-red-50/50",
      icon: "from-rose-500 to-red-600",
      shadow: "shadow-rose-100",
      text: "text-rose-600",
    },
  };

  const colors = accentColors[accent] || accentColors.blue;

  return (
    <Card className={cn(
      "relative overflow-hidden border-0 shadow-sm hover:shadow-lg transition-all duration-500 group cursor-default",
      colors.shadow
    )}>
      {/* Subtle gradient background */}
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-40 group-hover:opacity-60 transition-opacity duration-500", colors.bg)} />
      {/* Decorative corner circle */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br from-black/[0.02] to-black/[0.04] group-hover:scale-150 transition-transform duration-700" />

      <div className="relative p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={cn(
            "w-11 h-11 rounded-xl flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-110 group-hover:rotate-3",
            "bg-gradient-to-br",
            colors.icon,
            colors.shadow
          )}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          {trend && (
            <Badge
              variant="secondary"
              className={cn(
                "text-[10px] font-bold px-2 py-0.5 border-0",
                trendUp ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
              )}
            >
              {trendUp ? "↑" : "↓"} {trend}
            </Badge>
          )}
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70 mb-1">{title}</p>
        <p className="text-3xl font-extrabold text-foreground tabular-nums tracking-tight">{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </div>
    </Card>
  );
}

/* ─── Quick Action Button ─── */
function QuickAction({ icon: Icon, label, description, href, gradient }) {
  return (
    <Link to={href} className="group">
      <div className="flex items-center gap-4 p-4 rounded-2xl border border-transparent hover:border-slate-200 bg-white/60 hover:bg-white hover:shadow-lg transition-all duration-300">
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg",
          "bg-gradient-to-br",
          gradient
        )}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{label}</p>
          <p className="text-xs text-muted-foreground truncate">{description}</p>
        </div>
        <ArrowUpRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
      </div>
    </Link>
  );
}

/* ─── DASHBOARD ─── */
export default function Dashboard() {
  const { data: applications = [] } = useQuery({
    queryKey: ['applications'],
    queryFn: () => base44.entities.CreditApplication.list('-created_date'),
  });

  const totalApps = applications.length;
  const approved = applications.filter(a => a.recommendation === 'Approve' || a.recommendation === 'Approve with Conditions').length;
  const underReview = applications.filter(a => !a.recommendation && a.status !== 'Rejected' && a.status !== 'Draft').length;
  const rejected = applications.filter(a => a.recommendation === 'Reject').length;
  const totalExposure = applications.reduce((sum, a) => sum + (a.requested_loan_amount || 0), 0);
  const avgRisk = applications.filter(a => a.risk_score != null).length > 0
    ? Math.round(applications.filter(a => a.risk_score != null).reduce((s, a) => s + a.risk_score, 0) / applications.filter(a => a.risk_score != null).length)
    : 0;

  const greetingTime = new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening';

  return (
    <div className="space-y-8">
      {/* ─── Hero Banner ─── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[hsl(222,47%,11%)] via-[hsl(222,40%,16%)] to-[hsl(240,30%,22%)] p-8 md:p-10 text-white">
        {/* Decorative orbs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-amber-400/15 to-amber-600/5 rounded-full transform -translate-y-1/3 translate-x-1/4 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-gradient-to-tr from-violet-400/10 to-blue-500/5 rounded-full transform translate-y-1/3 -translate-x-1/4 blur-2xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-radial from-white/[0.02] to-transparent rounded-full" />

        <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-white/50 text-xs font-medium uppercase tracking-wider">Live Dashboard</span>
            </div>
            <p className="text-white/50 text-sm font-medium">Good {greetingTime}, Credit Officer</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-1.5 tracking-tight bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent">
              Dashboard Overview
            </h1>
            <div className="flex items-center gap-4 mt-4 flex-wrap">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.08] border border-white/[0.06]">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-sm font-medium text-white/80">{totalApps} applications</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.08] border border-white/[0.06]">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-sm font-medium text-white/80">₹{totalExposure.toLocaleString('en-IN')} exposure</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.08] border border-white/[0.06]">
                <Activity className="w-3.5 h-3.5 text-violet-400" />
                <span className="text-sm font-medium text-white/80">{avgRisk} avg risk score</span>
              </div>
            </div>
          </div>

          <Link to="/Applications">
            <Button className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white border-0 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 transition-all duration-300 rounded-xl px-6">
              <Plus className="w-4 h-4 mr-2" />
              New Application
            </Button>
          </Link>
        </div>
      </div>

      {/* ─── Stats Grid ─── */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <PremiumStatsCard
          title="Total Applications"
          value={totalApps}
          icon={FileText}
          subtitle={`${applications.filter(a => a.status === 'Draft').length} drafts`}
          accent="blue"
        />
        <PremiumStatsCard
          title="Approved"
          value={approved}
          icon={CheckCircle2}
          trend={totalApps > 0 ? `${Math.round(approved / totalApps * 100)}%` : undefined}
          trendUp={true}
          accent="emerald"
        />
        <PremiumStatsCard
          title="Under Review"
          value={underReview}
          icon={Clock}
          subtitle="pending assessment"
          accent="amber"
        />
        <PremiumStatsCard
          title="Rejected"
          value={rejected}
          icon={XCircle}
          trend={totalApps > 0 ? `${Math.round(rejected / totalApps * 100)}%` : undefined}
          trendUp={false}
          accent="rose"
        />
      </div>

      {/* ─── Charts + Quick Actions ─── */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Charts take 2 columns */}
        <div className="lg:col-span-2 grid gap-6 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-xl hover:shadow-md transition-shadow duration-300">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-400 opacity-60 z-10 rounded-t-xl" />
            <RiskDistributionChart applications={applications} />
          </div>
          <div className="relative overflow-hidden rounded-xl hover:shadow-md transition-shadow duration-300">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 opacity-60 z-10 rounded-t-xl" />
            <SectorChart applications={applications} />
          </div>
        </div>

        {/* Quick Actions sidebar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Quick Actions</h3>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="space-y-2">
            <QuickAction
              icon={Plus}
              label="New Application"
              description="Start a new credit application"
              href="/Applications"
              gradient="from-blue-500 to-indigo-600"
            />
            <QuickAction
              icon={Sparkles}
              label="AI Research Hub"
              description="Browse AI-powered research findings"
              href="/ResearchHub"
              gradient="from-violet-500 to-purple-600"
            />
            <QuickAction
              icon={BarChart3}
              label="Assessment Center"
              description="Review pending assessments"
              href="/Assessment"
              gradient="from-amber-500 to-orange-500"
            />
            <QuickAction
              icon={Shield}
              label="Risk Overview"
              description="Monitor portfolio risk metrics"
              href="/Dashboard"
              gradient="from-emerald-500 to-green-600"
            />
          </div>
        </div>
      </div>

      {/* ─── Recent Applications ─── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-foreground">Recent Applications</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Latest credit applications across all statuses</p>
          </div>
          <Link to="/Applications">
            <Button variant="outline" size="sm" className="rounded-lg text-xs">
              View All
              <ArrowUpRight className="w-3 h-3 ml-1" />
            </Button>
          </Link>
        </div>
        <ApplicationsTable />
      </div>
    </div>
  );
}