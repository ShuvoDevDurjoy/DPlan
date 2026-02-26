import React from "react";
import { MdCheck, MdDelete, MdEdit } from "react-icons/md";

const IndividualPlanIndex = ({
  plane,
  plan_date,
  list_key,
  setUpdatePlanId,
  setUpdatePlaneVisible,
  onStatusChange,
  onDelete,
  filter,
  timeFilter,
}) => {
  if (!plane) return null;

  // ✅ Check if plan is today
  const isToday =
    new Date().toDateString() === new Date(plan_date).toDateString();

  // ✅ Filter by completion status
  let shouldShow = true;

  if (filter !== "all") {
    shouldShow =
      filter === (plane.status ? "status" : "not-status");
  }

  // ✅ Filter by time status (upcoming / expired etc.)
  if (shouldShow && timeFilter !== "all") {
    shouldShow = timeFilter === plane.plan_time_status;
  }

  if (!shouldShow) return null;

  const editable = true;

  return (
    <div
      key={list_key}
      className="flex my-2 p-2 gap-2 group rounded-lg relative shadow-lg origin-center transition-all duration-200 hover:-translate-y-0.5"
    >
      {/* Edit & Delete Buttons */}
      <div className="absolute right-0 bottom-0 p-3">
        {editable && (
          <div className="flex gap-2 flex-row-reverse">
            {/* Edit */}
            <div
              className="p-2 bg-gray-300 rounded-full aspect-square cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-200"
              onClick={() => {
                setUpdatePlanId(plane.id);
                setUpdatePlaneVisible(true);
              }}
            >
              <MdEdit />
            </div>

            {/* Delete */}
            <div
              onClick={() => onDelete(plan_date, plane.id)}
              className="p-2 bg-gray-300 rounded-full aspect-square cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-200"
            >
              <MdDelete />
            </div>
          </div>
        )}
      </div>

      {/* Status Dot */}
      <span
        className={`block absolute w-2 h-2 rounded-full top-2 right-5 ${
          plane.status
            ? "bg-green-500"
            : plane.plan_time_status === "upcoming"
            ? "bg-yellow-300"
            : "bg-red-500"
        }`}
      ></span>

      {/* Checkbox */}
      {
        isToday && <div className="p-1.5">
        <div
          className="bg-gray-100 flex items-center justify-center cursor-pointer border-2 border-gray-300 w-6 h-6 rounded-full"
          onClick={() =>
            onStatusChange(plane.id, plan_date, plane.status)
          }
        >
          {plane.status && <MdCheck />}
        </div>
      </div>
      }

      {/* Plan Content */}
      <div className="flex flex-col gap-1 p-1">
        <div>
          <h3
            className={`font-semibold text-md ${
              plane.status
                ? "line-through text-gray-500"
                : "text-black"
            }`}
          >
            {plane.title}
          </h3>

          <p
            className={`text-gray-400 text-sm ${
              plane.status ? "line-through" : ""
            }`}
          >
            {plane.description}
          </p>
        </div>

        <div>
          <p className="text-gray-500 px-3 inline-block text-sm font-bold relative after:block after:absolute after:w-px after:bg-gray-400 after:h-full after:right-0 after:top-0">
            {plane.start_time} - {plane.end_time}
          </p>
        </div>
      </div>
    </div>
  );
};

export default IndividualPlanIndex;