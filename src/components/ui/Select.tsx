"use client";

import * as React from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectContextValue {
  value: string;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onSelect: (value: string, label: string) => void;
  selectedLabel: string;
  registerOption: (value: string, label: string) => void;
}

const SelectContext = React.createContext<SelectContextValue | null>(null);

function useSelectContext() {
  const ctx = React.useContext(SelectContext);
  if (!ctx) {
    throw new Error("Select subcomponents must be used within <Select>");
  }
  return ctx;
}

export interface SelectProps {
  value?: string;
  selectedValue?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export const Select = ({
  value,
  selectedValue,
  defaultValue = "",
  onValueChange,
  children,
  className,
}: SelectProps) => {
  const controlledValue = value ?? selectedValue;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const [labels, setLabels] = React.useState<Record<string, string>>({});
  const containerRef = React.useRef<HTMLDivElement>(null);

  const currentValue = controlledValue !== undefined ? controlledValue : internalValue;

  const registerOption = React.useCallback((optValue: string, label: string) => {
    setLabels((prev) => (prev[optValue] === label ? prev : { ...prev, [optValue]: label }));
  }, []);

  const handleSelect = React.useCallback(
    (nextValue: string, label: string) => {
      if (controlledValue === undefined) {
        setInternalValue(nextValue);
      }
      setLabels((prev) => (prev[nextValue] === label ? prev : { ...prev, [nextValue]: label }));
      onValueChange?.(nextValue);
      setOpen(false);
    },
    [controlledValue, onValueChange],
  );

  React.useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const contextValue = React.useMemo(
    () => ({
      value: currentValue,
      open,
      setOpen,
      onSelect: handleSelect,
      selectedLabel: labels[currentValue] ?? "",
      registerOption,
    }),
    [currentValue, open, handleSelect, labels, registerOption],
  );

  return (
    <SelectContext.Provider value={contextValue}>
      <div ref={containerRef} className={cn("relative w-full", className)}>
        {children}
      </div>
    </SelectContext.Provider>
  );
};

export interface SelectTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const SelectTrigger = ({
  children,
  className,
  ...props
}: SelectTriggerProps) => {
  const { open, setOpen } = useSelectContext();

  return (
    <button
      type="button"
      aria-haspopup="listbox"
      aria-expanded={open}
      onClick={() => setOpen((prev) => !prev)}
      className={cn(
        "flex w-full items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDown
        className={cn(
          "ml-2 h-4 w-4 text-muted-foreground transition-transform duration-200",
          open && "rotate-180",
        )}
      />
    </button>
  );
};

export interface SelectValueProps {
  children?: React.ReactNode;
  placeholder?: string;
  className?: string;
}

export const SelectValue = ({
  children,
  placeholder = "Select an option",
  className,
}: SelectValueProps) => {
  const { value, selectedLabel } = useSelectContext();
  const display = selectedLabel || (value ? value : children ?? placeholder);

  return (
    <span
      className={cn(
        "truncate text-left",
        !selectedLabel && !value && "text-muted-foreground",
        className,
      )}
    >
      {display}
    </span>
  );
};

export interface SelectContentProps {
  children: React.ReactNode;
  className?: string;
}

export const SelectContent = ({
  children,
  className,
}: SelectContentProps) => {
  const { open } = useSelectContext();

  if (!open) {
    return <div className="hidden">{children}</div>;
  }

  return (
    <div
      role="listbox"
      className={cn(
        "absolute left-0 top-full mt-1.5 w-full rounded-xl border border-border bg-popover p-1.5 text-foreground shadow-xl z-50 max-h-64 overflow-auto",
        className,
      )}
    >
      {children}
    </div>
  );
};

export interface SelectItemProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export const SelectItem = ({
  value,
  children,
  className,
}: SelectItemProps) => {
  const { value: selectedValue, onSelect, registerOption } = useSelectContext();
  const label = typeof children === "string" ? children : String(children);
  const isSelected = selectedValue === value;

  React.useEffect(() => {
    registerOption(value, label);
  }, [value, label, registerOption]);

  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      onClick={() => onSelect(value, label)}
      className={cn(
        "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-primary/10 focus-visible:bg-primary/10 focus-visible:text-primary",
        isSelected && "bg-primary/10 font-medium text-primary",
        className,
      )}
    >
      <span>{children}</span>
      {isSelected && <Check className="h-4 w-4 shrink-0" />}
    </button>
  );
};
