import axios from "axios";
import { useEffect, useState, useCallback } from "react";

// EditStock sẽ nhận stockId, onClose, và onSuccess từ component cha (Stock.jsx)
function EditStock({ stockId, onClose, onSuccess }) {
  // Nếu không có ID thì không hiển thị form
  if (!stockId) return null; 

  const [form, setForm] = useState({
    quantity: "",
    warehouseCode: "",
    productVariantId: "",
  });
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);

  // HÀM LẤY AUTH HEADERS
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // TỔNG HỢP FETCH DATA (Stock + Variants)
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Fetch Variants
        const variantsRes = await axios.get("http://localhost:8080/variants", getAuthHeaders());
        setVariants(variantsRes.data);

        // 2. Fetch Stock Data
        const stockRes = await axios.get(`http://localhost:8080/stocks/${stockId}`, getAuthHeaders());
        setForm({
          quantity: stockRes.data.quantity,
          warehouseCode: stockRes.data.warehouseCode,
          productVariantId: stockRes.data.productVariantId.toString(), // Chuyển sang string cho select
        });

      } catch (error) {
        console.error("Error fetching data:", error);
        alert("Có lỗi khi tải dữ liệu stock hoặc variants.");
        onClose(); // Đóng modal nếu có lỗi
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [stockId, getAuthHeaders, onClose]);

  // HÀM XỬ LÝ CẬP NHẬT
  const handlingUpdate = async (e) => {
    e.preventDefault();
    if (!form.quantity || !form.warehouseCode || !form.productVariantId) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    // Đảm bảo quantity và productVariantId là số trước khi gửi
    const payload = {
      quantity: parseInt(form.quantity),
      warehouseCode: form.warehouseCode,
      productVariantId: parseInt(form.productVariantId),
    };

    try {
      await axios.put(`http://localhost:8080/stocks/${stockId}`, payload, getAuthHeaders());
      alert("Cập nhật stock thành công!");
      // GỌI onSuccess để refresh list và đóng modal
      onSuccess(); 
    } catch (error) {
      console.error("Error updating stock:", error);
      alert("Có lỗi khi cập nhật stock! Vui lòng kiểm tra console.");
    }
  };

  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-3xl font-bold text-gray-800">Sửa Stock (ID: {stockId})</h2>
        <button
          onClick={onClose} // Nút đóng
          className="text-gray-500 hover:text-gray-800 transition p-2 rounded-full hover:bg-gray-100"
          aria-label="Close"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>
      
      {/* FORM CONTENT */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <form className="space-y-5 max-w-lg mx-auto" onSubmit={handlingUpdate}>
          {/* Quantity */}
          <div className="flex flex-col">
            <label className="mb-1 text-gray-700 font-medium">Quantity</label>
            <input
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
              type="number"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              required
            />
          </div>

          {/* Warehouse Code */}
          <div className="flex flex-col">
            <label className="mb-1 text-gray-700 font-medium">Warehouse Code</label>
            <input
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
              type="text"
              value={form.warehouseCode}
              onChange={(e) => setForm({ ...form, warehouseCode: e.target.value })}
              required
            />
          </div>

          {/* Product Variant (dropdown) */}
          <div className="flex flex-col">
            <label className="mb-1 text-gray-700 font-medium">Product Variant</label>
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
              value={form.productVariantId}
              onChange={(e) =>
                setForm({ ...form, productVariantId: e.target.value })
              }
              required
            >
              <option value="">-- Chọn variant --</option>
              {variants.map((v) => (
                <option key={v.id} value={v.id.toString()}>
                  {v.productName} - {v.color} / {v.size} (ID: {v.id})
                </option>
              ))}
            </select>
          </div>

          {/* Submit button */}
          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition"
            >
              Cập nhật Stock
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default EditStock;