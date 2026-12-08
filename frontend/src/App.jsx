import React, { useContext, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
  Navigate,
  useLocation,
} from "react-router-dom";
import Dashboard from "./pages/Admin/Dashboard";
import Login from "./pages/Auth/Login";
import SignUp from "./pages/Auth/SignUp";
import ManageTasks from "./pages/Admin/ManageTasks";
import CreateTask from "./pages/Admin/CreateTask";
import ManageUsers from "./pages/Admin/ManageUsers";

import UserDashboard from "./pages/User/UserDashboard";
import MyTasks from "./pages/User/MyTasks";
import ViewTaskDetails from "./pages/User/ViewTaskDetails";
import FoodInventory from "./pages/User/FoodInventory";
import Recipes from "./pages/User/Recipes";
import MealPlanner from "./pages/User/MealPlanner";
import ShoppingList from "./pages/User/ShoppingList";
import FoodWaste from "./pages/User/FoodWaste";
import SuperadminDashboard from "./pages/Superadmin/SuperadminDashboard";
import ManageAdmins from "./pages/Superadmin/ManageAdmins";
import SystemReports from "./pages/Superadmin/SystemReports";
import ActivityLogs from "./pages/Superadmin/ActivityLogs";
import SystemSettings from "./pages/Superadmin/SystemSettings";

import PrivateRoute from "./routes/PrivateRoute";
import UserProvider, { UserContext } from "./context/userContext";
import { Toaster } from "react-hot-toast";

const App = () => {
  return (
    <UserProvider>
      <div>
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />

            <Route element={<PrivateRoute allowedRoles={["superadmin"]} />}>
              <Route path="/superadmin/dashboard" element={<SuperadminDashboard />} />
              <Route path="/superadmin/admins" element={<ManageAdmins />} />
              <Route path="/superadmin/reports" element={<SystemReports />} />
              <Route path="/superadmin/activity-logs" element={<ActivityLogs />} />
              <Route path="/superadmin/settings" element={<SystemSettings />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={["admin"]} />}>
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/tasks" element={<ManageTasks />} />
              <Route path="/admin/create-task" element={<CreateTask />} />
              <Route path="/admin/users" element={<ManageUsers />} />
              <Route path="/admin/inventory" element={<FoodInventory />} />
              <Route path="/admin/recipes" element={<Recipes />} />
              <Route path="/admin/meal-planner" element={<MealPlanner />} />
              <Route path="/admin/shopping-list" element={<ShoppingList />} />
              <Route path="/admin/food-waste" element={<FoodWaste />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={["member"]} />}>
              <Route path="/user/dashboard" element={<UserDashboard />} />
              <Route path="/user/tasks" element={<MyTasks />} />
              <Route path="/user/inventory" element={<FoodInventory />} />
              <Route path="/user/recipes" element={<Recipes />} />
              <Route path="/user/meal-planner" element={<MealPlanner />} />
              <Route path="/user/shopping-list" element={<ShoppingList />} />
              <Route path="/user/food-waste" element={<FoodWaste />} />
              <Route
                path="/user/task-details/:id"
                element={<ViewTaskDetails />}
              />
            </Route>

            <Route path="/" element={<Root />} />
          </Routes>
        </Router>
      </div>
      <Toaster
        toastOptions={{
          className: "",
          style: {
            fontSize: "13px",
          },
        }}
      />
    </UserProvider>
  );
};

export default App;

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
};

const Root = () => {
  const { user, loading } = useContext(UserContext);
  if (loading) return <Outlet />;

  if (!user) {
    return <Navigate to="/login" />;
  }
  const dashboardByRole = {
    superadmin: "/superadmin/dashboard",
    admin: "/admin/dashboard",
    member: "/user/dashboard",
  };
  return <Navigate to={dashboardByRole[user.role] || "/login"} replace />;
};
