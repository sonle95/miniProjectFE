import { useState, useCallback } from "react";
import axios from "axios";
import { Upload, Check, AlertCircle } from "lucide-react";
import { API_BASE_URL } from '../config/api';

function UploadSlide({ onUploadSuccess }) {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" or "error"
  const [isUploading, setIsUploading] = useState(false);

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  const handleFileChange = (e) => {
    setMessage("");
    setMessageType("");
    setFiles([...e.target.files]);
  };

  const handleUpload = async () => {
    if (!files || files.length === 0) {
      setMessage("Vui lòng chọn ít nhất 1 ảnh!");
      setMessageType("error");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const res = await axios.post(`${API_BASE_URL}/slides/upload`, formData, getAuthHeaders());

      setMessage(`Upload thành công! Đã tải lên ${res.data.length} ảnh.`);
      setMessageType("success");
      setFiles([]);

      // Gọi callback sau khi upload thành công
      if (onUploadSuccess) {
        setTimeout(() => onUploadSuccess(), 1500);
      }
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Upload thất bại! Vui lòng thử lại.");
      setMessageType("error");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full p-8">
      {/* HEADER */}
      <div className="mb-8">
        <h2 className="text-2xl font-light tracking-tight mb-2">Tải lên Slide mới</h2>
        <div className="w-16 h-px bg-black"></div>
      </div>

      {/* UPLOAD BOX */}
      <label
        htmlFor="file-upload"
        className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 cursor-pointer hover:border-black transition-colors"
      >
        <Upload className="w-12 h-12 text-gray-400 mb-3" strokeWidth={1} />
        <span className="text-sm font-light text-gray-600 mb-1">
          Chọn hoặc kéo thả ảnh vào đây
        </span>
        {files.length > 0 && (
          <span className="text-xs font-light text-gray-900 mt-2 px-3 py-1 border border-gray-300">
            Đã chọn: {files.length} ảnh
          </span>
        )}
        <input
          id="file-upload"
          type="file"
          multiple
          className="hidden"
          onChange={handleFileChange}
          accept="image/*"
        />
      </label>

      {/* MESSAGE */}
      {message && (
        <div
          className={`mt-6 p-4 border flex items-start gap-3 ${
            messageType === "success"
              ? "border-gray-900 bg-gray-50"
              : "border-gray-300 bg-white"
          }`}
        >
          {messageType === "success" ? (
            <Check className="w-5 h-5 text-gray-900 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
          ) : (
            <AlertCircle className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
          )}
          <p className="text-sm font-light text-gray-900">{message}</p>
        </div>
      )}

      {/* UPLOAD BUTTON */}
      <button
        onClick={handleUpload}
        disabled={files.length === 0 || isUploading}
        className={`w-full mt-6 h-12 text-xs font-light uppercase tracking-wider transition-colors ${
          files.length > 0 && !isUploading
            ? "bg-black text-white hover:bg-gray-800"
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
        }`}
      >
        {isUploading
          ? "Đang tải lên..."
          : files.length > 0
          ? `Upload (${files.length} files)`
          : "Upload"}
      </button>

      {/* FILE PREVIEW */}
      {files.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-light uppercase tracking-wider text-gray-500 mb-3">
            Ảnh đã chọn
          </p>
          <div className="grid grid-cols-2 gap-3">
            {Array.from(files).map((file, index) => (
              <div key={index} className="border border-gray-200 p-2">
                <div className="aspect-video bg-gray-100 flex items-center justify-center overflow-hidden">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs font-light text-gray-600 mt-2 truncate">
                  {file.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default UploadSlide;
