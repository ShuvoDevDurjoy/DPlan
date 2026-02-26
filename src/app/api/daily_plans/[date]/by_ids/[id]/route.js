import mongoose from "mongoose";
import { jwtVerify } from "jose";
import { supabase } from "@/db/supabase_connection";

export async function PATCH(req, { params }) {
  try {

    const { date, id } = await params;

    const token = req.cookies.get("token")?.value;
    if (!token) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    const user_id = payload.id;

    // 3️⃣ Validate date param
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return Response.json(
        { success: false, message: "Invalid date format. Use YYYY-MM-DD" },
        { status: 400 },
      );
    }

    const body = await req.json();
    const { title, description = "", start_time, end_time, status } = body;

    // 5️⃣ Validate title
    if (!title || typeof title !== "string") {
      return Response.json(
        { success: false, message: "Title is required and must be a string" },
        { status: 400 },
      );
    }

    // 6️⃣ Validate time strings if provided
    if (start_time && typeof start_time !== "string") {
      return Response.json(
        {
          success: false,
          message: "start_time must be a string in HH:MM format",
        },
        { status: 400 },
      );
    }

    if (end_time && typeof end_time !== "string") {
      return Response.json(
        {
          success: false,
          message: "end_time must be a string in HH:MM format",
        },
        { status: 400 },
      );
    }

    let startTime = null;
    let endTime = null;

    const updateData = {
      title,
      description,
      status
    };

    if (start_time !== undefined) updateData.start_time = start_time;
    if (end_time !== undefined) updateData.end_time = end_time;

    // console.log(updateData)

    // // 🔟 Update task
    // const updatedTask = await Task.findByIdAndUpdate(id, updateData, {
    //   new: true,
    //   runValidators: true,
    // });

    console.log(updateData)

    const { data: updatedTask, error } = await supabase.from('plans').update({
      ...updateData
    }).eq("id", id).select().single();

    if (!updatedTask) {
      return Response.json(
        { success: false, message: "Task not found" },
        { status: 404 },
      );
    }

    return Response.json(
      {
        success: true,
        message: "Task updated successfully",
        task: updatedTask,
      },
      { status: 200 },
    );
  } catch (e) {
    console.error("Error in PATCH /api/daily_plans/:date/tasks/:id:", e);
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}


export async function DELETE(req, { params }) {
  try {


    const { id } = await params;

    const { data: deleted_plan, error } = await supabase
      .from('plans')
      .delete()
      .eq("id", id)
      .select()
      .single();
      console.log("deleting")


    if (error) {
      return Response.json({
        success: false,
        message: "Failed to delete this plan"
      }, { status: 400 });
    }

    console.log("deleted plan is: ", deleted_plan)

    if (!deleted_plan) {
      return Response.json({
        success: false,
        message: "Plan not found"
      }, { status: 404 });
    }

    return Response.json({
      success: true,
      message: "Plan deleted successfully",
      data: deleted_plan
    }, { status: 200 });

  } catch (e) {
    console.error("Error in DELETE /api/daily_plans/by_ids/[id]:", e);
    return Response.json({
      success: false,
      message: "Internal server error"
    }, { status: 500 });
  }
}