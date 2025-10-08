import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AddProduct from "./AddProduct"; 
import EditProduct from "./EditProduct"; 

function Product() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchKeyword, setSearchKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 8; 

  const [isAddModalOpen, setIsAddModalOpen] = useState(false); 
  const [editProductId, setEditProductId] = useState(null);
  const isEditModalOpen = editProductId !== null;

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // ========== FETCH CATEGORIES ==========
  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:8080/categories", getAuthHeaders());
      const categoryOptions = [
        { id: 0, name: "Tất cả", nameValue: "all" },
        ...res.data.map(cat => ({
          ...cat,
          nameValue: cat.name
        }))
      ];
      setCategories(categoryOptions);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  }, [getAuthHeaders]);

  // ========== FETCH PRODUCTS ==========
  const fetchProductsByPage = useCallback(async (page, keyword, category) => {
    setLoading(true);
    try {
      let url = `http://localhost:8080/products/page?page=${page}&size=${pageSize}`;

      if (keyword.trim() !== "") {
        url += `&keyword=${encodeURIComponent(keyword)}`;
      }
      
      if (category && category !== "all") {
        url += `&category=${encodeURIComponent(category)}`;
      }

      const res = await axios.get(url, getAuthHeaders());
      
      setProducts(res.data.content);
      setTotalPages(res.data.totalPages);
      setCurrentPage(res.data.number);
    } catch (err) {
      console.error("Error fetching products:", err);
      setProducts([]);
      setTotalPages(0);
      setCurrentPage(0);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  // ========== HANDLERS ==========
  const handleSearch = () => {
    setCurrentPage(0);
    fetchProductsByPage(0, searchKeyword, selectedCategory);
  };

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setSelectedCategory(newCategory);
    setCurrentPage(0);
    fetchProductsByPage(0, searchKeyword, newCategory);
  };

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 0 && pageNumber < totalPages) {
      setCurrentPage(pageNumber);
      fetchProductsByPage(pageNumber, searchKeyword, selectedCategory);
    }
  };

  const handlingDelete = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này không?")) return;
    try {
      await axios.delete(`http://localhost:8080/products/${id}`, getAuthHeaders());

      if (products.length === 1 && currentPage > 0) {
        const newPage = currentPage - 1;
        setCurrentPage(newPage);
        fetchProductsByPage(newPage, searchKeyword, selectedCategory);
      } else {
        fetchProductsByPage(currentPage, searchKeyword, selectedCategory);
      }
      alert("Xóa sản phẩm thành công!");
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Có lỗi khi xóa sản phẩm.");
    }
  };

  const handleProductActionSuccess = () => {
      setIsAddModalOpen(false);
      setEditProductId(null);
      fetchProductsByPage(currentPage, searchKeyword, selectedCategory); 
  }

  const handleOpenEditModal = (id) => {
    setEditProductId(id);
  }

  // ========== PAGINATION HELPERS ==========
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(0, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(0, endPage - maxPagesToShow + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }
    return pageNumbers;
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProductsByPage(0, searchKeyword, selectedCategory);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pageNumbers = getPageNumbers();

  return (
    <div className="w-full">
      {/* 🎨 HEADER - Compact & Modern */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">Product Management</h1>
            <p className="text-sm text-gray-500">Quản lý sản phẩm của cửa hàng</p>
          </div>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
            onClick={() => setIsAddModalOpen(true)}
          >
            <span className="text-lg">+</span>
            <span>Tạo sản phẩm</span>
          </button>
        </div>
      </div>

      {/* 🔍 SEARCH AND FILTER - Compact Layout */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search Input */}
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearch();
              }}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all text-sm font-medium whitespace-nowrap"
              disabled={loading}
            >
              Tìm kiếm
            </button>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <label className="text-gray-700 font-medium text-sm whitespace-nowrap">Danh mục:</label>
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              disabled={loading}
            >
              {categories.map((cat) => (
                <option key={cat.nameValue} value={cat.nameValue}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {loading && (
          <div className="mt-3 flex items-center gap-2 text-blue-600 text-sm">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span>Đang tải dữ liệu...</span>
          </div>
        )}
      </div>

      {/* 📊 TABLE - Optimized & Compact */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {[
                  { label: "ID", width: "w-16" },
                  { label: "Ảnh", width: "w-20" },
                  { label: "SKU", width: "w-24" },
                  { label: "Tên sản phẩm", width: "w-48" },
                  { label: "Mô tả", width: "w-64" },
                  { label: "Giá", width: "w-28" },
                  { label: "Danh mục", width: "w-32" },
                  { label: "Size", width: "w-20" },
                  { label: "Màu", width: "w-24" },
                  { label: "SL", width: "w-16" },
                  { label: "Trạng thái", width: "w-28" },
                  { label: "Thao tác", width: "w-40" },
                ].map((header) => (
                  <th
                    key={header.label}
                    className={`${header.width} px-3 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="12" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                      <span className="text-gray-500 text-sm">Đang tải sản phẩm...</span>
                    </div>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="12" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">📦</span>
                      <p className="text-gray-500 font-medium">
                        {selectedCategory === "all" && searchKeyword === ""
                          ? "Chưa có sản phẩm nào"
                          : "Không tìm thấy sản phẩm phù hợp"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-3 py-3 text-sm text-gray-700 font-medium">{p.id}</td>

                    {/* Image - Smaller */}
                    <td className="px-3 py-3">
                      {p.urls && p.urls.length > 0 ? (
                        <a
                          href={`http://localhost:8080${p.urls[0]}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={`http://localhost:8080${p.urls[0]}`}
                            alt={p.name}
                            className="w-12 h-12 object-cover rounded-lg shadow-sm border hover:scale-110 transition-transform"
                          />
                        </a>
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-xs">N/A</div>
                      )}
                    </td>

                    <td className="px-3 py-3 text-xs text-gray-600">{p.stockKeepingUnit}</td>
                    <td className="px-3 py-3 text-sm font-medium text-gray-800">{p.name}</td>
                    <td className="px-3 py-3 text-xs text-gray-600">
                      <div className="line-clamp-2">{p.description}</div>
                    </td>
                    <td className="px-3 py-3 text-sm font-semibold text-gray-800 whitespace-nowrap">{p.price.toLocaleString()} ₫</td>
                    <td className="px-3 py-3 text-xs text-gray-600">{p.categoryName}</td>

                    {/* Size - Compact */}
                    <td className="px-3 py-3 text-xs">
                      {p.productVariants && p.productVariants.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {p.productVariants.map((v) => (
                            <span key={v.id} className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-700">{v.size}</span>
                          ))}
                        </div>
                      ) : (<span className="text-gray-400">-</span>)}
                    </td>

                    {/* Color - Compact */}
                    <td className="px-3 py-3 text-xs">
                      {p.productVariants && p.productVariants.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {p.productVariants.map((v) => (
                            <span key={v.id} className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded">{v.color}</span>
                          ))}
                        </div>
                      ) : (<span className="text-gray-400">-</span>)}
                    </td>

                    {/* Quantity - Compact */}
                    <td className="px-3 py-3 text-xs text-center">
                      {p.productVariants && p.productVariants.length > 0 ? (
                        <div className="space-y-1">
                          {p.productVariants.map((v) => (
                            <div key={v.id} className="font-medium">{v.stock?.quantity ?? 0}</div>
                          ))}
                        </div>
                      ) : (<span className="text-gray-400">0</span>)}
                    </td>

                    {/* Status - Smaller Badge */}
                    <td className="px-3 py-3">
                      {p.active ? (
                        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">Còn hàng</span>
                      ) : (
                        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700">Hết hàng</span>
                      )}
                    </td>

                    {/* Action - Compact Buttons */}
                    <td className="px-3 py-3">
                      <div className="flex gap-1.5">
                        <button
                          className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-medium"
                          onClick={() => handleOpenEditModal(p.id)}
                        >
                          Sửa
                        </button>
                        <button
                          className="px-3 py-1.5 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all font-medium"
                          onClick={() => handlingDelete(p.id)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 📄 PAGINATION - Compact & Modern */}
      {totalPages > 0 && (
        <div className="mt-4 bg-white rounded-xl shadow-sm p-3 border border-gray-100">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              Trang <span className="font-semibold">{currentPage + 1}</span> / <span className="font-semibold">{totalPages}</span>
            </p>
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 0 || loading}
                onClick={() => handlePageChange(currentPage - 1)}
                className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg disabled:opacity-40 hover:bg-gray-200 transition-all disabled:cursor-not-allowed"
              >
                ← Trước
              </button>
              
              {pageNumbers.map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-all font-medium
                    ${currentPage === page
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  disabled={loading}
                >
                  {page + 1}
                </button>
              ))}

              <button
                disabled={currentPage + 1 >= totalPages || loading}
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg disabled:opacity-40 hover:bg-gray-200 transition-all disabled:cursor-not-allowed"
              >
                Sau →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🎭 MODAL OVERLAY */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in"
          onClick={() => {
            setIsAddModalOpen(false); 
            setEditProductId(null);
          }}
        >
          {/* MODAL CONTAINER - Responsive & Modern */}
          <div 
            className="relative w-full max-w-6xl max-h-[95vh] bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 animate-slide-up"
            onClick={(e) => e.stopPropagation()} 
          >
            {/* Close Button */}
            <button
              onClick={() => {
                setIsAddModalOpen(false);
                setEditProductId(null);
              }}
              className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-all duration-200 text-gray-600 hover:text-gray-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Modal Content */}
            <div className="overflow-y-auto max-h-[95vh]">
              {isAddModalOpen && (
                <AddProduct 
                  onClose={() => setIsAddModalOpen(false)} 
                  onSuccess={handleProductActionSuccess} 
                />
              )}
              {isEditModalOpen && (
                <EditProduct 
                  productId={editProductId}
                  onClose={() => setEditProductId(null)}
                  onSuccess={handleProductActionSuccess} 
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom CSS for animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slide-up {
          from { 
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}

export default Product;