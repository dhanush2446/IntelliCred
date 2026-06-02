import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  FileText,
  Search,
  BarChart3,
  Plus,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Bell,
  User,
  Shield,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Applications", href: "/Applications", icon: FileText },
  { name: "Research Hub", href: "/ResearchHub", icon: Search },
  { name: "Assessment", href: "/Assessment", icon: BarChart3 },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentNav = navigation.find(
    (n) => n.href === location.pathname || (location.pathname === "/" && n.href === "/")
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed md:relative z-50 flex flex-col h-full transition-all duration-300 ease-in-out",
          "bg-[hsl(222,47%,11%)] text-[hsl(220,20%,85%)]",
          collapsed ? "w-[68px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Brand */}
        <div className={cn(
          "flex items-center h-16 px-4 border-b border-white/10 flex-shrink-0",
          collapsed ? "justify-center" : "justify-between"
        )}>
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[hsl(40,70%,50%)] to-[hsl(30,80%,45%)] flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <h1 className="text-sm font-bold text-white tracking-tight truncate">
                  Intelli-Credit
                </h1>
                <p className="text-[10px] text-white/40 truncate">Credit Assessment</p>
              </div>
            )}
          </Link>
          {/* Collapse toggle (desktop only) */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex w-6 h-6 items-center justify-center rounded-md hover:bg-white/10 text-white/40 hover:text-white/80 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
          {/* Mobile close */}
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden w-6 h-6 flex items-center justify-center rounded-md hover:bg-white/10 text-white/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href ||
              (item.href === "/" && location.pathname === "/") ||
              (item.href !== "/" && location.pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "group flex items-center rounded-xl transition-all duration-200",
                  collapsed ? "justify-center p-3" : "px-3 py-2.5 gap-3",
                  isActive
                    ? "bg-gradient-to-r from-[hsl(40,70%,50%)] to-[hsl(35,75%,48%)] text-white shadow-lg shadow-amber-500/20"
                    : "text-white/50 hover:text-white hover:bg-white/8"
                )}
                title={collapsed ? item.name : undefined}
              >
                <item.icon
                  className={cn(
                    "flex-shrink-0",
                    collapsed ? "w-5 h-5" : "w-4.5 h-4.5",
                    isActive ? "text-white" : "text-white/50 group-hover:text-white"
                  )}
                />
                {!collapsed && (
                  <span className="text-sm font-medium truncate">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* New Application Button */}
        <div className={cn("p-3 border-t border-white/10 flex-shrink-0", collapsed && "px-2")}>
          <Link to="/Applications">
            <Button
              size={collapsed ? "icon" : "default"}
              className={cn(
                "bg-gradient-to-r from-[hsl(40,70%,50%)] to-[hsl(35,75%,48%)] hover:from-[hsl(40,70%,45%)] hover:to-[hsl(35,75%,43%)] text-white border-0 shadow-lg shadow-amber-500/20",
                collapsed ? "w-full" : "w-full"
              )}
            >
              <Plus className={cn("w-4 h-4", !collapsed && "mr-2")} />
              {!collapsed && "New Application"}
            </Button>
          </Link>
        </div>

        {/* User Section */}
        <div className={cn(
          "p-3 border-t border-white/10 flex-shrink-0",
          collapsed ? "flex justify-center" : "flex items-center gap-3"
        )}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">Credit Officer</p>
              <p className="text-[10px] text-white/40 truncate">officer@bank.com</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between h-14 px-4 md:px-6 bg-white border-b flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
              {currentNav && currentNav.href !== "/" && (
                <>
                  <span>/</span>
                  <span className="text-foreground font-medium">{currentNav.name}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
              <Bell className="w-4.5 h-4.5 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full pulse-dot" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}