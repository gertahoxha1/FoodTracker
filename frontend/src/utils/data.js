import {
  LuLayoutDashboard,
  LuUsers,
  LuClipboardCheck,
  LuSquarePlus,
  LuLogOut,
  LuRefrigerator,
  LuBookOpen,
  LuCalendarDays,
  LuShoppingCart,
  LuTrash2,
  LuShield,
  LuChartPie,
  LuHistory,
  LuSettings,
  LuUserRound,
} from "react-icons/lu";

export const SIDE_MENU_SUPERADMIN_DATA = [
  { id: "01", label: "Dashboard", icon: LuLayoutDashboard, path: "/superadmin/dashboard" },
  { id: "02", label: "Manage Admins", icon: LuShield, path: "/superadmin/admins" },
  { id: "03", label: "Manage Members", icon: LuUserRound, path: "/superadmin/members" },
  { id: "04", label: "System Reports", icon: LuChartPie, path: "/superadmin/reports" },
  { id: "05", label: "Activity Logs", icon: LuHistory, path: "/superadmin/activity-logs" },
  { id: "06", label: "System Settings", icon: LuSettings, path: "/superadmin/settings" },
  { id: "07", label: "Logout", icon: LuLogOut, path: "logout" },
];

// Admin sidebar menu
export const SIDE_MENU_DATA = [
  {
    id: "01",
    label: "Dashboard",
    icon: LuLayoutDashboard,
    path: "/admin/dashboard",
  },
  {
    id: "02",
    label: "Manage Tasks",
    icon: LuClipboardCheck,
    path: "/admin/tasks",
  },
  {
    id: "03",
    label: "Create Task",
    icon: LuSquarePlus,
    path: "/admin/create-task",
  },
  {
    id: "04",
    label: "Team Members",
    icon: LuUsers,
    path: "/admin/users",
  },
  {
    id: "05",
    label: "Food Inventory",
    icon: LuRefrigerator,
    path: "/admin/inventory",
  },
  {
    id: "06",
    label: "Recipes",
    icon: LuBookOpen,
    path: "/admin/recipes",
  },
  {
    id: "07",
    label: "Meal Planner",
    icon: LuCalendarDays,
    path: "/admin/meal-planner",
  },
  {
    id: "08",
    label: "Shopping List",
    icon: LuShoppingCart,
    path: "/admin/shopping-list",
  },
  {
    id: "09",
    label: "Food Waste",
    icon: LuTrash2,
    path: "/admin/food-waste",
  },
  {
    id: "10",
    label: "Logout",
    icon: LuLogOut,
    path: "logout",
  },
];

// Member sidebar menu
export const SIDE_MENU_USER_DATA = [
  {
    id: "01",
    label: "Dashboard",
    icon: LuLayoutDashboard,
    path: "/user/dashboard",
  },
  {
    id: "02",
    label: "My Tasks",
    icon: LuClipboardCheck,
    path: "/user/tasks",
  },
  {
    id: "03",
    label: "Food Inventory",
    icon: LuRefrigerator,
    path: "/user/inventory",
  },
  {
    id: "04",
    label: "Recipes",
    icon: LuBookOpen,
    path: "/user/recipes",
  },
  {
    id: "05",
    label: "Meal Planner",
    icon: LuCalendarDays,
    path: "/user/meal-planner",
  },
  {
    id: "06",
    label: "Shopping List",
    icon: LuShoppingCart,
    path: "/user/shopping-list",
  },
  {
    id: "07",
    label: "Food Waste",
    icon: LuTrash2,
    path: "/user/food-waste",
  },
  {
    id: "08",
    label: "Logout",
    icon: LuLogOut,
    path: "logout",
  },
];


// Task priority options
export const PRIORITY_DATA = [
  { label: "Low", value: "Low" },
  { label: "Medium", value: "Medium" },
  { label: "High", value: "High" },
];

// Task status options
export const STATUS_DATA = [
  { label: "Pending", value: "Pending" },
  { label: "In Progress", value: "In Progress" },
  { label: "Completed", value: "Completed" },
];
