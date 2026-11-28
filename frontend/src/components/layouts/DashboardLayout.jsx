import React, { useContext } from "react";
import { UserContext } from "../../context/userContext";
import Navbar from "./Navbar";
import SideMenu from "./SideMenu";

const DashboardLayout = ({ children, activeMenu }) => {
  const { user } = useContext(UserContext);

  return (
    <div className="min-h-screen bg-white">
      <Navbar activeMenu={activeMenu} />

      {user && (
        <div className="flex min-h-[calc(100vh-61px)]">
          <div className="max-[1000px]:hidden">
            <SideMenu activeMenu={activeMenu} />
          </div>

          <div className="mx-auto w-full min-w-0 max-w-7xl px-3 lg:px-6">{children}</div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
