import { useEffect, useState } from "react";
import axios from "axios";

function EditVariant({ id, onClose, onSuccess, getAuthHeaders }) {
  const [form, setForm] = useState({
    color: "",
    size: "",
    price: 0,
  });
  const [loading, setLoading] = useState(true);

  const handlingOnchange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    // Chỉ fetch nếu có ID
    if (!id) return;

    const fetchVariant = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `http://localhost:8080/variants/${id}`,
          getAuthHeaders()
        );
        setForm(res.data);
      } catch (err) {
        console.error("Error fetching variant:", err);
        onClose(); // Đóng modal nếu có lỗi
      } finally {
        setLoading(false);
      }
    };

    fetchVariant();
  }, [id, getAuthHeaders, onClose]);

  const handlingEdit = async (e) => {
    e.preventDefault();
    if (!form.color || !form.size || !form.price) {
      return;
    }

    try {
      await axios.put(
        `http://localhost:8080/variants/${id}`,
        form,
        getAuthHeaders()
      );
      onSuccess(); // Gọi hàm thành công để refresh danh sách và đóng modal
    } catch (err) {
      console.error("Error updating variant:", err);
      // Error will be handled by parent component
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
