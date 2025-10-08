// CreateVariant.jsx (Đã chỉnh sửa)

import { useState } from "react"
import axios from "axios"
// Bỏ import { useNavigate } from "react-router-dom"

// 💡 Nhận props onClose, onSuccess, và getAuthHeaders
function CreateVariant({ onClose, onSuccess, getAuthHeaders }) {

    // Bỏ const navigate = useNavigate()
    const [form, setForm] = useState({
        color: "",
        size: "",
        price: "" // Đặt là "" để placeholder hoạt động tốt hơn
    })

    const handlingCreate = async (e) => {
        e.preventDefault()
        if (!form.color || !form.size || !form.price) {
            alert("Vui lòng nhập đầy đủ thông tin")
            return
        }
        try {
            // 💡 Thêm Auth Headers
            await axios.post("http://localhost:8080/variants", form, getAuthHeaders())
            alert("Tạo variant thành công")
            onSuccess() // Gọi hàm thành công để refresh danh sách và đóng modal
        } catch (error) {
            console.error("Error creating variant:", error)
            alert("Có lỗi khi tạo variant")
        }
    }

    // Loại bỏ CSS định vị toàn màn hình vì đã có VariantModal
    return (
        // <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-white to-indigo-50 px-4 py-8"> // Bỏ
        <div className="w-full"> {/* Thay thế bằng w-full */}
          <div className="w-full max-w-md mx-auto"> {/* Thay thế: Bỏ bg-white, rounded-2xl, shadow-lg, p-8 vì đã nằm trong VariantModal */}
            {/* Header */}
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              Create Variant
            </h2>

            {/* Form */}
            <form className="flex flex-col gap-5" onSubmit={handlingCreate}>
              {/* Color (Giữ nguyên) */}
              <div>
                <label
                  htmlFor="color"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Color
                </label>
                <input
                  type="text"
                  id="color"
                  name="color"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                  placeholder="Enter color..."
                />
              </div>

              {/* Size (Giữ nguyên) */}
              <div>
                <label
                  htmlFor="size"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Size
                </label>
                <input
                  type="text"
                  id="size"
                  name="size"
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                  placeholder="Enter size..."
                />
              </div>

              {/* Price (Giữ nguyên) */}
              <div>
                <label
                  htmlFor="price"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Price
                </label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                  placeholder="Enter price..."
                />
              </div>

              {/* Submit button */}
              <div className="flex justify-between items-center pt-4">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                  onClick={onClose} // Thêm button Cancel/Close
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-lg shadow transition"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
    )
}
export default CreateVariant