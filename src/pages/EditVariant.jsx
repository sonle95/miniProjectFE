import { useEffect, useState } from "react";
import axios from "axios";

import { API_BASE_URL } from '../config/api';
function EditVariant({ id, onClose, onSuccess, getAuthHeaders }) {
  const [form, setForm] = useState({
    productId: "",
    color: "",
    size: "",
    price: 0,
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const handlingOnchange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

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

  // Fetch variant data
  useEffect(() => {
    if (!id) return;

    const fetchVariant = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${API_BASE_URL}/variants/${id}`,
          getAuthHeaders()
        );
        setForm(res.data);
      } catch (err) {
        console.error("Error fetching variant:", err);
        onClose();
      } finally {
        setLoading(false);
      }
    };

    fetchVariant();
  }, [id, getAuthHeaders, onClose]);

  const handlingEdit = async (e) => {
    e.preventDefault();
    if (!form.productId || !form.color || !form.size || !form.price) {
      return;
    }

    try {
      await axios.put(
        `${API_BASE_URL}/variants/${id}`,
        form,
        getAuthHeaders()
      );
      onSuccess();
    } catch (err) {
      console.error("Error updating variant:", err);
      alert(err.response?.data?.message || "Có lỗi khi cập nhật biến thể!");
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-light tracking-tight mb-2">
          Sửa biến thể (ID: {id})
        </h2>
        <div className="w-20 h-px bg-black"></div>
      </div>

      {/* Form */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-1 h-12 bg-black animate-pulse"></div>
            <span className="text-xs tracking-wider text-gray-500 uppercase">
              Đang tải...
            </span>
          </div>
        </div>
      ) : (
        <form className="space-y-6 max-w-lg" onSubmit={handlingEdit}>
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
                onChange={handlingOnchange}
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
              name="color"
              value={form.color}
              onChange={handlingOnchange}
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
              name="size"
              value={form.size}
              onChange={handlingOnchange}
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
              name="price"
              value={form.price}
              onChange={handlingOnchange}
              className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              placeholder="Nhập giá..."
              step="0.01"
              required
            />
          </div>

          {/* Action buttons */}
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
              Cập nhật
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default EditVariant;
