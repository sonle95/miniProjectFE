import axios from "axios";
import { useState } from "react";

function UploadImages({ onSuccess, onClose }) {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [productId, setProductId] = useState("");

  const handlingOnchange = (e) => {
    setFiles([...e.target.files]);
  };

  const handlingSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setMessage("Vui lòng chọn file");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("productId", productId);

    try {
      await axios.post("http://localhost:8080/images/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage("✅ Upload thành công!");
      setFiles([]);
      setProductId("");
      if (onSuccess) onSuccess(); // gọi callback để reload danh sách
    } catch (error) {
      console.error(error);
      setMessage("❌ Upload thất bại!");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4 text-gray-700">📤 Upload ảnh sản phẩm</h2>

      <form className="flex flex-col gap-4" onSubmit={handlingSubmit}>
        <label
          htmlFor="file-upload"
          className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition"
        >
          <svg className="w-10 h-10 text-gray-400 mb-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4a1 1 0 011-1h8a1 1 0 011 1v12m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span className="text-gray-500">Chọn hoặc kéo thả ảnh vào đây</span>
          <input id="file-upload" type="file" multiple className="hidden" onChange={handlingOnchange} accept="image/*" />
        </label>

        <input
          type="text"
          placeholder="Nhập productId"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          required
          className="px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />

        <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-3 rounded-lg shadow-md">
          Upload
        </button>
      </form>

      {message && <p className="text-center text-sm mt-3 text-gray-600">{message}</p>}

      <button onClick={onClose} className="mt-4 text-indigo-600 hover:underline">
        ← Quay lại danh sách ảnh
      </button>
    </div>
  );
}

export default UploadImages;
