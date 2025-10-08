import { useState, useCallback } from "react";
import axios from "axios";

// 💡 Thêm prop onUploadSuccess để xử lý sau khi upload
function UploadSlide({ onUploadSuccess }) { 
  const [files, setFiles] = useState([]);
  const [slides, setSlides] = useState([]);
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false); // Thêm state loading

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
    setFiles([...e.target.files]);
  };

  const handleUpload = async () => {
    if (!files || files.length === 0) {
      setMessage("Vui lòng chọn ít nhất 1 ảnh!");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const res = await axios.post("http://localhost:8080/slides/upload", formData, getAuthHeaders());
      
      setSlides(res.data);
      setMessage(`Upload thành công! Đã tải lên ${res.data.length} ảnh.`);
      setFiles([]); 
      
      // 🔑 Gọi hàm callback để đóng modal và refresh data
      if (onUploadSuccess) {
        // Đợi một chút để người dùng thấy thông báo thành công
        setTimeout(() => onUploadSuccess(), 1500); 
      }
    } catch (err) {
      console.error(err);
      setMessage("Upload thất bại! Vui lòng kiểm tra console log.");
    } finally {
    	setIsUploading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Thay đổi style để không chiếm toàn màn hình, chỉ nằm gọn trong Modal */}
      <div className="max-w-xl mx-auto py-4"> 
        
        {/* UPLOAD CARD */}
        <div className="w-full bg-white rounded-xl p-6 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Tải lên Slide mới</h2>

          {/* Upload box */}
          <label
            htmlFor="file-upload"
            className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-indigo-400 rounded-xl cursor-pointer bg-indigo-50 hover:bg-indigo-100 transition duration-200"
          >
            <svg
              className="w-10 h-10 text-indigo-500 mb-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4a1 1 0 011-1h8a1 1 0 011 1v12m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span className="text-indigo-600 font-medium">Chọn hoặc kéo thả ảnh vào đây</span>
            {files.length > 0 && (
              <span className="text-sm text-gray-600 mt-1">Đã chọn: {files.length} ảnh</span>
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

          {/* Message / Error */}
          {message && (
            <p className={`text-center mt-4 font-medium ${message.includes("thành công") ? 'text-green-600' : 'text-red-600'}`}>
              {message}
            </p>
          )}

          {/* Upload button */}
          <button
            onClick={handleUpload}
            disabled={files.length === 0 || isUploading}
            className={`w-full mt-5 font-semibold py-3 rounded-lg shadow-md transition ${
              files.length > 0 && !isUploading
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                : 'bg-gray-300 text-gray-600 cursor-not-allowed'
            }`}
          >
            {isUploading ? "Đang tải lên... 🚀" : `Upload ${files.length > 0 ? `(${files.length} files)` : ''}`}
          </button>
        </div>

      </div>
    </div>
  );
}

export default UploadSlide;