import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const variantClasses = {
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
  warning: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
  error: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
  info: "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200",
  neutral: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200",
} as const;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: keyof typeof variantClasses;
}

export function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
