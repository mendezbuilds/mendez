"use client";

import SentinelTakeover from "@/components/SentinelTakeover";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <SentinelTakeover
      code="SYSTEM FAULT // SEC · M DISPATCH"
      title="Access Interrupted."
      message="“Something unexpected occurred in this wing. I’ve secured the perimeter — retry this sector or return to the Main Hall.”"
      onRetry={reset}
    />
  );
}
