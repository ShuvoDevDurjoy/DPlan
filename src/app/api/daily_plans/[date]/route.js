
import { supabase } from "@/db/supabase_connection";
import { isValid } from "@/validations/check";
import { jwtVerify } from "jose";

export async function GET(req, { params }) {
  try {

    const { date } = await params; // "YYYY-MM-DD"
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return Response.json(
        { success: false, message: "Invalid date format. Use YYYY-MM-DD" },
        { status: 400 },
      );
    }

    // ✅ Create UTC date
    const [year, month, day] = date.split("-").map(Number);
    const planDate = new Date(Date.UTC(year, month - 1, day));

    // 2️⃣ Verify token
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

    console.log("plan date param:", date);
    console.log("user id:", user_id);
    console.log("normalized plan date:", planDate.toISOString());

    // 3️⃣ Find daily plan and populate tasks
    // const dailyPlan = await DailyPlan.findOne({
    //   user_id,
    //   date: planDate,
    // }).populate({
    //   path: "tasks",
    //   options: { sort: { start_time: 1 } },
    // });

    const { data: dailyPlan, error } = await supabase.from("plans").select("id, user_id, title, description, plan_date, start_time, end_time, status, milestone_id").eq("user_id", user_id).eq('plan_date', date).is("milestone_id", null);

    console.log(dailyPlan)
    if (!dailyPlan) {
      return Response.json(
        {
          success: true,
          date,
          count: 0,
          tasks: [],
        },
        { status: 200 },
      );
    }

    return Response.json({
      success: true,
      date,
      count: dailyPlan.length,
      tasks: dailyPlan,
    });
  } catch (e) {
    console.error("GET /daily_plans/:date error:", e);
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}



export async function POST(req, { params }) {
  try {
    //  Verify token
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


    // Get date from route param
    const { date } = await params;

    // 4️⃣ Parse body
    const body = await req.json();
    const { title, description = "", start_time = "", end_time = "" } = body;

    // 5️⃣ Validate title
    if (!isValid(title)) {
      return Response.json(
        { success: false, message: "Task title is required" },
        { status: 400 },
      );
    }

    // 6️⃣ Convert "HH:mm" → Date on same day
    const makeTime = (dateObj, timeStr) => {
      if (!timeStr) return null;
      const [hours, minutes] = timeStr.split(":").map(Number);
      if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
      ) {
        return null;
      }
      const d = new Date(dateObj);
      d.setHours(hours, minutes, 0, 0);
      return d;
    };
    const inserting_elem = {
      user_id: user_id, 
      title: title, 
      description: description, 
      plan_date: date, 
      start_time: start_time, 
      end_time: end_time
    }

    console.log(inserting_elem)

    const {data: newTask, error} = await supabase.from('plans').insert({
      user_id: user_id,
      title: title, 
      description: description, 
      plan_date: date, 
      start_time: start_time || null, 
      end_time: end_time || null
    }).select().single();

    if(error){
      console.log(error)
      return Response.json({
        success: false, 
        message: "failed to add plan into database"
      }, {status: 400})
    }

    return Response.json(
      {
        success: true,
        message: "Task added to daily plan",
        task: newTask,
      },
      { status: 201 },
    );
  } catch (e) {
    console.error("POST /daily_plans/:date error:", e);
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
