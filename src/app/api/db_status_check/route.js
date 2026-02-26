

import { supabase } from "@/db/supabase_connection";

export async function GET() {
  try {
    const data = await supabase.from("plans").insert([
      {
        user_id: 1,
        title: "Study DB indexing",
        plan_date: "2026-02-25",
      },
    ]);
    return Response.json(
      {
        success: true,
        data: data,
      },
      { status: 200 },
    );
  } catch (e) {
    return Response.json({
      success: false,
      message: "Failed to load model"
    }, { status: 400 });
  }
}