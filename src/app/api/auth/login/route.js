import { supabase } from "@/db/supabase_connection";
import { generateJWT } from "@/utils/generateToken";
import { comparePassword } from "@/utils/hash";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    const {data: user, error} = await supabase
      .from("users")
      .select("id, name, password, is_verified")
      .eq("email", email)
      .limit(1)
      .single();
    
    if (!user)
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 400 },
      );

    if (!user.is_verified)
      return NextResponse.json(
        { message: "Please verify your email or sign Up" },
        { status: 403 },
      );

    const doesMatch = await comparePassword(password, user.password);
    if (!doesMatch)
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 400 },
      );

    const token = generateJWT(user.id);

    const response = NextResponse.json({
      message: "Login successful",
      issuedAt: Date.now(),
    });

    // ✅ SET COOKIE HERE
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
    });

    return response;
  } catch (error) {
    console.log(error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
