import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.ComponentProps<"input"> {
  error?: string;
}

export const Input = ({
  type = "text",
  error,
  className,
  ...props
}: InputProps) => {
  return (
    <div className="space-y-1.5">
      <input
        type={type}
        className={cn(
          "block w-full rounded-xl border border-border bg-background text-foreground px-4 py-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] transition-colors",
          error && "border-destructive focus-visible:ring-destructive",
          className,
        )}
        {...props}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
};
