import React from "react";
import UI_IMG from "../../assets/images/auth-img.jpg";

const AuthLayout = ({ children }) => {
  return (
      <div className="flex min-h-screen bg-auth-background">
      <div className="w-screen min-h-screen md:w-[60vw] px-12 pt-8 pb-12 bg-auth-background">
        <h2 className="text-xl font-medium text black">Food Tracker</h2>
        {children}
      </div>

      <div className="hidden md:flex w-[40vw] h-screen items-center justify-end bg-auth-background bg-[url('/bg-img.png')] bg-cover bg-no-repeat bg-center overflow-hidden py-8 pl-8 pr-0">
        <img src={UI_IMG} alt="Food Tracker illustration" className="w-[108%] max-w-none max-h-[100vh] object-contain object-right" />
      </div>
    </div>
  );
};

export default AuthLayout;
