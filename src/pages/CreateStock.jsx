import axios from "axios";
import { useEffect, useState, useCallback } from "react";

import { API_BASE_URL } from '../config/api';
function CreateStock({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    quantity: "",
    warehouseCode: "",
    productVariantId: "",
  });
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(false);

  // HÀM LẤY AUTH HEADERS
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // fetch danh sách variants
  useEffect(() => {
    const fetchVariants = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE_URL}/variants`, getAuthHeaders());
        setVariants(res.data);
      } catch (error) {
        console.error("Error fetching variants:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchVariants();
  }, [getAuthHeaders]);

  const handlingCreate = async (e) => {
    e.preventDefault();
    if (!form.quantity || !form.warehouseCode || !form.productVariantId) {
      return;
    }

    // Chuyển đổi kiểu dữ liệu trước khi gửi
    const payload = {
      ...form,
      quantity: parseInt(form.quantity),
      productVariantId: parseInt(form.productVariantId),
    };

    try {
      await axios.post(`${API_BASE_URL}/stocks`, payload, getAuthHeaders());
      onSuccess();
    } catch (error) {
      console.error("Error creating stock:", error);
      // Error will be handled by parent component
    }
  };

  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-light tracking-tight mb-2">Tạo kho hàng mới</h1>
          <div className="w-20 h-px bg-black"></div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-black text-2xl transition"
        >
          ×
        </button>
      </div>

      {/* FORM CONTENT */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-1 h-12 bg-black animate-pulse"></div>
            <span className="text-xs tracking-wider text-gray-500 uppercase">
              Đang tải variants...
            </span>
          </div>
        </div>
      ) : (
        <form className="space-y-6 max-w-lg" onSubmit={handlingCreate}>
          {/* Quantity */}
          <div className="flex flex-col">
            <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
              Số lượng
            </label>
            <input
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              type="number"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              required
              min="0"
            />
          </div>

          {/* Warehouse Code */}
          <div className="flex flex-col">
            <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
              Mã kho
            </label>
            <input
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              type="text"
              value={form.warehouseCode}
              onChange={(e) => setForm({ ...form, warehouseCode: e.target.value })}
              required
            />
          </div>

          {/* Product Variant (dropdown) */}
          <div className="flex flex-col">
            <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
              Product Variant
            </label>
            <select
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              value={form.productVariantId}
              onChange={(e) => setForm({ ...form, productVariantId: e.target.value })}
              required
            >
              <option value="">-- Chọn variant --</option>
              {variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.productName} - {v.color} / {v.size} (ID: {v.id})
                </option>
              ))}
            </select>
          </div>

          {/* Submit button */}
          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
              Tạo kho hàng
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default CreateStock;
