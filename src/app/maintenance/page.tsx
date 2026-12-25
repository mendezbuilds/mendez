import type { Metadata } from "next";
import SentinelTakeover from "@/components/SentinelTakeover";

export const metadata: Metadata = {
  title: "Scheduled Maintenance",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <SentinelTakeover
      code="STATUS 503 // SEC · M LOCKDOWN"
      title="Scheduled Maintenance."
      message="“Hold position. Systems inside the Office of Mendez are being upgraded. Clearance will resume shortly.”"
    />
  );
}
