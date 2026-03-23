import type { CSSProperties } from "react";

/**
 * Base skeleton primitive. Wrap any shape/size with animate-pulse for loading states.
 */
export function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`animate-pulse rounded bg-muted ${className}`.trim()}
      style={style}
    />
  );
}
