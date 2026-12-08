import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { UserContext } from "../context/userContext";

const PrivateRoute = ({ allowedRoles = [] }) => {
  const { user, loading } = useContext(UserContext);
  if (loading) return null;

  const userRole = user?.role || "guest";

  if (!allowedRoles.includes(userRole)) {
    const dashboardByRole = {
      superadmin: "/superadmin/dashboard",
      admin: "/admin/dashboard",
      member: "/user/dashboard",
    };
    return <Navigate to={dashboardByRole[userRole] || "/login"} replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
