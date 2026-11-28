import AuthLayout from "../../components/layouts/AuthLayout";
import { useState, useContext } from "react";
import ProfilePhotoSelector from "../../components/inputs/ProfilePhotoSelector";
import Input from "../../components/inputs/Input";
import { Link, useNavigate } from "react-router-dom";
import { validateEmail } from "../../utils/helper";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { UserContext } from "../../context/userContext";
import uploadImage from "../../utils/uploadImage";
import { LuEye, LuEyeOff, LuLeaf } from "react-icons/lu";

const SignUp = () => {
  const [profilePic, setProfilePic] = useState(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminInviteToken, setAdminInviteToken] = useState("");

  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { updateUser } = useContext(UserContext);
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();

    if (!fullName.trim()) {
      setError("Please enter your full name");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (!password) {
      setError("Please enter your password");
      return;
    }

    setError("");
    setIsSubmitting(true);

    let profileImageUrl = "";

    try {
      // Upload profile image if selected
      if (profilePic) {
        const imgUploadRes = await uploadImage(profilePic);
        profileImageUrl = imgUploadRes.imageUrl || "";
      }

      // Register user
      const response = await axiosInstance.post(API_PATHS.AUTH.REGISTER, {
        name: fullName.trim(),
        email: email.trim(),
        password,
        profileImageUrl,
        adminInviteToken,
      });

      const { token, role } = response.data;

      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("userRole", role);

        updateUser(response.data);

        if (role === "admin") {
          navigate("/admin/dashboard");
        } else {
          navigate("/user/dashboard");
        }
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-2xl mx-auto flex flex-col justify-center px-2 gap-2">

        {/* Logo */}
        <div className="flex items-center gap-1 mb-2">
          <div className="bg-green-100 p-2 rounded-xl">
            <LuLeaf className="text-green-700 text-2xl" />
          </div>

          <span className="text-xl font-bold text-gray-900">
            Food<span className="text-green-600">Tracker</span>
          </span>
        </div>

        {/* Heading */}
        <div className="mb-3">
          <p className="text-sm font-semibold text-green-600 mb-1">
            GET STARTED
          </p>

          <h2 className="text-3xl font-bold text-gray-900">
            Create your account
          </h2>

          <p className="text-sm text-gray-500 mt-2 leading-5">
            Join FoodTracker and start managing your food, planning meals,
            and reducing food waste.
          </p>
        </div>

        {/* Sign Up Form */}
        <form onSubmit={handleSignUp} className="space-y-3">

          {/* Profile Photo */}
          <div className="flex flex-col items-center mb-1">
            <ProfilePhotoSelector
              image={profilePic}
              setImage={setProfilePic}
            />

            <p className="text-xs text-gray-400 mt-2">
              Upload a profile picture (optional)
            </p>
          </div>

          {/* Input Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-3">

            <Input
              value={fullName}
              onChange={({ target }) => setFullName(target.value)}
              label="Full Name"
              placeholder="Enter your full name"
              type="text"
            />

            <Input
              value={email}
              onChange={({ target }) => setEmail(target.value)}
              label="Email Address"
              placeholder="jane@example.com"
              type="email"
            />

            {/* Password */}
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

            {/* Admin Invite Token */}
            <Input
              value={adminInviteToken}
              onChange={({ target }) => setAdminInviteToken(target.value)}
              label="Admin Invite Token"
              placeholder="Enter invite code (optional)"
              type="text"
            />
          </div>

          <p className="text-xs text-gray-400 -mt-2">
            Leave the invite token empty if you are registering as a member.
          </p>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>

          {/* Login Link */}
          <p className="text-center text-sm text-gray-600 pt-1">
            Already have an account?{" "}
            <Link
              className="font-semibold text-green-600 hover:text-green-700"
              to="/login"
            >
              Log In
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default SignUp;
