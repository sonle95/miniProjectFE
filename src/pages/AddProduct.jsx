import axios from "axios";
import { useState, useEffect } from "react";
// 💡 Bỏ useNavigate, thay bằng props onClose/onSuccess

// function AddProduct() { (Sửa thành nhận props)
function AddProduct({ onClose, onSuccess }) {
  // Bỏ useNavigate, giữ lại getAuthHeaders
  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };
  const [form, setForm] = useState({
    stockKeepingUnit: "",
    name: "",
    description: "",
    price: 0,
    active: true,
    categoryId: "",
    productVariants: [
      {
        color: "",
        size: "",
        price: 0,
        stock: { quantity: 0, warehouseCode: "" },
      },
    ],
  });

  const [files, setFiles] = useState([]);
  const [categories, setCategories] = useState([]);

  // ==== FETCH CATEGORIES (Giữ nguyên) ====
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("http://localhost:8080/categories", getAuthHeaders());
        setCategories(res.data);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  // ==== HANDLE FILE (Giữ nguyên) ====
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...selectedFiles]);
  };

  const handleRemoveImage = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  // ==== HANDLE VARIANT CHANGE (Giữ nguyên) ====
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

  // ==== HANDLE SUBMIT (Sửa đổi để gọi onSuccess) ====
  const handlingAdd = async (e) => {
    e.preventDefault();

    if (!form.stockKeepingUnit || !form.name || !form.price || !form.categoryId) {
      alert("Vui lòng nhập đầy đủ SKU, Name, Price, Category!");
      return;
    }

    try {
      const formData = new FormData();
      formData.append(
        "product",
        new Blob([JSON.stringify(form)], { type: "application/json" })
      );

      files.forEach((file) => {
        formData.append("files", file);
      });

      const config = {
        headers: {
          ...getAuthHeaders().headers,
          "Content-Type": "multipart/form-data",
        },
      };

      await axios.post("http://localhost:8080/products", formData, config);

      alert("Thêm sản phẩm thành công!");
      // 💡 GỌI onSuccess ĐỂ ĐÓNG MODAL VÀ REFRESH TRANG PRODUCT
      onSuccess(); 
    } catch (err) {
      console.error("Error creating product:", err);
      alert("Có lỗi khi thêm sản phẩm!");
    }
  };

  // ==== JSX (Sửa CSS để làm nội dung Modal) ====
  return (
    // 💡 Loại bỏ các class định vị toàn màn hình như min-h-screen, bg-gradient...
    <div className="p-8 w-full"> 
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h1 className="text-3xl font-bold text-gray-800">Thêm Sản Phẩm Mới</h1>
        {/* Nút đóng Modal */}
        <button
            onClick={onClose}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition"
        >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>
      
      {/* 💡 Sửa layout chính: Loại bỏ w-full max-w-6xl và bg-white. Đã được đặt ở component Product */}
      <div className="flex flex-col lg:flex-row w-full gap-8">
        
        {/* FORM PRODUCT (Col 1) */}
        <form className="bg-white rounded-xl flex-1 border border-gray-100 p-6 shadow-sm" onSubmit={handlingAdd}>
            <h3 className="text-xl font-bold mb-4 text-indigo-700 border-b pb-2">Thông tin chung</h3>
          <div className="mb-4">
            <label className="block text-gray-700 font-medium">SKU:</label>
            <input
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              type="text"
              value={form.stockKeepingUnit}
              onChange={(e) => setForm({ ...form, stockKeepingUnit: e.target.value })}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 font-medium">Tên:</label>
            <input
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 font-medium">Mô tả:</label>
            <textarea
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            ></textarea>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 font-medium">Giá:</label>
            <input
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: parseFloat(e.target.value) || 0 })
              }
            />
          </div>

          {/* CATEGORY DROPDOWN */}
          <div className="mb-4">
            <label className="block text-gray-700 font-medium">Danh mục:</label>
            <select
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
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

          <div className="mb-4 flex items-center gap-2">
            <input
              id="active-checkbox"
              className="border border-gray-300 rounded focus:ring-indigo-500 h-4 w-4 text-indigo-600"
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            <label htmlFor="active-checkbox" className="text-gray-700 font-medium">Active (Hiển thị):</label>
          </div>

          <button
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 transition mt-6 font-semibold"
            type="submit"
          >
            Lưu & Thêm Sản Phẩm
          </button>
        </form>

        {/* FORM VARIANTS (Col 2) */}
        <div className="bg-white rounded-xl flex-1 border border-gray-100 p-6 shadow-sm">
          <h3 className="text-xl font-bold mb-4 text-indigo-700 border-b pb-2">Variants & Tồn kho</h3>

          {form.productVariants.map((variant, i) => (
            <div className="mb-4 border border-gray-200 rounded-lg p-3 relative" key={i}>
                <h4 className="text-md font-semibold text-gray-800 mb-2">Variant #{i + 1}</h4>
                {i > 0 && (
                    <button
                        type="button"
                        onClick={() => {
                            setForm({ 
                                ...form, 
                                productVariants: form.productVariants.filter((_, index) => index !== i) 
                            });
                        }}
                        className="absolute top-2 right-2 text-red-500 hover:text-red-700 transition"
                        title="Xóa Variant"
                    >
                        ✕
                    </button>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-gray-700 text-sm">Color:</label>
                        <input
                            className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                            type="text"
                            value={variant.color}
                            onChange={(e) => handleVariantChange(i, "color", e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm">Size:</label>
                        <input
                            className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                            type="text"
                            value={variant.size}
                            onChange={(e) => handleVariantChange(i, "size", e.target.value)}
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-gray-700 text-sm">Price (Variant):</label>
                        <input
                            className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                            type="number"
                            step="0.01"
                            value={variant.price}
                            onChange={(e) =>
                                handleVariantChange(i, "price", parseFloat(e.target.value) || 0)
                            }
                        />
                    </div>
                </div>

                {/* STOCK */}
                <div className="mt-3 p-3 bg-gray-50 rounded-lg border">
                    <h5 className="text-sm font-semibold mb-2">Thông tin kho</h5>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-700 text-sm">Quantity:</label>
                            <input
                                className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                                type="number"
                                value={variant.stock.quantity}
                                onChange={(e) =>
                                    handleStockChange(i, "quantity", parseInt(e.target.value) || 0)
                                }
                            />
                        </div>
                        <div>
                            <label className="block text-gray-700 text-sm">Warehouse Code:</label>
                            <input
                                className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                                type="text"
                                value={variant.stock.warehouseCode}
                                onChange={(e) => handleStockChange(i, "warehouseCode", e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>
          ))}

          <button
            className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition w-full mt-4 font-semibold"
            type="button"
            onClick={() =>
              setForm({
                ...form,
                productVariants: [
                  ...form.productVariants,
                  {
                    color: "",
                    size: "",
                    price: 0,
                    stock: { quantity: 0, warehouseCode: "" },
                  },
                ],
              })
            }
          >
            + Thêm Variant
          </button>
        </div>
        
        {/* IMAGE UPLOAD (Col 3) */}
        <div className="bg-white rounded-xl lg:w-1/3 border border-gray-100 p-6 shadow-sm">
            <h3 className="text-xl font-bold mb-4 text-indigo-700 border-b pb-2">Ảnh Sản Phẩm</h3>
            <div className="mb-4">
                <label className="block text-gray-700 font-medium">Tải lên ảnh:</label>
                <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full border border-gray-300 rounded-lg p-2 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
            </div>

            {files.length > 0 && (
                <div className="grid grid-cols-2 gap-4 mt-4 max-h-64 overflow-y-auto pr-2">
                    {files.map((file, index) => (
                        <div key={index} className="relative">
                            <img
                                src={URL.createObjectURL(file)}
                                alt="preview"
                                className="w-full h-24 object-cover rounded-lg border shadow-sm"
                            />
                            <button
                                type="button"
                                onClick={() => handleRemoveImage(index)}
                                className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-0.5 text-xs h-5 w-5 flex items-center justify-center transition"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}

export default AddProduct;