import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "mendez-platform",
    supabaseConfigured: isSupabaseConfigured,
    timestamp: new Date().toISOString(),
  });
}
