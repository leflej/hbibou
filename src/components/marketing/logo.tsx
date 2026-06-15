import Link from "next/link";
import { Target } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 font-semibold text-slate-900", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
        <Target className="h-4.5 w-4.5" />
      </span>
      <span className="text-lg">
        Rank<span className="text-indigo-600">Five</span>
      </span>
    </Link>
  );
}
