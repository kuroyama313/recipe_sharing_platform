/**
 * Base skeleton primitive. Wrap any shape/size with animate-pulse for loading states.
 */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded bg-muted ${className}`.trim()} />
  );
}
