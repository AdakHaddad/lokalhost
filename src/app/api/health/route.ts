import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      mode: isSupabaseConfigured() ? "supabase" : "offline",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
