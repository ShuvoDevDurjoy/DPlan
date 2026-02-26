import { NextResponse } from "next/server";
import { hashPassword } from "@/utils/hash";
import { generateVerificationToken } from "@/utils/generateToken";
import { sendEmail } from "@/utils/email";
import { supabase } from "@/db/supabase_connection";
import { isValid } from "@/validations/check";

export async function POST(req) {
  try {
    const { name, email, password } = await req.json();

    if (!(isValid(name) && isValid(email) && isValid(password))) {
      return Response.json({
        success: false,
        message: "Please Fill up all the fields"
      }, 400);
     }

    const { data: existingUser, error: selectError } = await supabase
      .from("users")
      .select("name, email, password", "is_verified")
      .eq("email", email)
      .limit(1)
      .single();

    if (selectError && selectError.code !== "PGRST116") {
      console.error(selectError);
      return NextResponse.json({ error: selectError.message }, { status: 500 });
    }

    if (existingUser && existingUser.is_verified) {
      return NextResponse.json(
        { message: "Email already exists" },
        { status: 400 },
      );
    }

    // Hash password and generate token
    const hashedPassword = await hashPassword(password);
    const verificationToken = generateVerificationToken();

    // Insert new user
    const { data, error: insertError } = await supabase.from("users").insert({
      name,
      email,
      password: hashedPassword,
      is_verified: false,
      mail_verification_token: verificationToken,
      verification_expiry_date: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    if (insertError) {
      console.error(insertError);
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Send verification email
    const verificationLink = `${process.env.CLIENT_URL}/api/auth/verify-email?token=${verificationToken}`;

    await sendEmail({
      to: email,
      subject: "Verify your email",
      html: `<p>Click to verify your email:</p><a href="${verificationLink}">${verificationLink}</a>`,
    });

    return NextResponse.json(
      { message: "Signup successful. Please verify email." },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
