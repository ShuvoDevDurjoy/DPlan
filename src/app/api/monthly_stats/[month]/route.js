import { supabase } from "@/db/supabase_connection";
import { jwtVerify } from "jose";

const getMonthlyDailyPlanStats = async (month, user_id) => {
  try {
    // Expecting YYYY-MM
    const [year, monthNum] = month.split("-");

    if (!year || !monthNum) {
      return {
        success: false,
        message: "Invalid month format. Use YYYY-MM",
      };
    }

    const monthNumber = parseInt(monthNum);

    if (monthNumber < 1 || monthNumber > 12) {
      return {
        success: false,
        message: "Month must be between 01 and 12",
      };
    }

    // First and last day of month
    const firstDay = `${year}-${monthNum}-01`;

    const lastDay = new Date(
      Date.UTC(parseInt(year), monthNumber, 0)
    )
      .toISOString()
      .split("T")[0];

    // Fetch plans from Supabase
    const { data, error } = await supabase
      .from("plans")
      .select("id, plan_date, status")
      .eq("user_id", user_id)
      .gte("plan_date", firstDay)
      .lte("plan_date", lastDay);

    if (error) {
      console.log(error);
      return { success: false };
    }

    // Group by day (JS aggregation)
    const statsMap = {};

    data.forEach((plan) => {
      const day = new Date(plan.plan_date).getDate();

      if (!statsMap[day]) {
        statsMap[day] = {
          day,
          completedCount: 0,
          unCompletedCount: 0,
        };
      }

      if (plan.status) {
        statsMap[day].completedCount += 1;
      } else {
        statsMap[day].unCompletedCount += 1;
      }
    });

    const result = Object.values(statsMap).sort(
      (a, b) => a.day - b.day
    );

    console.log('result', result)

    return {
      success: true,
      data: result,
    };
  } catch (e) {
    console.log("Error in getMonthlyDailyPlanStats:", e);
    return {
      success: false,
      message: "Error fetching monthly stats",
    };
  }
};


export async function GET(req, { params }) {
  try {
    const { month } = await params;
    const { searchParams } = new URL(req.url);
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

    if (!month || !user_id) {
      return Response.json(
        {
          success: false,
          message: "Month (YYYY-MM) and user_id required",
        },
        { status: 400 }
      );
    }

    const result = await getMonthlyDailyPlanStats(month, user_id);

    return Response.json({
      success: true,
      monthly_plan_stats: result.success ? result.data : [],
    });
  } catch (e) {
    console.log("Error:", e);
    return Response.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}