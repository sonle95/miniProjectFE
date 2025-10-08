// File EditProduct.js - FIXED VERSION
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 

function EditProduct({ productId, onClose, onSuccess }) {
  const navigate = useNavigate();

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
        const res = await axios.get(`http://localhost:8080/products/${productId}`, getAuthHeaders());
        
        console.log("📦 Product data from backend:", res.data); // DEBUG
        console.log("🖼️ Images structure:", res.data.images); // DEBUG
        console.log("🖼️ URLs structure:", res.data.urls); // DEBUG
        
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

        // ✅ FIX: Normalize image data structure
        let normalizedImages = [];
        
        if (res.data.images && Array.isArray(res.data.images)) {
          // Backend trả về array of objects: [{id: 1, url: "/path", ...}, ...]
          normalizedImages = res.data.images.map(img => ({
            id: img.id,
            url: img.url || img.imgUrl || "", // Fallback cho nhiều trường hợp
          }));
        } else if (res.data.urls && Array.isArray(res.data.urls)) {
          // Backend trả về array of strings: ["/path1", "/path2", ...]
          normalizedImages = res.data.urls.map((url, index) => ({
            id: `temp-${index}`, // Tạo ID tạm nếu không có
            url: url,
          }));
        }
        
        console.log("✅ Normalized images:", normalizedImages); // DEBUG
        setOldImages(normalizedImages);
      } catch (err) {
        console.error("Error fetching product:", err);
        alert("Không thể tải thông tin sản phẩm!");
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await axios.get("http://localhost:8080/categories", getAuthHeaders());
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

  // ✅ FIX: Validate imgId trước khi xóa
  const removeOldImage = (imgId) => {
    console.log("🗑️ Attempting to delete image with ID:", imgId); // DEBUG
    console.log("📋 Current oldImages:", oldImages); // DEBUG
    
    // Validate imgId
    if (!imgId || (typeof imgId === 'string' && imgId.startsWith('temp-'))) {
      alert("⚠️ Không thể xóa ảnh này (ID không hợp lệ). Vui lòng refresh trang.");
      return;
    }
    
    // Filter với validation
    const remainingImages = oldImages.filter((img) => {
      const shouldKeep = img.id !== imgId;
      console.log(`Image ${img.id}: ${shouldKeep ? 'KEEP' : 'DELETE'}`); // DEBUG
      return shouldKeep;
    });
    
    console.log("📋 Remaining images:", remainingImages); // DEBUG
    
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
      // ✅ Validate deleteIds trước khi gửi
      const validDeleteIds = deleteIds.filter(id => {
        const isValid = id != null && !String(id).startsWith('temp-');
        if (!isValid) {
          console.warn(`⚠️ Skipping invalid delete ID: ${id}`);
        }
        return isValid;
      });

      console.log("📤 Sending deleteImageIds:", validDeleteIds); // DEBUG

      const formData = new FormData();
      const productPayload = {
        ...form,
        deleteImageIds: validDeleteIds, // Dùng danh sách đã validate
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

      await axios.put(`http://localhost:8080/products/${productId}`, formData, config);

      alert("Sửa sản phẩm thành công!");
      if (onSuccess) onSuccess(); 
    } catch (err) {
      console.error("Error updating product:", err);
      console.error("Error response:", err.response?.data); // DEBUG
      alert("Có lỗi khi sửa sản phẩm! Vui lòng kiểm tra console.");
    }
  };

  // ==== JSX ====
  return (
    <div className="relative p-8"> 
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 text-3xl font-bold transition z-10"
      >
        &times;
      </button>

      <h1 className="text-2xl font-bold text-gray-800 mb-8">Sửa sản phẩm (ID: {productId})</h1>

      <div className="flex flex-col md:flex-row w-full max-w-6xl gap-8">
        {/* FORM PRODUCT */}
        <form className="bg-white shadow-lg rounded-xl p-6 flex-1 border border-gray-100" onSubmit={handlingEdit}>
          <div className="mb-4">
            <label className="block text-gray-700">SKU:</label>
            <input
              className="w-full p-2 border border-gray-300 rounded-lg"
              type="text"
              value={form.stockKeepingUnit}
              onChange={(e) => setForm({ ...form, stockKeepingUnit: e.target.value })}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Tên:</label>
            <input
              className="w-full p-2 border border-gray-300 rounded-lg"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Mô tả:</label>
            <input
              className="w-full p-2 border border-gray-300 rounded-lg"
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Giá:</label>
            <input
              className="w-full p-2 border border-gray-300 rounded-lg"
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: parseFloat(e.target.value) || 0 })
              }
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Danh mục:</label>
            <select
              className="w-full p-2 border border-gray-300 rounded-lg"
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
            <label className="text-gray-700">Active:</label>
            <input
              className="border border-gray-300 rounded-lg"
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
          </div>

          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition mt-4"
            type="submit"
          >
            Cập nhật sản phẩm
          </button>
          
          <button
            type="button"
            onClick={onClose}
            className="ml-4 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition mt-4"
          >
            Đóng
          </button>
        </form>

        {/* FORM VARIANTS & IMAGES */}
        <div className="bg-white shadow-lg rounded-xl p-6 flex-1 border border-gray-100">
          <h3 className="text-xl font-bold mb-4">Variants</h3>
          
          {form.productVariants.map((variant, i) => (
            <div className="mb-4 border-b pb-4" key={i}>
              <label className="block text-gray-700">Color:</label>
              <input
                className="w-full p-2 border border-gray-300 rounded-lg"
                type="text"
                value={variant.color}
                onChange={(e) => handleVariantChange(i, "color", e.target.value)}
              />

              <label className="block text-gray-700">Size:</label>
              <input
                className="w-full p-2 border border-gray-300 rounded-lg"
                type="text"
                value={variant.size}
                onChange={(e) => handleVariantChange(i, "size", e.target.value)}
              />

              <label className="block text-gray-700">Price:</label>
              <input
                className="w-full p-2 border border-gray-300 rounded-lg"
                type="number"
                step="0.01"
                value={variant.price}
                onChange={(e) =>
                  handleVariantChange(i, "price", parseFloat(e.target.value) || 0)
                }
              />

              <label className="block text-gray-700">Quantity:</label>
              <input
                className="w-full p-2 border border-gray-300 rounded-lg"
                type="number"
                value={variant.stock.quantity}
                onChange={(e) =>
                  handleStockChange(i, "quantity", parseInt(e.target.value) || 0)
                }
              />

              <label className="block text-gray-700">Warehouse Code:</label>
              <input
                className="w-full p-2 border border-gray-300 rounded-lg"
                type="text"
                value={variant.stock.warehouseCode}
                onChange={(e) => handleStockChange(i, "warehouseCode", e.target.value)}
              />
            </div>
          ))}

          {/* ✅ FIX: Improved image display with better error handling */}
          <div className="mb-4">
            <h3 className="font-bold">Ảnh cũ:</h3>
            <div className="flex gap-2 flex-wrap">
              {oldImages.length === 0 && <p className="text-gray-500">Không có ảnh nào</p>}
              {oldImages.map((img, index) => {
                const imageUrl = `http://localhost:8080${img.url}`;
                console.log(`Rendering image ${img.id}:`, imageUrl); // DEBUG
                
                return (
                  <div key={img.id || index} className="relative">
                    <img
                      src={imageUrl}
                      alt="product"
                      className="w-20 h-20 object-cover rounded border"
                      onError={(e) => {
                        console.error(`Failed to load image: ${imageUrl}`);
                        e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect fill="%23ddd"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999">No Image</text></svg>';
                      }}
                    />
                    <button
                      type="button"
                      className="absolute top-0 right-0 bg-red-500 text-white rounded-full px-1"
                      onClick={() => removeOldImage(img.id)}
                      title={`Delete image ID: ${img.id}`}
                    >
                      ❌
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upload ảnh mới */}
          <div className="mb-4">
            <label className="block text-gray-700">Thêm ảnh mới:</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="w-full border border-gray-300 rounded-lg p-2"
            />
          </div>

          {files.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mt-4">
              {files.map((file, index) => (
                <div key={index} className="relative">
                  <img
                    src={URL.createObjectURL(file)}
                    alt="preview"
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 text-xs"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition w-full mt-4"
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
        </div>
      </div>
    </div>
  );
}

export default EditProduct;