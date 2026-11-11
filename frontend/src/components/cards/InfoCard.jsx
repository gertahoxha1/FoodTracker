import React from "react";

const InfoCard = ({ icon, label, value, color }) => {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <div
        aria-hidden="true"
        className={`h-5 w-2 shrink-0 rounded-full ${color}`}
      />
      <p className="truncate text-xs text-gray-500 md:text-[14px]">
        <span className="mr-1 font-semibold text-black md:text-[15px]">
          {value}
        </span>
        {label}
      </p>
    </div>
  );
};

export default InfoCard;
