import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Spinner } from "./Spinner";

type Variant = "primary" | "ghost" | "danger";

type LoadingButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  loadingLabel?: string;
  children: ReactNode;
  fullWidth?: boolean;
  variant?: Variant;
};

const variants: Record<Variant, string> = {
  primary: "brass-gradient text-brand-ink hover:brightness-105",
  ghost: "border border-line bg-paper text-ink hover:border-brass/40",
  danger: "bg-red-800 text-white hover:brightness-110",
};

export function LoadingButton({
  loading = false,
  loadingLabel,
  children,
  fullWidth = false,
  variant = "primary",
  className = "",
  disabled,
  type = "button",
  ...rest
}: LoadingButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`inline-flex items-center justify-center gap-2 rounded-[2px] px-6 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        variants[variant]
      } ${fullWidth ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {loading ? (
        <>
          <Spinner
            size="sm"
            className={
              variant === "primary"
                ? "border-brand-ink/25 border-t-brand-ink"
                : "border-white/25 border-t-white"
            }
          />
          <span>{loadingLabel || children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
