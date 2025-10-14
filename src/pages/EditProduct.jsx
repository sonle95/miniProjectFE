import axios from "axios";
import { useEffect, useState } from "react";
import NotificationModal from "../components/admin/NotificationModal";

import { API_BASE_URL } from '../config/api';
function EditProduct({ productId, onClose, onSuccess }) {
  const [form, setForm] = useState({
    stockKeepingUnit: "",
    name: "",
    description: "",
    price: 0,
    active: true,
    categoryId: "",
    productVariants: [
      { color: "", size: "", price: 0, stock: { quantity: 0, warehouseCode: "" } },
    ],
  });

  const [files, setFiles] = useState([]);
  const [oldImages, setOldImages] = useState([]);
  const [deleteIds, setDeleteIds] = useState([]);
  const [categories, setCategories] = useState([]);
  const [notification, setNotification] = useState({ show: false, message: "", type: "success" });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }

  // ==== FETCH PRODUCT ====
  useEffect(() => {
    if (!productId) return;

    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/products/${productId}`, getAuthHeaders());

        setForm({
          stockKeepingUnit: res.data.stockKeepingUnit || "",
          name: res.data.name || "",
          description: res.data.description || "",
          price: res.data.price || 0,
          active: res.data.active ?? true,
          categoryId: res.data.categoryId || "",
          productVariants: res.data.productVariants?.length
            ? res.data.productVariants.map((v) => ({
                ...v,
                stock: v.stock || { quantity: 0, warehouseCode: "" },
              }))
            : [{ color: "", size: "", price: 0, stock: { quantity: 0, warehouseCode: "" } }],
        });

        // Normalize image data structure
        let normalizedImages = [];

        if (res.data.images && Array.isArray(res.data.images)) {
          normalizedImages = res.data.images.map(img => ({
            id: img.id,
            url: img.url || img.imgUrl || "",
          }));
        } else if (res.data.urls && Array.isArray(res.data.urls)) {
          normalizedImages = res.data.urls.map((url, index) => ({
            id: `temp-${index}`,
            url: url,
          }));
        }

        setOldImages(normalizedImages);
      } catch (err) {
        console.error("Error fetching product:", err);
        setNotification({
          show: true,
          message: "Không thể tải thông tin sản phẩm!",
          type: "error"
        });
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/categories`, getAuthHeaders());
        setCategories(res.data);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };

    fetchProduct();
    fetchCategories();
  }, [productId]);

  // ==== HANDLE FILE ====
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...selectedFiles]);
  };

  const handleRemoveImage = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const removeOldImage = (imgId) => {
    if (!imgId || (typeof imgId === 'string' && imgId.startsWith('temp-'))) {
      setNotification({
        show: true,
        message: "Không thể xóa ảnh này (ID không hợp lệ). Vui lòng refresh trang.",
        type: "error"
      });
      return;
    }

    const remainingImages = oldImages.filter((img) => img.id !== imgId);
    setOldImages(remainingImages);
    setDeleteIds([...deleteIds, imgId]);
  };

  // ==== VARIANT HANDLERS ====
  const handleVariantChange = (index, field, value) => {
    const newVariants = [...form.productVariants];
    newVariants[index][field] = value;
    setForm({ ...form, productVariants: newVariants });
  };

  const handleStockChange = (index, field, value) => {
    const newVariants = [...form.productVariants];
    newVariants[index].stock[field] = value;
    setForm({ ...form, productVariants: newVariants });
  };

  // ==== SUBMIT ====
  const handlingEdit = async (e) => {
    e.preventDefault();

    try {
      const validDeleteIds = deleteIds.filter(id => {
        const isValid = id != null && !String(id).startsWith('temp-');
        return isValid;
      });

      const formData = new FormData();
      const productPayload = {
        ...form,
        deleteImageIds: validDeleteIds,
      };

      formData.append(
        "product",
        new Blob([JSON.stringify(productPayload)], { type: "application/json" })
      );

      files.forEach((file) => {
        formData.append("images", file);
      });

      const config = {
        headers: {
          ...getAuthHeaders().headers,
          "Content-Type": "multipart/form-data",
        },
      };

      await axios.put(`${API_BASE_URL}/products/${productId}`, formData, config);

      setNotification({
        show: true,
        message: "Sửa sản phẩm thành công!",
        type: "success"
      });

      setTimeout(() => {
        if (onSuccess) onSuccess();
      }, 1500);
    } catch (err) {
      console.error("Error updating product:", err);
      setNotification({
        show: true,
        message: "Có lỗi khi sửa sản phẩm! Vui lòng kiểm tra console.",
        type: "error"
      });
    }
  };

  // ==== JSX ====
  return (
    <div className="p-8 w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-light tracking-tight mb-2">Sửa sản phẩm (ID: {productId})</h1>
          <div className="w-20 h-px bg-black"></div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-black text-2xl transition"
        >
          ×
        </button>
      </div>

      {/* Main Layout */}
      <div className="flex flex-col md:flex-row w-full gap-6">
        {/* FORM PRODUCT (Col 1) */}
        <form className="bg-white border border-gray-200 p-6 flex-1" onSubmit={handlingEdit}>
          <h3 className="text-xs font-light uppercase tracking-wider text-gray-500 mb-6 pb-3 border-b border-gray-200">
            Thông tin sản phẩm
          </h3>

          <div className="mb-6">
            <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">SKU</label>
            <input
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              type="text"
              value={form.stockKeepingUnit}
              onChange={(e) => setForm({ ...form, stockKeepingUnit: e.target.value })}
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">Tên sản phẩm</label>
            <input
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">Mô tả</label>
            <textarea
              className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light resize-none"
              rows="4"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            ></textarea>
          </div>

          <div className="mb-6">
            <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">Giá</label>
            <input
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: parseFloat(e.target.value) || 0 })
              }
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">Danh mục</label>
            <select
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              value={form.categoryId}
              onChange={(e) =>
                setForm({ ...form, categoryId: parseInt(e.target.value) || "" })
              }
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 mb-8 pb-6 border-b border-gray-200">
            <input
              id="active-checkbox"
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="w-4 h-4 border-gray-300"
            />
            <label htmlFor="active-checkbox" className="text-xs font-light uppercase tracking-wider text-gray-500">
              Active (Hiển thị)
            </label>
          </div>

          <div className="flex gap-3">
            <button
              className="flex-1 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              type="submit"
            >
              Cập nhật sản phẩm
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
            >
              Đóng
            </button>
          </div>
        </form>

        {/* VARIANTS & IMAGES (Col 2) */}
        <div className="bg-white border border-gray-200 flex-1 p-6">
          {/* Variants Section */}
          <h3 className="text-xs font-light uppercase tracking-wider text-gray-500 mb-6 pb-3 border-b border-gray-200">
            Variants
          </h3>

          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 mb-8">
            {form.productVariants.map((variant, i) => (
              <div className="border border-gray-200 p-4" key={i}>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-light uppercase tracking-wider text-gray-700">
                    Variant #{i + 1}
                  </h4>
                  {i > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setForm({
                          ...form,
                          productVariants: form.productVariants.filter((_, index) => index !== i)
                        });
                      }}
                      className="text-gray-400 hover:text-black transition text-lg"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-light text-gray-500 mb-2">Color</label>
                    <input
                      className="w-full h-10 px-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      type="text"
                      value={variant.color}
                      onChange={(e) => handleVariantChange(i, "color", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-light text-gray-500 mb-2">Size</label>
                    <input
                      className="w-full h-10 px-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      type="text"
                      value={variant.size}
                      onChange={(e) => handleVariantChange(i, "size", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-light text-gray-500 mb-2">Price</label>
                    <input
                      className="w-full h-10 px-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      type="number"
                      step="0.01"
                      value={variant.price}
                      onChange={(e) =>
                        handleVariantChange(i, "price", parseFloat(e.target.value) || 0)
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-light text-gray-500 mb-2">Quantity</label>
                    <input
                      className="w-full h-10 px-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      type="number"
                      value={variant.stock.quantity}
                      onChange={(e) =>
                        handleStockChange(i, "quantity", parseInt(e.target.value) || 0)
                      }
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-light text-gray-500 mb-2">Warehouse Code</label>
                    <input
                      className="w-full h-10 px-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      type="text"
                      value={variant.stock.warehouseCode}
                      onChange={(e) => handleStockChange(i, "warehouseCode", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            className="w-full h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors mb-8"
            type="button"
            onClick={() =>
              setForm({
                ...form,
                productVariants: [
                  ...form.productVariants,
                  { color: "", size: "", price: 0, stock: { quantity: 0, warehouseCode: "" } },
                ],
              })
            }
          >
            + Thêm Variant
          </button>

          {/* Images Section */}
          <h3 className="text-xs font-light uppercase tracking-wider text-gray-500 mb-6 pb-3 border-b border-gray-200">
            Ảnh Sản Phẩm
          </h3>

          {/* Old Images */}
          {oldImages.length > 0 && (
            <div className="mb-6">
              <p className="text-xs font-light text-gray-500 mb-3">Ảnh hiện tại</p>
              <div className="grid grid-cols-3 gap-3">
                {oldImages.map((img, index) => {
                  const imageUrl = img.url?.startsWith('http')
                    ? img.url
                    : `${API_BASE_URL}${img.url}`;
                  return (
                    <div key={img.id || index} className="relative group">
                      <img
                        src={imageUrl}
                        alt="product"
                        className="w-full h-24 object-cover border border-gray-200"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect fill="%23ddd"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999">No Image</text></svg>';
                        }}
                      />
                      <button
                        type="button"
                        className="absolute top-2 right-2 bg-black text-white w-6 h-6 flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeOldImage(img.id)}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Upload New Images */}
          <div className="mb-4">
            <label className="block text-xs font-light text-gray-500 mb-3">Thêm ảnh mới</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="w-full border border-gray-300 p-3 text-sm font-light file:mr-4 file:py-2 file:px-4 file:border file:border-gray-300 file:text-xs file:font-light file:uppercase file:tracking-wider file:bg-white hover:file:bg-gray-50 file:transition-colors"
            />
          </div>

          {files.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mt-4">
              {files.map((file, index) => (
                <div key={index} className="relative group">
                  <img
                    src={URL.createObjectURL(file)}
                    alt="preview"
                    className="w-full h-24 object-cover border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 bg-black text-white w-6 h-6 flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notification.show}
        onClose={() => setNotification({ show: false, message: "", type: "success" })}
        message={notification.message}
        type={notification.type}
      />
    </div>
  );
}

export default EditProduct;
