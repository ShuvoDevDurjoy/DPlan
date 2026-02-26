import { supabase } from "@/db/supabase_connection";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { message: "Token is required" },
        { status: 400 },
      );
    }

    // 1️⃣ Find the user with this token
    const { data, error } = await supabase
      .from("users")
      .select("id, mail_verification_token, verification_expiry_date, is_verified")
      .eq("mail_verification_token", token)
      .limit(1)
      .single();

    if (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Invalid or expired token" },
        { status: 400 },
      );
    }

    const user = data;

    // 2️⃣ Check if token is expired or already verified
    if (
      !user ||
      user.is_verified ||
      new Date(user.verification_expiry_date) < new Date()
    ) {
      return NextResponse.json(
        { message: "Invalid or expired token" },
        { status: 400 },
      );
    }

    // 3️⃣ Update the user: mark verified and clear token
    const { data: updatedUser, error: updateError } = await supabase
      .from("users")
      .update({
        is_verified: true,
        mail_verification_token: null,
        verification_expiry_date: null,
      })
      .eq("id", user.id)
      .select()
      .single();

    if (updateError) {
      console.error(updateError);
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Email verified successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
