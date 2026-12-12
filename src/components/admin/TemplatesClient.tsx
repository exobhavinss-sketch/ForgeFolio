"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface TemplateRow {
  id: number;
  slug: string;
  name: string;
  description: string;
  theme_mode: string;
  is_available: number;
  active_projects_count: number;
}

export function TemplatesClient() {
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const loadTemplates = async () => {
    const res = await fetch("/api/admin/templates");
    const json = (await res.json()) as { templates?: TemplateRow[] };
    setTemplates(json.templates || []);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/templates")
      .then((r) => r.json())
      .then((json: { templates?: TemplateRow[] }) => {
        if (active) setTemplates(json.templates || []);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleAvailability = async (tpl: TemplateRow) => {
    const res = await fetch("/api/admin/templates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: tpl.id, isAvailable: tpl.is_available !== 1 }),
    });
    if (res.ok) {
      setNotice(`Updated availability for ${tpl.name}.`);
      loadTemplates();
    }
  };

  return (
    <div className="space-y-5">
      {notice && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5 text-xs text-primary">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="rounded-2xl border border-border bg-surface p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-background border border-border uppercase">
                  {tpl.theme_mode}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] ${
                    tpl.is_available === 1
                      ? "bg-primary/10 text-primary"
                      : "bg-black/10 text-muted"
                  }`}
                >
                  {tpl.is_available === 1 ? "Available" : "Disabled"}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-foreground">{tpl.name}</h2>
              <p className="text-xs text-muted leading-relaxed">{tpl.description}</p>
              <p className="text-[11px] text-muted pt-1">
                Active projects using template: {tpl.active_projects_count}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-border">
              <Button asChild variant="default" size="sm" className="flex-1">
                <Link
                  href={`/admin/templates/${tpl.slug}/preview`}
                  target="_blank"
                  className="inline-flex items-center justify-center gap-1"
                >
                  Live Preview <ExternalLink className="h-3 w-3" />
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => toggleAvailability(tpl)}
              >
                {tpl.is_available === 1 ? "Disable" : "Enable"}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
