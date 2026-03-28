import { NextResponse } from "next/server";
import { createServerClient, createAuthRouteClient } from "@/lib/supabase/server";
import { InquirySchema } from "@/lib/validations";
import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = InquirySchema.parse(body);

    const supabase = createServerClient();
    
    // Insert into Supabase
    const { error: dbError } = await supabase
      .from("inquiries")
      .insert([
        {
          name: validatedData.name,
          email: validatedData.email,
          message: validatedData.message,
        },
      ]);

    if (dbError) throw dbError;

    // Send email notification if Resend is configured
    if (resendApiKey) {
      const resend = new Resend(resendApiKey);
      await resend.emails.send({
        from: "Acme <onboarding@resend.dev>", // replace with your verified domain
        to: process.env.ADMIN_EMAIL || validatedData.email, // fallback to sender for testing
        subject: `New Inquiry from ${validatedData.name}`,
        text: `Name: ${validatedData.name}\nEmail: ${validatedData.email}\n\nMessage:\n${validatedData.message}`,
      });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = await createAuthRouteClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ inquiries: data }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
