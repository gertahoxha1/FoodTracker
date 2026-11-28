import React from "react";
import moment from "moment";

const TaskListTable = ({ tableData, onTaskClick }) => {
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-50 text-green-700 border border-green-100 ";
      case "Pending":
        return "bg-gray-50 text-gray-700 border border-gray-200";
      case "In Progress":
        return "bg-amber-50 text-amber-700 border border-amber-100";
      default:
        return "bg-gray-100 text-gray-500 border border-gray-200";
    }
  };

  const getPriorityBadgeColor = (priority) => {
    switch (priority) {
      case "High":
        return "bg-rose-50 text-rose-700 border border-rose-100";
      case "Medium":
        return "bg-amber-50 text-amber-700 border border-amber-100";
      case "Low":
        return "bg-green-50 text-green-700 border border-green-100";
      default:
        return "bg-gray-100 text-gray-500 border border-gray-200";
    }
  };
  return (
    <div className="overflow-x-auto p-0 rounded-lg mt-3">
      <table className="min-w-full">
        <thead>
          <tr className="text-left">
            <th className="py-3 px-4 text-gray-800 font-medium text-[13px]">Name</th>
            <th className="py-3 px-4 text-gray-800 font-medium text-[13px]">Status</th>
            <th className="py-3 px-4 text-gray-800 font-medium text-[13px]">Priority</th>
            <th className="py-3 px-4 text-gray-800 font-medium text-[13px] hidden md:table-cell">Created On</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((task) => (
            <tr key={task._id} className="border-t border-gray-200">
              <td className="my-3 mx-4 text-gray-700 text-[13px] line-clamp-1 overflow-hidden">
                {onTaskClick ? (
                  <button
                    type="button"
                    className="text-left hover:text-primary"
                    onClick={() => onTaskClick(task)}
                  >
                    {task.title}
                  </button>
                ) : (
                  task.title
                )}
              </td>
              <td className="py-4 px-4">
                <span
                  className={`px-2 py-1 text-xs rounded inline-block ${getStatusBadgeColor(task.status)}`}
                >
                  {task.status}
                </span>
              </td>
              <td className="py-4 px-4">
                <span
                  className={`px-2 py-1 text-xs rounded inline-block ${getPriorityBadgeColor(task.priority)}`}
                >
                  {task.priority}
                </span>
              </td>
              <td className="py-4 px-4 text-gray-700 text-[13px] text-nowrap hidden md:table-cell">
                {task.createdAt
                  ? moment(task.createdAt).format("Do MMM YYYY")
                  : "N/A"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TaskListTable;
