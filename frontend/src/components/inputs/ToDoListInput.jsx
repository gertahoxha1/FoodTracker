import React, { useState } from "react";
import { HiMiniPlus, HiOutlineTrash } from "react-icons/hi2";

const ToDoListInput = ({ todoList, setTodoList }) => {
  const [option, setOption] = useState("");

  //function to handle adding an option
  const handleAddOption = () => {
    if (option.trim()) {
      setTodoList([...todoList, option.trim()]);
      setOption("");
    }
  };

  //function to handle deleting an option
  const handleDeleteOption = (index) => {
    const updatedArr = todoList.filter((_, idx) => idx !== index);
    setTodoList(updatedArr);
  };
  return (
    <div>
      {todoList.map((item, index) => (
        <div key={`${typeof item === "string" ? item : item.text}-${index}`} className="mb-3 mt-2 flex justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
          <p className="text-xs text-black">
            <span className="text-xs text-gray-400 font-semibold mr-2">{index < 9 ? `0${index + 1}` : index + 1}</span>
            {typeof item === "string" ? item : item.text}
            {typeof item === "object" && item.completed && <span className="ml-2 text-green-700">(completed)</span>}
          </p>

          <button
            className="cursor-pointer"
            onClick={() => {
              handleDeleteOption(index);
            }}
          >
            <HiOutlineTrash className="text-lg text-red-500"/>
          </button>
        </div>
      ))}

      <div className="flex items-center gap-5 mt-4">
        <input 
        type="text" 
        placeholder="Enter Task"
        value={option}
        onChange={({ target }) => setOption(target.value)}
        className="form-input !mt-0"
        />

        <button type="button" className="card-btn text-nowrap" onClick={handleAddOption}>
            <HiMiniPlus className="text-lg"/> Add
        </button>
      </div>
    </div>
  );
};

export default ToDoListInput;
