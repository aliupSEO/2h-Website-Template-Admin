import { NextResponse } from "next/server";
import crypto from "crypto";
import { addLeadSubmission } from "@/lib/cms-store";
import type { LeadSubmission } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<LeadSubmission>;
    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const message = (body.message ?? "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const lead: LeadSubmission = {
      id: `lead-${crypto.randomBytes(6).toString("hex")}`,
      name,
      email,
      phone: (body.phone ?? "").trim() || undefined,
      subject: (body.subject ?? "").trim() || undefined,
      message,
      source: (body.source ?? "contact-form").trim(),
      status: "new",
      createdAt: new Date().toISOString(),
    };

    await addLeadSubmission(lead);
    return NextResponse.json({ ok: true, id: lead.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit message." },
      { status: 400 }
    );
  }
}
