import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white shadow-[0_8px_18px_rgba(49,130,246,0.34)] hover:bg-primary-strong active:translate-y-[1px]",
  secondary:
    "bg-primary-soft text-primary-strong hover:bg-[#dfeeff] active:translate-y-[1px]",
  ghost: "bg-transparent text-foreground hover:bg-[#eef2f7] active:translate-y-[1px]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[0.9rem]",
  md: "h-11 px-4.5 text-[0.95rem]",
  lg: "h-13 px-6 text-[1rem]",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-[14px] font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-45",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  );
}