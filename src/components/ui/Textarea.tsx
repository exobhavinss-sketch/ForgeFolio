import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = ({
  error,
  className,
  ...props
}: TextareaProps) => {
  return (
    <div className="space-y-1.5">
      <textarea
        className={cn(
          "block w-full rounded-xl border border-border bg-background text-foreground px-4 py-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] transition-colors resize-none min-h-28",
          error && "border-destructive focus-visible:ring-destructive",
          className,
        )}
        {...props}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
};
