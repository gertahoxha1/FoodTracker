import { useState, useContext } from "react";
import AuthLayout from "../../components/layouts/AuthLayout";
import { Link, useNavigate } from "react-router-dom";
import Input from "../../components/inputs/Input";
import { validateEmail } from "../../utils/helper";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { UserContext } from "../../context/userContext";
import { LuEye, LuEyeOff, LuLeaf } from "react-icons/lu";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { updateUser } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (!password) {
      setError("Please enter your password");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await axiosInstance.post(API_PATHS.AUTH.LOGIN, {
        email: email.trim(),
        password,
      });

      const { token, role } = response.data;

      if (token) {
        localStorage.setItem("userRole", role);
        localStorage.setItem("token", token);

        updateUser(response.data);

        const dashboardByRole = {
          superadmin: "/superadmin/dashboard",
          admin: "/admin/dashboard",
          member: "/user/dashboard",
        };
        navigate(dashboardByRole[role] || "/login");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
     <div className="w-full max-w-lg mx-auto flex flex-col justify-center gap-5">

        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-green-100 p-3 rounded-xl">
            <LuLeaf className="text-green-600 text-2xl" />
          </div>
          <span className="text-xl font-bold text-gray-900">
            Food<span className="text-green-600">Tracker</span>
          </span>
        </div>

        {/* Heading */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-green-600 mb-2">
            WELCOME BACK
          </p>

          <h2 className="text-3xl font-bold text-gray-900">
            Log in to your account
          </h2>

          <p className="text-sm text-gray-500 mt-3 leading-6">
            Manage your food inventory, plan your meals, and reduce food waste.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <Input
              value={email}
              onChange={({ target }) => setEmail(target.value)}
              label="Email Address"
              placeholder="Enter your email"
              type="email"
            />
          </div>

          <div className="relative">
            <Input
              value={password}
              onChange={({ target }) => setPassword(target.value)}
              label="Password"
              placeholder="Enter your password"
              type={showPassword ? "text" : "password"}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-[38px] text-gray-500 hover:text-green-600"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 hover:bg-green-700 text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>

          <p className="text-center text-sm text-gray-600 pt-2">
            Don't have an account?{" "}
            <Link
              className="font-semibold text-green-600 hover:text-green-700"
              to="/signup"
            >
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default Login;
