import React, { useEffect } from "react";
import { LuX, LuLeaf } from "react-icons/lu";

const Modal = ({ children, isOpen, onClose, title }) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-gray-900/40 p-4 backdrop-blur-sm">
      <div className="relative my-auto w-full max-w-xl">
        <div className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-gray-100 bg-white shadow-2xl">
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 md:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <LuLeaf size={21} />
              </div>

              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            </div>

            <button
              type="button"
              aria-label="Close modal"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition hover:bg-green-50 hover:text-green-700"
            >
              <LuX size={20} />
            </button>
          </div>

          {/* Modal Content */}
          <div className="space-y-4 p-5 md:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
