// app/api/projects/[id]/route.ts
import { NextResponse } from "next/server";
import { createServerClient, createAuthRouteClient } from "@/lib/supabase/server";
import { ProjectSchema } from "@/lib/validations";

function getIdFromRequest(request: Request) {
  const url = new URL(request.url);
  const segments = url.pathname.split("/");
  return segments[segments.length - 1]; // extracts [id]
}

export async function GET(request: Request) {
  const id = getIdFromRequest(request);

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;

    return NextResponse.json({ project: data }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const id = getIdFromRequest(request);

  try {
    const supabase = await createAuthRouteClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = ProjectSchema.parse(body);

    const { data, error } = await supabase
      .from("projects")
      .update(validatedData)
      .eq("id", id)
      .select();

    if (error) throw error;

    return NextResponse.json({ project: data[0] }, { status: 200 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const id = getIdFromRequest(request);

  try {
    const supabase = await createAuthRouteClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);

    if (error) throw error;

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
