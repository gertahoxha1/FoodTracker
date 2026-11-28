import React, { useState } from "react";
import { HiMiniPlus, HiOutlineTrash } from "react-icons/hi2";
import { LuPaperclip } from "react-icons/lu";

const AddAttachementsInput = ({ attachments, setAttachments }) => {
  const [option, setOption] = useState("");

  //function to handle adding an option
  const handleAddOption = () => {
    if (option.trim()) {
      setAttachments([...attachments, option.trim()]);
      setOption("");
    }
  };

  //function to handle deleting an option
  const handleDeleteOption = (index) => {
    const updatedArr = attachments.filter((_, idx) => idx !== index);
    setAttachments(updatedArr);
  };
  return (
    <div>
      {attachments.map((item, index) => (
        <div key={`${item}-${index}`} className="mb-3 mt-2 flex justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
          <div className="flex flex-1 items-center gap-3">
            <LuPaperclip className="text-gray-400" />
            <p className="text-xs text-black">{item}</p>
          </div>

          <button
            type="button"
            className="cursor-pointer"
            onClick={() => {
              handleDeleteOption(index);
            }}
          >
            <HiOutlineTrash className="text-lg text-red-500" />
          </button>
        </div>
      ))}

      <div className="flex items-center gap-5 mt-4">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-gray-200 px-3">
            <LuPaperclip className="text-gray-400"/>

            <input 
            type="text"
            placeholder="Add File Link"
            value={option}
            onChange={({ target }) => setOption(target.value)}
            className="w-full bg-transparent py-3 text-sm text-gray-900 outline-none" 
            />
        </div>
        <button type="button" className="card-btn text-nowrap" onClick={handleAddOption}>
            <HiMiniPlus className="text-lg" /> Add
        </button>
      </div>
    </div>
  );
};

export default AddAttachementsInput;
