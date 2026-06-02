import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function StatsCard({ title, value, subtitle, icon: Icon, trend, trendUp }) {
  return (
    <Card className="p-5 relative overflow-hidden group card-hover border-0 shadow-sm hover:shadow-xl">
      {/* Decorative accent */}
      <div className="absolute top-0 right-0 w-20 h-20 transform translate-x-4 -translate-y-4 rounded-full bg-gradient-to-br from-primary/5 to-primary/10 group-hover:scale-125 transition-transform duration-500" />

      <div className="relative flex items-start justify-between">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold text-foreground tabular-nums">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          {trend && (
            <p className={cn("text-xs font-semibold flex items-center gap-1", trendUp ? "text-emerald-600" : "text-red-500")}>
              <span>{trendUp ? "↑" : "↓"}</span>{trend}
            </p>
          )}
        </div>
        <div className={cn(
          "w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300",
          "bg-gradient-to-br from-primary/10 to-primary/5 group-hover:from-primary/20 group-hover:to-primary/10 group-hover:shadow-md"
        )}>
          {Icon ? (
            <Icon className="w-5 h-5 text-primary" />
          ) : (
            <div className="w-5 h-5" />
          )}
        </div>
      </div>
    </Card>
  );
}