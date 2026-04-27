import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type BadgeTone = "blue" | "green" | "amber" | "gray";

const toneClasses: Record<BadgeTone, string> = {
  blue: "bg-primary-soft text-primary-strong",
  green: "bg-[#e9fbf2] text-[#008a53]",
  amber: "bg-[#fff5e2] text-[#a56d00]",
  gray: "bg-[#eef2f6] text-[#4d5a6a]",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

export function Badge({ className, tone = "blue", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[0.75rem] font-semibold",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}