import axios from "axios";
import { useState } from "react";
import { Upload, Check, AlertCircle, X } from "lucide-react";

import { API_BASE_URL } from '../config/api';
function UploadImages({ onSuccess, onClose }) {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" or "error"
  const [productId, setProductId] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handlingOnchange = (e) => {
    setMessage("");
    setMessageType("");
    setFiles([...e.target.files]);
  };

  const handlingSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setMessage("Vui lòng chọn file");
      setMessageType("error");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("productId", productId);

    try {
      const token = localStorage.getItem("accessToken");
      await axios.post(`${API_BASE_URL}/images/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "Authorization": `Bearer ${token}`
        },
      });
      setMessage("Upload thành công!");
      setMessageType("success");
      setFiles([]);
      setProductId("");
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1500);
      }
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || "Upload thất bại! Vui lòng thử lại.");
      setMessageType("error");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full p-8">
      {/* HEADER */}
      <div className="mb-8">
        <h2 className="text-2xl font-light tracking-tight mb-2">Upload ảnh sản phẩm</h2>
        <div className="w-16 h-px bg-black"></div>
      </div>

      <form className="flex flex-col gap-6" onSubmit={handlingSubmit}>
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
            onChange={handlingOnchange}
            accept="image/*"
          />
        </label>

        {/* PRODUCT ID INPUT */}
        <div>
          <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
            Product ID
          </label>
          <input
            type="text"
            placeholder="Nhập productId"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            required
            className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
          />
        </div>

        {/* MESSAGE */}
        {message && (
          <div
            className={`p-4 border flex items-start gap-3 ${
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
          type="submit"
          disabled={files.length === 0 || !productId.trim() || isUploading}
          className={`w-full h-12 text-xs font-light uppercase tracking-wider transition-colors ${
            files.length > 0 && productId.trim() && !isUploading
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
      </form>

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

      {/* CLOSE BUTTON */}
      <button
        onClick={onClose}
        className="mt-6 text-sm font-light text-gray-600 hover:text-black transition-colors flex items-center gap-2"
      >
        <X className="w-4 h-4" />
        Đóng panel
      </button>
    </div>
  );
}

export default UploadImages;
