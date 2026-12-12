import * as React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const Button = ({
  variant = "default",
  size = "default",
  asChild = false,
  children,
  className,
  disabled,
  type = "button",
  ...props
}: ButtonProps) => {
  const baseClasses =
    "inline-flex items-center justify-center rounded-full font-normal tracking-[-0.022em] transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] focus-visible:ring-offset-2";

  const variantClasses = {
    default: "bg-primary text-primary-foreground hover:bg-primary-hover",
    outline:
      "border border-accent text-accent bg-transparent hover:bg-accent hover:text-white",
    ghost: "text-accent bg-transparent hover:underline",
    secondary:
      "bg-secondary text-secondary-foreground hover:bg-black/10",
  };

  const sizeClasses = {
    default: "h-10 px-5 py-2 text-sm",
    sm: "h-8 px-4 py-1.5 text-xs",
    lg: "h-11 px-[22px] py-3 text-[17px] leading-[1.17648]",
    icon: "h-9 w-9",
  };

  const disabledClass = disabled
    ? "opacity-40 pointer-events-none cursor-not-allowed"
    : undefined;

  const combinedClasses = cn(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    disabledClass,
    className,
  );

  if (asChild && React.isValidElement<{ className?: string }>(children)) {
    return React.cloneElement(children, {
      className: cn(combinedClasses, children.props.className),
    });
  }

  return (
    <button
      type={type}
      className={combinedClasses}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
