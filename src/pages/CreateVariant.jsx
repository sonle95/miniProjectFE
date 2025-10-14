import { useState, useEffect } from "react";
import axios from "axios";

import { API_BASE_URL } from '../config/api';
function CreateVariant({ onClose, onSuccess, getAuthHeaders }) {
  const [form, setForm] = useState({
    productId: "",
    color: "",
    size: "",
    price: "",
  });
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Fetch products list
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/products`, getAuthHeaders());
        setProducts(res.data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, [getAuthHeaders]);

  const handlingCreate = async (e) => {
    e.preventDefault();
    if (!form.productId || !form.color || !form.size || !form.price) {
      return;
    }
    try {
      await axios.post(`${API_BASE_URL}/variants`, form, getAuthHeaders());
      onSuccess();
    } catch (error) {
      console.error("Error creating variant:", error);
      alert(error.response?.data?.message || "Có lỗi khi tạo biến thể!");
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-light tracking-tight mb-2">Tạo biến thể mới</h2>
        <div className="w-20 h-px bg-black"></div>
      </div>

      {/* Form */}
      <form className="flex flex-col gap-6 max-w-lg" onSubmit={handlingCreate}>
        {/* Product Selection */}
        <div>
          <label
            htmlFor="productId"
            className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2"
          >
            Sản phẩm *
          </label>
          {loadingProducts ? (
            <div className="h-12 border border-gray-300 flex items-center justify-center">
              <span className="text-xs text-gray-500">Đang tải sản phẩm...</span>
            </div>
          ) : (
            <select
              id="productId"
              name="productId"
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              required
            >
              <option value="">-- Chọn sản phẩm --</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} (ID: {product.id})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Color */}
        <div>
          <label
            htmlFor="color"
            className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2"
          >
            Màu sắc
          </label>
          <input
            type="text"
            id="color"
            name="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
            placeholder="Nhập màu sắc..."
            required
          />
        </div>

        {/* Size */}
        <div>
          <label
            htmlFor="size"
            className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2"
          >
            Kích thước
          </label>
          <input
            type="text"
            id="size"
            name="size"
            value={form.size}
            onChange={(e) => setForm({ ...form, size: e.target.value })}
            className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
            placeholder="Nhập kích thước..."
            required
          />
        </div>

        {/* Price */}
        <div>
          <label
            htmlFor="price"
            className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2"
          >
            Giá
          </label>
          <input
            type="number"
            id="price"
            name="price"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
            placeholder="Nhập giá..."
            step="0.01"
            required
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            className="flex-1 h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
            onClick={onClose}
          >
            Hủy
          </button>
          <button
            type="submit"
            className="flex-1 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
          >
            Tạo biến thể
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateVariant;
