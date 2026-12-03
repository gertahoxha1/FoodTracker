import React from "react";
import Progress from "../Progress";
import AvatarGroup from "../AvatarGroup";
import { LuPaperclip } from "react-icons/lu";
import moment from "moment";

const TaskCard = ({
  title,
  description,
  priority,
  status,
  progress,
  createdAt,
  dueDate,
  assignedTo,
  attachmentCount,
  completedToDoCount,
  todoCheckList,
  onToggleTodo,
  checklistDisabled = false,
  onClick,
}) => {
  const getStatusTagColor = () => {
    switch (status) {
      case "In Progress":
        return "text-amber-700 bg-amber-50 border border-amber-100";
      case "Completed":
        return "text-green-700 bg-green-50 border border-green-100";
      default:
        return "text-gray-600 bg-gray-50 border border-gray-100";
    }
  };

  const getPriorityTagColor = () => {
    switch (priority) {
      case "Low":
        return "text-emerald-500 bg-emerald-50 border border-emerald-500/10";
      case "Medium":
        return "text-amber-500 bg-amber-50 border border-amber-500/10";
      default:
        return "text-rose-500 bg-rose-50 border border-rose-500/10";
    }
  };

  const totalTodoCount = todoCheckList?.length ?? 0;
  const checklistProgress =
    totalTodoCount > 0
      ? (completedToDoCount / totalTodoCount) * 100
      : progress ?? 0;

  return (
    <div className="bg-white rounded-2xl py-5 shadow-sm border border-gray-100 cursor-pointer transition hover:-translate-y-0.5 hover:shadow-md" onClick={onClick}>
      <div className="flex items-end gap-3 px-4">
        <div
          className={`text-[11px] font-medium ${getStatusTagColor()} px-4 py-0.5 rounded`}
        >
          {status}
        </div>
        <div
          className={`text-[11px] font-medium ${getPriorityTagColor()} px-4 py-0.5 rounded`}
        >
          {priority} Priority
        </div>
      </div>
      <div className={`px-4 border-l-[3px] ${
        status === "In Progress"
        ? "border-amber-500"
        : status === "Completed"
        ? "border-indigo-500"
        : "border-green-500"
      }`}>
        <p className="text-sm font-medium text-gray-800 mt-4 line-clamp-2">
            {title}
        </p>
        <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-[18px]">
            {description}
        </p>
        <p className="text-[13px] text-gray-700/80 font-medium mt-2 mb-2 leading-[18px]">
            Task Done:{" "}
            <span className="font-semibold text-gray-700">
                {completedToDoCount} / {todoCheckList?.length ?? 0}
            </span>
        </p>
        <Progress progress={checklistProgress} status={status}/>
      </div>

      {onToggleTodo && <div
        className="mx-4 mt-4 border-t border-gray-100 pt-3"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="mb-2 text-xs font-medium text-gray-500">Todo checklist</p>
        {totalTodoCount > 0 ? (
          <ul className="space-y-1.5">
            {todoCheckList.map((item, index) => (
              <li key={item._id || `${item.text}-${index}`}>
                <label className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={Boolean(item.completed)}
                    disabled={checklistDisabled}
                    aria-label={`${item.completed ? "Uncheck" : "Complete"} ${item.text}`}
                    onChange={() => onToggleTodo?.(index)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-green-600 disabled:cursor-wait"
                  />
                  <span className={item.completed ? "text-gray-400 line-through" : "text-gray-700"}>
                    {item.text}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-2 py-1 text-xs text-gray-400">No checklist items for this task.</p>
        )}
      </div>}

      <div className="px-4">
        <div className="flex items-center justify-between my-1">
            <div>
                <label className="text-xs text-gray-500">Start Date</label>
                <p className="text-[13px] font-medium text-gray-900">
                    {moment(createdAt).format("Do MMM YYYY")}
                </p>
            </div>
            <div>
                <label className="text-xs text-gray-500">Due Date</label>
                <p className="text-[13px] font-medium text-gray-900">
                    {moment(dueDate).format("Do MMM YYYY")}
                </p>
            </div>
        </div>
        <div className="flex items-center justify-between mt-3">
             <AvatarGroup avatars={assignedTo || []} />
             {attachmentCount > 0 && (
                <div className="flex items-center gap-2 bg-green-50 px-2.5 py-1.5 rounded-lg">
                    <LuPaperclip className="text-primary"/>{" "}
                    <span className="text-xs text-gray-900">{attachmentCount}</span>
                </div>
             )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
