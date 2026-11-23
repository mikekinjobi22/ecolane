import { NextResponse } from "next/server";
import { Resend } from "resend";

const TO_EMAIL = "admin@ecolaneng.com";

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Email service is not configured." },
      { status: 500 }
    );
  }

  const body = await request.json();
  const { name, email, organization, reason, message } = body as {
    name?: string;
    email?: string;
    organization?: string;
    reason?: string;
    message?: string;
  };

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Name, email and message are required." },
      { status: 400 }
    );
  }

  const resend = new Resend(apiKey);

  const { error } = await resend.emails.send({
    from: process.env.CONTACT_FROM_EMAIL || "Ecolane Website <onboarding@resend.dev>",
    to: TO_EMAIL,
    replyTo: email,
    subject: `New contact form message: ${reason || "General inquiry"}`,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      organization ? `Organization: ${organization}` : null,
      reason ? `Reason: ${reason}` : null,
      "",
      message,
    ]
      .filter(Boolean)
      .join("\n"),
  });

  if (error) {
    return NextResponse.json({ error: "Failed to send message." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
