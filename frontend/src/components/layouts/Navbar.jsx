import React, {useState}  from "react";
import {HiOutlineMenu, HiOutlineX} from "react-icons/hi"
import SideMenu from "./SideMenu";

const Navbar = ({ activeMenu }) => {
    const [ openSideMenu, setOpenSideMenu] = useState(false)

  return (
    <div className="flex gap-5 bg-white border-b border-gray-100 backdrop-blur-[2px] py-4 px-7 sticky top-0 z-30 shadow-sm">
      <button
        className="block lg:hidden text-black"
        onClick={() => {
          setOpenSideMenu(!openSideMenu);
        }}
      >
        {openSideMenu ? (
          <HiOutlineX className="text-2xl" />
        ) : (
          <HiOutlineMenu className="text-2xl" />
        )}
      </button>
      
      <h2 className="text-lg font-bold text-gray-900">Food<span className="text-green-600">Tracker</span></h2>

      {openSideMenu && (
        <div className="fixed left-0 top-[61px] max-h-[calc(100dvh-61px)] overflow-y-auto overscroll-contain bg-white shadow-lg">
            <SideMenu activeMenu={activeMenu}/>
        </div>
      )}
    </div>
  );
};

export default Navbar;
