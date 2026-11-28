import React from "react";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
        <p className="mb-1 text-xs font-semibold text-green-800">{payload[0].name}</p>
        <p className="text-sm text-gray-600">
          Count: <span className="text-sm font-medium text-gray-9000">{payload[0].value}</span>
        </p>
      </div>
    );
  }
  return null
};

export default CustomTooltip;
