import { useRef, useState } from "react";
import { LuCamera, LuTrash2, LuUserRound } from "react-icons/lu";
import toast from "react-hot-toast";
import uploadImage from "../../utils/uploadImage";

const ProfilePictureField = ({ imageUrl, onChange, disabled = false }) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const result = await uploadImage(file);
      if (!result.imageUrl) throw new Error("The upload did not return an image URL");
      onChange(result.imageUrl);
      toast.success("Profile picture uploaded");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Could not upload profile picture");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <p className="text-xs font-medium text-slate-600">Profile picture</p>
      <div className="mt-2 flex items-center gap-4 rounded-xl border border-gray-100 bg-gray-50/70 p-3">
        {imageUrl ? <img src={imageUrl} alt="Profile preview" className="h-16 w-16 shrink-0 rounded-full border border-gray-200 bg-white object-cover" /> : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700"><LuUserRound className="text-3xl" /></div>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={disabled || uploading} onClick={() => inputRef.current?.click()} className="card-btn">
            <LuCamera /> {uploading ? "Uploading…" : imageUrl ? "Change picture" : "Upload picture"}
          </button>
          {imageUrl && <button type="button" disabled={disabled || uploading} onClick={() => onChange("")} className="card-btn text-rose-600 hover:bg-rose-50 hover:text-rose-700"><LuTrash2 /> Remove</button>}
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/jpg" className="hidden" disabled={disabled || uploading} onChange={handleFileChange} />
        </div>
      </div>
      <p className="mt-1 text-xs text-gray-500">Choose a JPG or PNG image. The new picture is saved when you save the account.</p>
    </div>
  );
};

export default ProfilePictureField;
