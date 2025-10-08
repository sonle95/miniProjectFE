import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import CreateVariant from "./CreateVariant";
import EditVariant from "./EditVariant";

function Variant() {
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(false);

  // ========== PAGINATION & SORT STATES ==========
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [sortDir, setSortDir] = useState("desc");
  const pageSize = 8;

  // ========== STATE CHO MODAL ==========
  const [isAddModalOpen, setIsAddModalOpen] = useState(false); 
  const [editVariantId, setEditVariantId] = useState(null);
  const isEditModalOpen = editVariantId !== null;

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // ========== FETCH VARIANTS ==========
  const fetchVariants = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:8080/variants/page?page=${page}&size=${pageSize}&sortDir=${sortDir}`,
        getAuthHeaders()
      );
      
      // Xử lý response pagination
      if (res.data.content) {
        setVariants(res.data.content);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
      } else {
        setVariants(res.data);
        setTotalPages(1);
        setTotalElements(res.data.length);
      }
    } catch (err) {
      console.error("Error fetching variants:", err);
      setVariants([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, sortDir, getAuthHeaders]);

  useEffect(() => {
    fetchVariants();
  }, [fetchVariants]);

  // ========== HANDLERS ==========
  const handleVariantActionSuccess = () => {
    setIsAddModalOpen(false);
    setEditVariantId(null);
    fetchVariants(); 
  };

  const handleSortChange = (newSortDir) => {
    setSortDir(newSortDir);
    setPage(0); // Reset về trang đầu khi thay đổi sort
  };

  const handlingDelete = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa biến thể này không?")) return;
    try {
      await axios.delete(`http://localhost:8080/variants/${id}`, getAuthHeaders());
      alert("Xóa biến thể thành công!");
      
      // Nếu xóa item cuối cùng của trang và không phải trang đầu, quay về trang trước
      if (variants.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        fetchVariants();
      }
    } catch (error) {
      console.error("Error deleting variant:", error);
      alert("Có lỗi khi xóa biến thể.");
    }
  };

  const handlingEdit = (id) => {
    setEditVariantId(id);
  };

  const handlingCreate = () => {
    setIsAddModalOpen(true);
  };

  // ========== PAGINATION HANDLERS ==========
  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    let startPage = Math.max(0, page - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisible - 1);
    
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(0, endPage - maxVisible + 1);
    }

    if (startPage > 0) {
      pages.push(
        <button
          key={0}
          onClick={() => handlePageChange(0)}
          className="px-3 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
        >
          1
        </button>
      );
      if (startPage > 1) {
        pages.push(
          <span key="start-ellipsis" className="px-2 text-gray-400">...</span>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-2 text-sm rounded-lg transition-all ${
            page === i
              ? "bg-blue-600 text-white font-semibold shadow-sm"
              : "border border-gray-300 hover:bg-gray-50"
          }`}
        >
          {i + 1}
        </button>
      );
    }

    if (endPage < totalPages - 1) {
      if (endPage < totalPages - 2) {
        pages.push(
          <span key="end-ellipsis" className="px-2 text-gray-400">...</span>
        );
      }
      pages.push(
        <button
          key={totalPages - 1}
          onClick={() => handlePageChange(totalPages - 1)}
          className="px-3 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="w-full min-h-screen">
      {/* HEADER */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">Product Variants Management</h1>
            <p className="text-sm text-gray-500">
              Quản lý biến thể sản phẩm · Tổng: {totalElements} biến thể
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
              </svg>
              <select
                value={sortDir}
                onChange={(e) => handleSortChange(e.target.value)}
                className="bg-transparent text-sm text-gray-700 font-medium focus:outline-none cursor-pointer"
              >
                <option value="desc">Tồn kho giảm dần</option>
                <option value="asc">Tồn kho tăng dần</option>
              </select>
            </div>

            {/* Add Button */}
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
              onClick={handlingCreate}
            >
              <span className="text-lg">+</span>
              <span>Tạo biến thể</span>
            </button>
          </div>
        </div>
      </div>
    
      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {[
                  { label: "ID", width: "w-16" },
                  { label: "Sản phẩm", width: "w-48" },
                  { label: "Màu sắc", width: "w-32" },
                  { label: "Kích thước", width: "w-24" },
                  { label: "Giá", width: "w-32" },
                  { label: "Tồn kho", width: "w-40" },
                  { label: "Thao tác", width: "w-40" },
                ].map((header) => (
                  <th
                    key={header.label}
                    className={`${header.width} px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                      <span className="text-gray-500 text-sm">Đang tải biến thể...</span>
                    </div>
                  </td>
                </tr>
              ) : variants.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">🎨</span>
                      <p className="text-gray-500 font-medium">Chưa có biến thể sản phẩm nào</p>
                    </div>
                  </td>
                </tr>
              ) : (
                variants.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 text-sm text-gray-700 font-medium">{item.id}</td>
                    <td className="px-4 py-4 text-sm">
                      <div className="font-medium text-gray-800">{item.productName}</div>
                      <div className="text-xs text-gray-500">ID: {item.productId}</div>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {item.color}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {item.size}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-800">
                      ${item.price.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      {item.stock ? (
                        <div>
                          <span className={`font-semibold ${item.stock.quantity > 0 ? 'text-green-600' : 'text-red-500'}`}>
                            {item.stock.quantity} sản phẩm
                          </span>
                          <div className="text-xs text-gray-500 mt-1">
                            Kho: {item.stock.warehouseCode}
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-600">
                          Chưa có kho
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <button
                          className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-medium"
                          onClick={() => handlingEdit(item.id)}
                        >
                          Sửa
                        </button>
                        <button
                          className="px-3 py-1.5 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all font-medium"
                          onClick={() => handlingDelete(item.id)}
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

        {/* PAGINATION */}
        {!loading && variants.length > 0 && totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600">
                Trang <span className="font-semibold">{page + 1}</span> trên{" "}
                <span className="font-semibold">{totalPages}</span>
                <span className="mx-2">·</span>
                Hiển thị <span className="font-semibold">{variants.length}</span> / {totalElements} biến thể
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 0}
                  className={`px-3 py-2 text-sm rounded-lg border transition-all flex items-center gap-1 ${
                    page === 0
                      ? "border-gray-200 text-gray-400 cursor-not-allowed"
                      : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span className="hidden sm:inline">Trước</span>
                </button>

                <div className="flex items-center gap-1">
                  {renderPageNumbers()}
                </div>

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages - 1}
                  className={`px-3 py-2 text-sm rounded-lg border transition-all flex items-center gap-1 ${
                    page === totalPages - 1
                      ? "border-gray-200 text-gray-400 cursor-not-allowed"
                      : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span className="hidden sm:inline">Sau</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL OVERLAY */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in"
          onClick={() => {
            setIsAddModalOpen(false);
            setEditVariantId(null);
          }}
        >
          <div 
            className="relative w-full max-w-3xl max-h-[92vh] bg-white rounded-3xl shadow-xl overflow-hidden transform transition-all duration-300 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setIsAddModalOpen(false);
                setEditVariantId(null);
              }}
              className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-all duration-200 text-gray-600 hover:text-gray-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="overflow-y-auto max-h-[92vh] px-8 py-6"> 
              {isAddModalOpen && (
                <CreateVariant 
                  onSuccess={handleVariantActionSuccess} 
                  onClose={() => setIsAddModalOpen(false)}
                  getAuthHeaders={getAuthHeaders}
                />
              )}
              {isEditModalOpen && (
                <EditVariant
                  id={editVariantId}
                  onSuccess={handleVariantActionSuccess}
                  onClose={() => setEditVariantId(null)}
                  getAuthHeaders={getAuthHeaders}
                />
              )}
            </div>
          </div>
        </div>
      )}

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
      `}</style>
    </div>
  );
}

export default Variant;