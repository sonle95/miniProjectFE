// EditVariant.jsx (Đã chỉnh sửa)

import  { useEffect, useState } from "react"
import axios from "axios"
// Bỏ import { useNavigate, useParams } from "react-router-dom"

// 💡 Nhận props id, onClose, onSuccess, và getAuthHeaders
function EditVariant({ id, onClose, onSuccess, getAuthHeaders }) {

    // Bỏ const navigate = useNavigate() và const { id } = useParams()
    const [form, setForm] = useState({
        color: "",
        size: "",
        price: 0
    })

    const handlingOnchange = (e) => {
        setForm({...form, [e.target.name]: e.target.value})
    }

    useEffect(() => {
        // Chỉ fetch nếu có ID
        if (!id) return; 

        const fetchVariant = async () => {
            try {
                // 💡 Thêm Auth Headers
                const res = await axios.get(`http://localhost:8080/variants/${id}`, getAuthHeaders())
                setForm(res.data)
            } catch (err) {
                console.error("Error fetching variant:", err)
            }
        }
    
        fetchVariant()
    }, [id, getAuthHeaders]) // Thêm getAuthHeaders vào dependency

    const handlingEdit = async (e) => {
        e.preventDefault()
        if (!form.color || !form.size || !form.price) {
          alert("Vui lòng nhập đầy đủ thông tin!")
          return
        }
    
        try {
          // 💡 Thêm Auth Headers
          await axios.put(`http://localhost:8080/variants/${id}`, form, getAuthHeaders())
          alert("Sửa variant thành công!")
          onSuccess() // Gọi hàm thành công để refresh danh sách và đóng modal
        } catch (err) {
          console.error("Error updating variant:", err)
          alert("Có lỗi khi sửa variant!")
        }
      }

    // Loại bỏ CSS định vị toàn màn hình vì đã có VariantModal
    return(
        // <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-white to-indigo-50 px-6 py-8"> // Bỏ
        <div className="w-full"> {/* Thay thế bằng w-full */}
          <div className="w-full max-w-md mx-auto"> {/* Thay thế: Bỏ bg-white, rounded-2xl, shadow-lg, p-8 vì đã nằm trong VariantModal */}
            {/* Header */}
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              Edit Variant (ID: {id})
            </h2>

            {/* Form */}
            <form className="space-y-5" onSubmit={handlingEdit}>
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
                  name="color"
                  value={form.color}
                  onChange={handlingOnchange}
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
                  name="size"
                  value={form.size}
                  onChange={handlingOnchange}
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
                  name="price"
                  value={form.price}
                  onChange={handlingOnchange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                  placeholder="Enter price..."
                />
              </div>

              {/* Action buttons */}
              <div className="flex justify-between items-center pt-4">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                  onClick={onClose} // Thay vì navigate(-1)
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-lg shadow transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>

    )
}

export default EditVariant