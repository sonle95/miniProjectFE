import { useState, useEffect, useCallback } from "react";
import axios from "axios";

import { API_BASE_URL } from '../config/api';
function EditCategory({ categoryId, onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    imageUrl: "",
  });
  const [loading, setLoading] = useState(true);
  const [availableImages, setAvailableImages] = useState([]);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [loadingImages, setLoadingImages] = useState(false);

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // ========== FETCH CATEGORY BY ID ==========
  const fetchCategory = useCallback(async () => {
    if (!categoryId) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `${API_BASE_URL}/categories/${categoryId}`,
        getAuthHeaders()
      );
      setForm({
        name: res.data.name,
        description: res.data.description,
        imageUrl: res.data.imageUrl || "",
      });
    } catch (error) {
      console.error("Error fetching category for edit:", error);
      onClose();
    } finally {
      setLoading(false);
    }
  }, [categoryId, onClose]);

  useEffect(() => {
    fetchCategory();
  }, [fetchCategory]);

  // ========== FETCH AVAILABLE IMAGES FROM PRODUCTS ==========
  const fetchAvailableImages = async () => {
    setLoadingImages(true);
    try {
      const res = await axios.get(
        `${API_BASE_URL}/categories/${categoryId}/available-images`,
        getAuthHeaders()
      );
      setAvailableImages(res.data);
      setShowImagePicker(true);
    } catch (error) {
      console.error("Error fetching available images:", error);
      // Silently fail - no images available
    } finally {
      setLoadingImages(false);
    }
  };

  // ========== HANDLE UPDATE ==========
  const handlingUpdate = async (e) => {
    e.preventDefault();

    if (!form.name || !form.description) {
      return;
    }

    try {
      await axios.put(
        `${API_BASE_URL}/categories/${categoryId}`,
        form,
        getAuthHeaders()
      );
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Error updating category:", error);
      // Error will be handled by parent component
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-48">
        <div className="flex flex-col items-center gap-4">
          <div className="w-1 h-12 bg-black animate-pulse"></div>
          <span className="text-xs tracking-wider text-gray-500 uppercase">Đang tải...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-light tracking-tight mb-2">Sửa danh mục #{categoryId}</h1>
          <div className="w-20 h-px bg-black"></div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-black text-2xl transition"
        >
          ×
        </button>
      </div>

      <form className="flex flex-col gap-6" onSubmit={handlingUpdate}>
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

          {/* Current Image Preview */}
          {form.imageUrl && (
            <div className="mb-3 border border-gray-200 p-3 bg-gray-50">
              <p className="text-xs font-light text-gray-500 mb-2">Current Image:</p>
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
          <div className="mb-3">
            <input
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              type="text"
              placeholder="Paste image URL here..."
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
          </div>

          {/* OR Divider */}
          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="text-xs font-light text-gray-500">HOẶC</span>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>

          {/* Choose from Products Button */}
          <button
            type="button"
            onClick={fetchAvailableImages}
            disabled={loadingImages}
            className="w-full h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loadingImages ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                <span>Đang tải...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Chọn từ ảnh sản phẩm</span>
              </>
            )}
          </button>

          {/* Image Picker Grid */}
          {showImagePicker && (
            <div className="mt-4 p-4 border border-gray-300 bg-gray-50 max-h-96 overflow-y-auto">
              <div className="flex justify-between items-center mb-3">
                <p className="text-xs font-light uppercase tracking-wider text-gray-700">
                  Chọn 1 ảnh ({availableImages.length} ảnh)
                </p>
                <button
                  type="button"
                  onClick={() => setShowImagePicker(false)}
                  className="text-gray-400 hover:text-black"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {availableImages.length === 0 ? (
                <p className="text-center text-gray-500 py-8 text-sm font-light">
                  Category này chưa có sản phẩm nào với hình ảnh
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {availableImages.map((imageUrl, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setForm({ ...form, imageUrl });
                        setShowImagePicker(false);
                      }}
                      className={`relative cursor-pointer border-2 overflow-hidden transition-all hover:scale-105 ${
                        form.imageUrl === imageUrl
                          ? "border-black ring-2 ring-gray-300"
                          : "border-gray-300 hover:border-black"
                      }`}
                    >
                      <img
                        src={
                          imageUrl.startsWith("http")
                            ? imageUrl
                            : `${API_BASE_URL}${imageUrl}`
                        }
                        alt={`Product ${idx}`}
                        className="w-full h-24 object-cover"
                      />
                      {form.imageUrl === imageUrl && (
                        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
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
            Update
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditCategory;
