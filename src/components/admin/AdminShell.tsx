"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import {
  FileCheck2,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Package,
  Send,
  Settings,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/submissions", label: "Student Information", icon: FileCheck2 },
  { href: "/admin/templates", label: "Portfolio Templates", icon: LayoutTemplate },
  { href: "/admin/projects", label: "Portfolio Projects", icon: FolderKanban },
  { href: "/admin/deliveries", label: "Website Deliveries", icon: Send },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function AdminShell({
  adminName,
  adminEmail,
  title,
  description,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navContent = (
    <nav aria-label="Admin Navigation" className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors",
              isActive
                ? "bg-primary text-white font-medium"
                : "text-foreground/80 hover:bg-black/5 hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border bg-surface p-5 justify-between">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <Link href="/admin" className="inline-flex items-center gap-2">
              <Logo className="h-6" responsive={false} />
              <span className="text-xs text-primary font-medium">Studio</span>
            </Link>
          </div>
          {navContent}
        </div>

        <div className="border-t border-border pt-4 space-y-3">
          <div className="px-2">
            <p className="text-xs font-semibold text-foreground truncate">{adminName}</p>
            <p className="text-[11px] text-muted truncate">{adminEmail}</p>
          </div>
          <div className="flex items-center justify-between gap-2 px-2">
            <Link href="/" className="text-xs text-accent hover:underline">
              Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-destructive transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md px-4 h-14 flex items-center justify-between">
        <Link href="/admin" className="inline-flex items-center gap-2">
          <Logo className="h-6" responsive={false} />
          <span className="text-xs text-primary font-medium">Studio</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="p-2 rounded-lg border border-border"
          aria-label="Toggle admin navigation"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {mobileOpen && (
        <div className="lg:hidden border-b border-border bg-surface p-4 space-y-4">
          {navContent}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-border py-2 text-xs text-destructive"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 space-y-6">
          <div className="border-b border-border pb-5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-muted mt-1">{description}</p>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
