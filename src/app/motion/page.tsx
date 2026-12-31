import { redirect } from "next/navigation";

export default function MotionRedirectPage() {
  redirect("/media?filter=video");
}
