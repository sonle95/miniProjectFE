import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import CreateStock from "./CreateStock";
import EditStock from "./EditStock";

function Stock() {  
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [sortDir, setSortDir] = useState("desc");

  // ========== STATE CHO MODAL ==========
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editStockId, setEditStockId] = useState(null); 
  const isEditModalOpen = editStockId !== null;
  const pageSize = 8;

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // ========== FETCH STOCKS ==========
  const fetchStocks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:8080/stocks/page?page=${page}&size=${pageSize}&sortDir=${sortDir}`, 
        getAuthHeaders()
      );
      
      // Xử lý response có thể là { content: [], totalPages: ..., totalElements: ... }
      // hoặc trực tiếp là array
      if (res.data.content) {
        setStocks(res.data.content);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
      } else {
        setStocks(res.data);
        setTotalPages(1);
        setTotalElements(res.data.length);
      }
    } catch (err) {
      console.error("Error fetching stocks:", err);
      setStocks([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, sortDir, getAuthHeaders]);

  // ========== HANDLERS ==========
  const handleStockActionSuccess = () => {
    setIsAddModalOpen(false);
    setEditStockId(null);
    fetchStocks();
  };

  const handleSortChange = (newSortDir) => {
    setSortDir(newSortDir);
    setPage(0); // Reset về trang đầu khi thay đổi sort
  };

  const handleOpenEditModal = (id) => {
    setIsAddModalOpen(false); 
    setEditStockId(id); 
  };

  const handleCloseEditModal = () => {
    setEditStockId(null);
  };

  const handlingDelete = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa kho hàng này không?")) return;
    try {
      await axios.delete(`http://localhost:8080/stocks/${id}`, getAuthHeaders());
      alert("Xóa kho hàng thành công!");
      
      // Nếu xóa item cuối cùng của trang và không phải trang đầu, quay về trang trước
      if (stocks.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        fetchStocks();
      }
    } catch (error) {
      console.error("Error deleting stock:", error);
      alert("Có lỗi khi xóa kho hàng.");
    }
  };

  // ========== PAGINATION HANDLERS ==========
  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisible = 5; // Số trang hiển thị tối đa
    
    let startPage = Math.max(0, page - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisible - 1);
    
    // Điều chỉnh startPage nếu endPage đã ở cuối
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(0, endPage - maxVisible + 1);
    }

    // Nút trang đầu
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

    // Các trang ở giữa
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

    // Nút trang cuối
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

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchStocks();
  }, [fetchStocks]);

  return (
    <div className="w-full min-h-screen">
      {/* 🎨 HEADER - Compact & Modern */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">Stock Management</h1>
            <p className="text-sm text-gray-500">
              Quản lý kho hàng và tồn kho · Tổng: {totalElements} kho hàng
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
              </svg>
              <select
                value={sortDir}
                onChange={(e) => handleSortChange(e.target.value)}
                className="bg-transparent text-sm text-gray-700 font-medium focus:outline-none cursor-pointer"
              >
                <option value="desc">Số lượng giảm dần</option>
                <option value="asc">Số lượng tăng dần</option>
              </select>
            </div>

            {/* Add Button */}
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
              onClick={() => { setIsAddModalOpen(true); setEditStockId(null); }}
            >
              <span className="text-lg">+</span>
              <span>Tạo kho hàng</span>
            </button>
          </div>
        </div>
      </div>

      {/* 📊 TABLE - Optimized & Compact */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {[
                  { label: "ID", width: "w-20" },
                  { label: "Số lượng", width: "w-32" },
                  { label: "Mã kho", width: "w-48" },
                  { label: "Variant ID", width: "flex-1" },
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
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                      <span className="text-gray-500 text-sm">Đang tải kho hàng...</span>
                    </div>
                  </td>
                </tr>
              ) : stocks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">📦</span>
                      <p className="text-gray-500 font-medium">Chưa có kho hàng nào</p>
                    </div>
                  </td>
                </tr>
              ) : (
                stocks.map((stock) => (
                  <tr key={stock.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 text-sm text-gray-700 font-medium">{stock.id}</td>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-800">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {stock.quantity} sản phẩm
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700 font-mono">{stock.warehouseCode}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">
                      <span className="inline-flex items-center px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs">
                        ID: {stock.productVariantId}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleOpenEditModal(stock.id)} 
                          className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-medium"
                        >
                          Sửa
                        </button>
                        <button 
                          onClick={() => handlingDelete(stock.id)} 
                          className="px-3 py-1.5 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all font-medium"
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

        {/* 📄 PAGINATION */}
        {!loading && stocks.length > 0 && totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Thông tin trang */}
              <div className="text-sm text-gray-600">
                Trang <span className="font-semibold">{page + 1}</span> trên{" "}
                <span className="font-semibold">{totalPages}</span>
                <span className="mx-2">·</span>
                Hiển thị <span className="font-semibold">{stocks.length}</span> / {totalElements} kho hàng
              </div>

              {/* Nút điều hướng */}
              <div className="flex items-center gap-2">
                {/* Previous */}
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

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {renderPageNumbers()}
                </div>

                {/* Next */}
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

      {/* 🎭 MODAL OVERLAY */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in"
          onClick={() => {
            setIsAddModalOpen(false);
            setEditStockId(null);
          }}
        >
          <div 
            className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setIsAddModalOpen(false);
                setEditStockId(null);
              }}
              className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-all duration-200 text-gray-600 hover:text-gray-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="overflow-y-auto max-h-[90vh]">
              {isAddModalOpen && (
                <CreateStock 
                  onClose={() => setIsAddModalOpen(false)} 
                  onSuccess={handleStockActionSuccess} 
                />
              )}
              {isEditModalOpen && (
                <EditStock 
                  stockId={editStockId}
                  onClose={handleCloseEditModal} 
                  onSuccess={handleStockActionSuccess} 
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

export default Stock;