import { redirect } from "next/navigation";

export default function LegacyAdminDashboardRedirect() {
  redirect("/studio/dashboard");
}
