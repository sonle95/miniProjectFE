import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import CreateCategory from "./CreateCategory"; 
import EditCategory from "./EditCategory"; 

function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ========== STATE CHO MODAL ==========
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editCategoryId, setEditCategoryId] = useState(null);
  const isEditModalOpen = editCategoryId !== null;

  // ========== PAGINATION & SEARCH STATES ==========
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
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

  // ========== FETCH CATEGORIES ==========
  const getAllCategories = useCallback(async () => {
    setLoading(true);
    try {
      let url = `http://localhost:8080/categories/page?page=${page}&size=${pageSize}`;
      
      // Thêm search keyword nếu có
      if (searchKeyword.trim()) {
        url += `&keySearch=${encodeURIComponent(searchKeyword.trim())}`;
      }

      const response = await axios.get(url, getAuthHeaders());
 
      // Xử lý response pagination
      if (response.data.content) {
        setCategories(response.data.content);
        setTotalPages(response.data.totalPages || 0);
        setTotalElements(response.data.totalElements || 0);
      } else {
        setCategories(response.data);
        setTotalPages(1);
        setTotalElements(response.data.length);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      setCategories([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, searchKeyword, getAuthHeaders]);

  useEffect(() => {
    getAllCategories();
  }, [getAllCategories]);

  // ========== SEARCH HANDLER ==========
  const handleSearch = (e) => {
    e.preventDefault();
    setSearchKeyword(searchInput);
    setPage(0);

  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchKeyword("");
    setPage(0);
  };

  // ========== DELETE CATEGORY ==========
  const deleteCategory = async (id) => {
    if (window.confirm("Bạn có chắc muốn xóa danh mục này không?")) {
      try {
        await axios.delete(
          `http://localhost:8080/categories/${id}`,
          getAuthHeaders()
        );
        alert("Xóa thành công!");
        
        // Nếu xóa item cuối cùng của trang và không phải trang đầu
        if (categories.length === 1 && page > 0) {
          setPage(page - 1);
        } else {
          getAllCategories();
        }
      } catch (err) {
        console.error("Error deleting category:", err);
        alert("Có lỗi khi xóa danh mục!");
      }
    }
  };

  // ========== HANDLERS ==========
  const handleCategoryActionSuccess = () => {
    setIsAddModalOpen(false);
    setEditCategoryId(null);
    getAllCategories();
  };

  const handleOpenEditModal = (id) => {
    setEditCategoryId(id);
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
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">Category Management</h1>
            <p className="text-sm text-gray-500">
              Quản lý danh mục sản phẩm · Tổng: {totalElements} danh mục
            </p>
          </div>

          <div className="flex items-center gap-2 w-full lg:w-auto">
            {/* Search Form */}
            <div className="relative flex-1 lg:w-80">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearch(e);
                  }
                }}
                placeholder="Tìm theo tên danh mục..."
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg 
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <button
              type="button"
              onClick={handleSearch}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium whitespace-nowrap"
            >
              Tìm kiếm
            </button>
            
            {searchKeyword && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-medium"
              >
                Xóa
              </button>
            )}

            {/* Add Button */}
            <button
              className="px-4 py-2 bg-green-600 text-white rounded-lg shadow-sm hover:bg-green-700 transition-all duration-200 flex items-center gap-2 whitespace-nowrap font-medium"
              onClick={() => setIsAddModalOpen(true)}
            >
              <span className="text-lg">+</span>
              <span>Tạo mới</span>
            </button>
          </div>
        </div>

        {/* Search Result Info */}
        {searchKeyword && (
          <div className="mt-3 text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
            Kết quả tìm kiếm cho: <span className="font-semibold">"{searchKeyword}"</span>
            {totalElements === 0 && <span className="ml-2 text-red-600">- Không tìm thấy kết quả</span>}
          </div>
        )}
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {[
                  { label: "ID", width: "w-20" },
                  { label: "Tên danh mục", width: "w-64" },
                  { label: "Mô tả", width: "flex-1" },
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
                  <td colSpan="4" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                      <span className="text-gray-500 text-sm">Đang tải danh mục...</span>
                    </div>
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">📁</span>
                      <p className="text-gray-500 font-medium">
                        {searchKeyword ? "Không tìm thấy danh mục phù hợp" : "Chưa có danh mục nào"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                categories.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 text-sm text-gray-700 font-medium">{c.id}</td>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-800">
                      {c.name}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">
                      <div className="line-clamp-2">{c.description}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <button
                          className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all font-medium"
                          onClick={() => handleOpenEditModal(c.id)}
                        >
                          Sửa
                        </button>
                        <button
                          className="px-3 py-1.5 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all font-medium"
                          onClick={() => deleteCategory(c.id)}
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
        {!loading && categories.length > 0 && totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600">
                Trang <span className="font-semibold">{page + 1}</span> trên{" "}
                <span className="font-semibold">{totalPages}</span>
                <span className="mx-2">·</span>
                Hiển thị <span className="font-semibold">{categories.length}</span> / {totalElements} danh mục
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
            setEditCategoryId(null);
          }}
        >
          <div 
            className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setIsAddModalOpen(false);
                setEditCategoryId(null);
              }}
              className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-all duration-200 text-gray-600 hover:text-gray-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="overflow-y-auto max-h-[90vh]">
              {isAddModalOpen && (
                <CreateCategory
                  onClose={() => setIsAddModalOpen(false)}
                  onSuccess={handleCategoryActionSuccess}
                />
              )}
              {isEditModalOpen && (
                <EditCategory
                  categoryId={editCategoryId}
                  onClose={() => setEditCategoryId(null)}
                  onSuccess={handleCategoryActionSuccess}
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

export default Category;