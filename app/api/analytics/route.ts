import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { AnalyticsSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = AnalyticsSchema.parse(body);

    const supabase = createServerClient();
    
    // Insert into Supabase
    const { error: dbError } = await supabase
      .from("analytics_events")
      .insert([
        {
          event_type: validatedData.event_type,
          page: validatedData.page,
          metadata: validatedData.metadata,
          session_id: validatedData.session_id,
        },
      ]);

    if (dbError) throw dbError;

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
