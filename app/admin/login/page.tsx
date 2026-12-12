"use client";

import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 space-y-6">
        <div className="text-center space-y-2">
          <Image
            src="/brand/folioforge-icon.svg"
            alt="FolioForge"
            width={40}
            height={40}
            className="mx-auto h-10 w-10"
            priority
          />
          <h1 className="text-2xl font-semibold text-foreground">
            FolioForge Admin
          </h1>
          <p className="text-xs text-muted">
            Sign in to manage orders, student portals, templates, and deliveries.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium mb-1.5">
              Administrator Email
            </label>
            <Input
              id="admin-email"
              type="email"
              required
              placeholder="admin@folioforge.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium mb-1.5">
              Password
            </label>
            <Input
              id="admin-password"
              type="password"
              required
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button type="submit" variant="default" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="text-center pt-2 border-t border-border">
          <Link href="/" className="text-xs text-accent hover:underline">
            Return to FolioForge Website
          </Link>
        </div>
      </div>
    </div>
  );
}
