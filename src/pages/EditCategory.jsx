import { useState, useEffect, useCallback } from "react";
import axios from "axios";

// 💡 Thêm props categoryId, onClose và onSuccess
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
        `http://localhost:8080/categories/${categoryId}`,
        getAuthHeaders()
      );
      setForm({
        name: res.data.name,
        description: res.data.description,
        imageUrl: res.data.imageUrl || "",
      });
    } catch (error) {
      console.error("Error fetching category for edit:", error);
      alert("Không thể tải dữ liệu category. Vui lòng thử lại.");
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
        `http://localhost:8080/categories/${categoryId}/available-images`,
        getAuthHeaders()
      );
      setAvailableImages(res.data);
      setShowImagePicker(true);
    } catch (error) {
      console.error("Error fetching available images:", error);
      alert("Không thể tải danh sách ảnh. Category này có thể chưa có sản phẩm nào.");
    } finally {
      setLoadingImages(false);
    }
  };

  // ========== HANDLE UPDATE ==========
  const handlingUpdate = async (e) => {
    e.preventDefault();

    if (!form.name || !form.description) {
      alert("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    try {
      await axios.put(
        `http://localhost:8080/categories/${categoryId}`,
        form,
        getAuthHeaders()
      );
      alert("Cập nhật thành công!");
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Error updating category:", error);
      alert(
        "Lỗi cập nhật: " + (error.response?.data?.message || "Unknown error")
      );
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-48">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        <span className="ml-3 text-gray-600">Đang tải dữ liệu...</span>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        Edit Category #{categoryId}
      </h1>

      <form className="flex flex-col gap-6" onSubmit={handlingUpdate}>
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

          {/* Current Image Preview */}
          {form.imageUrl && (
            <div className="mb-3 border border-gray-300 rounded-lg p-3 bg-gray-50">
              <p className="text-xs text-gray-600 mb-2">Current Image:</p>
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
          <div className="mb-3">
            <input
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              type="text"
              placeholder="Paste image URL here..."
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
          </div>

          {/* OR Divider */}
          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="text-gray-500 text-sm">HOẶC</span>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>

          {/* Choose from Products Button */}
          <button
            type="button"
            onClick={fetchAvailableImages}
            disabled={loadingImages}
            className="w-full px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2 disabled:bg-gray-400"
          >
            {loadingImages ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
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
            <div className="mt-4 p-4 border border-gray-300 rounded-lg bg-gray-50 max-h-96 overflow-y-auto">
              <div className="flex justify-between items-center mb-3">
                <p className="text-sm font-medium text-gray-700">
                  Chọn 1 ảnh ({availableImages.length} ảnh)
                </p>
                <button
                  type="button"
                  onClick={() => setShowImagePicker(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {availableImages.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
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
                      className={`relative cursor-pointer border-2 rounded-lg overflow-hidden transition-all hover:scale-105 ${
                        form.imageUrl === imageUrl
                          ? "border-indigo-500 ring-2 ring-indigo-300"
                          : "border-gray-300 hover:border-indigo-400"
                      }`}
                    >
                      <img
                        src={
                          imageUrl.startsWith("http")
                            ? imageUrl
                            : `http://localhost:8080${imageUrl}`
                        }
                        alt={`Product ${idx}`}
                        className="w-full h-24 object-cover"
                      />
                      {form.imageUrl === imageUrl && (
                        <div className="absolute inset-0 bg-indigo-500 bg-opacity-30 flex items-center justify-center">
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

        <div className="flex justify-end gap-3 mt-2">
          {/* Nút hủy */}
          <button
            type="button"
            className="px-5 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold rounded-lg shadow-md transition"
            onClick={onClose}
          >
            Cancel
          </button>
          {/* Nút Submit */}
          <button
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition"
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