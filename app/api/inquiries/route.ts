import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendInquiryNotification } from "@/lib/inquiry-email";
import { clientIp, evaluateInquiry, isRateLimited } from "@/lib/inquiry-guard";

export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { message: "Too many submissions. Please email sales@szxinshengtech.com." },
        { status: 429 }
      );
    }

    const f = await req.formData();
    const data = {
      full_name: String(f.get("full_name") || ""),
      company_name: String(f.get("company_name") || ""),
      email: String(f.get("email") || ""),
      phone: String(f.get("phone") || ""),
      inquiry_type: String(f.get("inquiry_type") || ""),
      annual_volume: String(f.get("annual_volume") || ""),
      country: String(f.get("country") || ""),
      product: String(f.get("product") || ""),
      quantity: String(f.get("quantity") || ""),
      application: String(f.get("application") || ""),
      message: String(f.get("message") || ""),
      website: String(f.get("website") || ""),
      form_started_at: String(f.get("form_started_at") || ""),
    };

    const spamReason = evaluateInquiry(data);
    if (spamReason) {
      console.info("Inquiry blocked as spam:", spamReason, ip);
      return NextResponse.json(
        { message: "Your submission could not be accepted. Please email sales@szxinshengtech.com with detailed project requirements." },
        { status: 400 }
      );
    }

    const payload = {
      full_name: data.full_name,
      company_name: data.company_name,
      email: data.email,
      phone: data.phone,
      inquiry_type: data.inquiry_type,
      annual_volume: data.annual_volume,
      country: data.country,
      product: data.product,
      quantity: data.quantity,
      application: data.application,
      message: data.message,
      status: "new",
    };

    const s = createClient();
    if (!s) return NextResponse.json({ message: "Connect Supabase to save inquiries." }, { status: 500 });
    const { error } = await s.from("inquiries").insert(payload);
    if (error) throw error;

    try {
      await sendInquiryNotification(payload);
    } catch (emailError) {
      console.error("Inquiry saved but notification failed", emailError);
    }
    return NextResponse.json({ message: "Thank you. Your inquiry has been received." });
  } catch (error) {
    console.error("Inquiry submission failed", error);
    return NextResponse.json({ message: "Unable to send. Please email sales@szxinshengtech.com." }, { status: 500 });
  }
}
