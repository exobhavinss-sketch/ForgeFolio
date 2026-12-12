"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function SettingsClient() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [envInfo, setEnvInfo] = useState<{
    storageProvider: string;
    databaseProvider: string;
    whatsappConfigured: boolean;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then(
        (json: {
          settings?: Record<string, string>;
          environment?: {
            storageProvider: string;
            databaseProvider: string;
            whatsappConfigured: boolean;
          };
        }) => {
          setSettings(json.settings || {});
          setEnvInfo(json.environment || null);
        },
      );
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setNotice("Settings saved.");
    }
  };

  const fields = [
    { key: "default_turnaround_days", label: "Default Turnaround (Days)" },
    { key: "starter_max_revisions", label: "Starter Package Max Revisions" },
    { key: "professional_max_revisions", label: "Professional Package Max Revisions" },
    { key: "premium_max_revisions", label: "Premium Package Max Revisions" },
    { key: "submission_token_ttl_days", label: "Submission Link Expiration (Days)" },
    { key: "review_token_ttl_days", label: "Customer Review Link Expiration (Days)" },
    { key: "business_email", label: "Business Support Email" },
    { key: "business_whatsapp", label: "Business WhatsApp Number" },
  ];

  return (
    <div className="space-y-6">
      {envInfo && (
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-2 text-xs">
          <h2 className="text-sm font-semibold text-foreground">
            Active Infrastructure
          </h2>
          <p className="text-muted">Database: {envInfo.databaseProvider}</p>
          <p className="text-muted">Storage: {envInfo.storageProvider}</p>
          <p className="text-muted">
            Public WhatsApp Env Configured: {envInfo.whatsappConfigured ? "Yes" : "No"}
          </p>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-xs text-primary">
          {notice}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-border bg-surface p-6 space-y-4"
      >
        <h2 className="text-base font-semibold text-foreground">
          Production Policies &amp; Defaults
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((f) => (
            <div key={f.key}>
              <label className="block text-xs font-medium mb-1.5">{f.label}</label>
              <Input
                value={settings[f.key] || ""}
                onChange={(e) =>
                  setSettings({ ...settings, [f.key]: e.target.value })
                }
              />
            </div>
          ))}
        </div>

        <div className="pt-2">
          <Button type="submit" variant="default" size="sm">
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
