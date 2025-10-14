import { useState } from "react";
import axios from "axios";

import { API_BASE_URL } from '../config/api';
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
      return;
    }

    try {
      await axios.post(
        `${API_BASE_URL}/categories`,
        form,
        getAuthHeaders()
      );
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Lỗi thêm category:", error);
      // Error will be handled by parent component
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-light tracking-tight mb-2">Thêm danh mục mới</h1>
          <div className="w-20 h-px bg-black"></div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-black text-2xl transition"
        >
          ×
        </button>
      </div>

      <form className="flex flex-col gap-6" onSubmit={handlingCreate}>
        <div className="flex flex-col">
          <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">Tên danh mục</label>
          <input
            className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>

        <div className="flex flex-col">
          <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">Mô tả</label>
          <textarea
            rows="4"
            className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light resize-none"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          ></textarea>
        </div>

        {/* IMAGE URL SECTION */}
        <div className="flex flex-col">
          <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
            Category Image URL
            <span className="text-gray-400 text-xs lowercase ml-2">(Optional)</span>
          </label>

          {/* Image Preview */}
          {form.imageUrl && (
            <div className="mb-3 border border-gray-200 p-3 bg-gray-50">
              <p className="text-xs font-light text-gray-500 mb-2">Preview:</p>
              <img
                src={
                  form.imageUrl.startsWith("http")
                    ? form.imageUrl
                    : `${API_BASE_URL}${form.imageUrl}`
                }
                alt="Category preview"
                className="w-32 h-32 object-cover border border-gray-200"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            </div>
          )}

          {/* Paste URL Input */}
          <input
            className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
            type="text"
            placeholder="Paste image URL here..."
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
          <p className="mt-2 text-xs font-light text-gray-500">
            💡 Tip: Sau khi tạo category và thêm sản phẩm, bạn có thể chọn ảnh từ sản phẩm khi edit
          </p>
        </div>

        <div className="flex justify-end gap-3 mt-2 pt-6 border-t border-gray-200">
          <button
            type="button"
            className="px-6 h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-6 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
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
