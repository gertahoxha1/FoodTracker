import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { LuFileSpreadsheet } from "react-icons/lu";
import TaskStatusTabs from "../../components/TaskStatusTabs";
import TaskCard from "../../components/cards/TaskCard";
import toast from "react-hot-toast";
import { useLocation } from "react-router-dom";

const MyTasks = () => {
  const [allTasks, setAllTasks] = useState([]);
  const [tabs, setTabs] = useState([]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [updatingChecklistTaskId, setUpdatingChecklistTaskId] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const getAllTasks = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.TASKS.GET_ALL_TASKS, {
        params: {
          status: filterStatus === "All" ? "" : filterStatus,
        },
      });

      setAllTasks(response.data?.tasks?.length > 0 ? response.data.tasks : []);
      //map statusSummary data with fixed labels and order
      const statusSummary = response.data?.statusSummary || {};
      const statusArray = [
        { label: "All", count: statusSummary.all || 0 },
        { label: "Pending", count: statusSummary.pendingTasks || 0 },
        { label: "In Progress", count: statusSummary.inProgressTasks || 0 },
        { label: "Completed", count: statusSummary.completedTasks || 0 },
      ];

      setTabs(statusArray);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const handleClick = (taskId) => {
    navigate(`/user/task-details/${taskId}`);
  };

  const handleToggleTodo = async (taskId, itemIndex) => {
    if (updatingChecklistTaskId) return;
    const currentTask = allTasks.find((task) => task._id === taskId);
    if (!currentTask?.todoCheckList?.[itemIndex]) return;

    const previousTasks = allTasks;
    const todoCheckList = currentTask.todoCheckList.map((item, index) =>
      index === itemIndex ? { ...item, completed: !item.completed } : item,
    );
    const completedToDoCount = todoCheckList.filter((item) => item.completed).length;
    const progress = todoCheckList.length
      ? Math.round((completedToDoCount / todoCheckList.length) * 100)
      : 0;
    const status = progress === 100
      ? "Completed"
      : progress > 0
        ? "In Progress"
        : "Pending";

    setUpdatingChecklistTaskId(taskId);
    setAllTasks((tasks) => tasks.map((task) => task._id === taskId
      ? { ...task, todoCheckList, completedToDoCount, progress, status }
      : task));

    try {
      const response = await axiosInstance.put(
        API_PATHS.TASKS.UPDATE_TODO_CHECKLIST(taskId),
        { todoCheckList },
      );
      const savedTask = response.data?.task;
      if (savedTask) {
        setAllTasks((tasks) => tasks.map((task) => task._id === taskId
          ? { ...task, ...savedTask, completedToDoCount: savedTask.todoCheckList?.filter((item) => item.completed).length || 0 }
          : task));
      }
      await getAllTasks();
    } catch (error) {
      setAllTasks(previousTasks);
      toast.error(error.response?.data?.message || "Could not update task checklist");
    } finally {
      setUpdatingChecklistTaskId(null);
    }
  };

  useEffect(() => {
    getAllTasks();
  }, [filterStatus, location.key]);

  return (
    <DashboardLayout activeMenu="My Tasks">
      <div className="my-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between">
          <h2 className="text-xl md:text-xl font-medium">My Tasks</h2>

          {tabs?.[0]?.count > 0 && (
            <TaskStatusTabs
              tabs={tabs}
              activeTab={filterStatus}
              setActiveTab={setFilterStatus}
            />
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {allTasks?.map((item, index) => (
            <TaskCard
              key={item._id}
              title={item.title}
              description={item.description}
              priority={item.priority}
              status={item.status}
              progress={item.progress}
              createdAt={item.createdAt}
              dueDate={item.dueDate}
              assignedTo={item.assignedTo?.map((item) => item.profileImageUrl)}
              attachmentCount={item.attachments?.length || 0}
              completedToDoCount={item.completedToDoCount || 0}
              todoCheckList={item.todoCheckList || []}
              onToggleTodo={(itemIndex) => handleToggleTodo(item._id, itemIndex)}
              checklistDisabled={updatingChecklistTaskId === item._id}
              onClick={() => {
                handleClick(item._id);
              }}
            />
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MyTasks;
