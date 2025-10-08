import { useState } from "react";
// Loại bỏ useNavigate vì việc chuyển trang được xử lý ở Category.jsx
import axios from "axios";

// 💡 Thêm props onClose và onSuccess
function CreateCategory({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    imageUrl: "",
  });

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const handlingCreate = async (e) => {
    e.preventDefault();

    if (!form.name || !form.description) {
      alert("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    try {
      // 💡 Thêm headers bảo mật
      await axios.post(
        "http://localhost:8080/categories",
        form,
        getAuthHeaders()
      ); 
      alert("Thêm thành công!");
      // 💡 Gọi hàm onSuccess để đóng modal và refresh danh sách
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Lỗi thêm category:", error);
      alert("Lỗi thêm: " + (error.response?.data?.message || "Unknown error"));
    }
  };

  return (
    // 💡 SỬA: Bỏ layout toàn màn hình (min-h-screen, flex center...)
    // Thay vào đó chỉ giữ lại container form
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        Create New Category
      </h1>

      <form className="flex flex-col gap-6" onSubmit={handlingCreate}>
        <div className="flex flex-col">
          <label className="mb-2 text-gray-700 font-medium">Name</label>
          <input
            className="border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>

        <div className="flex flex-col">
          <label className="mb-2 text-gray-700 font-medium">Description</label>
          <textarea
            rows="4"
            className="border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          ></textarea>
        </div>

        {/* IMAGE URL SECTION */}
        <div className="flex flex-col">
          <label className="mb-2 text-gray-700 font-medium">
            Category Image URL
            <span className="text-gray-500 text-sm ml-2">(Optional)</span>
          </label>

          {/* Image Preview */}
          {form.imageUrl && (
            <div className="mb-3 border border-gray-300 rounded-lg p-3 bg-gray-50">
              <p className="text-xs text-gray-600 mb-2">Preview:</p>
              <img
                src={
                  form.imageUrl.startsWith("http")
                    ? form.imageUrl
                    : `http://localhost:8080${form.imageUrl}`
                }
                alt="Category preview"
                className="w-32 h-32 object-cover rounded-lg shadow-sm"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            </div>
          )}

          {/* Paste URL Input */}
          <input
            className="border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            type="text"
            placeholder="Paste image URL here..."
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
          <p className="mt-2 text-xs text-gray-500">
            💡 Tip: Sau khi tạo category và thêm sản phẩm, bạn có thể chọn ảnh từ sản phẩm khi edit
          </p>
        </div>

        <div className="flex justify-end gap-3 mt-2">
          {/* Nút hủy */}
          <button
            type="button"
            className="px-5 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold rounded-lg shadow-md transition"
            onClick={onClose}
          >
            Cancel
          </button>
          {/* Nút Submit (Đổi màu cho đồng bộ với Product) */}
          <button
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition"
            type="submit"
          >
            Create
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateCategory;