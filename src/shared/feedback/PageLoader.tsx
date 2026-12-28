import { Spinner } from "./Spinner";

type PageLoaderProps = {
  label?: string;
  className?: string;
  fullScreen?: boolean;
};

export function PageLoader({
  label = "Loading",
  className = "",
  fullScreen = false,
}: PageLoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${
        fullScreen ? "min-h-[100svh]" : "min-h-[40vh] py-20"
      } ${className}`}
      role="status"
      aria-live="polite"
    >
      <Spinner size="lg" label={label} />
      <p className="text-xs tracking-[0.2em] text-muted uppercase">{label}</p>
    </div>
  );
}
