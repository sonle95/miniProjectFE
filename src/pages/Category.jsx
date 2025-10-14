import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import CreateCategory from "./CreateCategory";
import EditCategory from "./EditCategory";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import { Edit2, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";

import { API_BASE_URL } from '../config/api';
function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // ========== STATE CHO MODAL ==========
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editCategoryId, setEditCategoryId] = useState(null);
  const isEditModalOpen = editCategoryId !== null;

  // ========== NOTIFICATION & CONFIRM MODAL STATES ==========
  const [notification, setNotification] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    categoryId: null,
  });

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
      let url = `${API_BASE_URL}/categories/page?page=${page}&size=${pageSize}`;

      if (searchKeyword.trim()) {
        url += `&keySearch=${encodeURIComponent(searchKeyword.trim())}`;
      }

      const response = await axios.get(url, getAuthHeaders());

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
      showNotification("error", "Lỗi", "Không thể tải danh sách danh mục");
    } finally {
      setLoading(false);
    }
  }, [page, searchKeyword, getAuthHeaders]);

  useEffect(() => {
    getAllCategories();
  }, [getAllCategories]);

  // ========== NOTIFICATION HELPER ==========
  const showNotification = (type, title, message) => {
    setNotification({ isOpen: true, type, title, message });
  };

  const closeNotification = () => {
    setNotification({ ...notification, isOpen: false });
  };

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
  const openDeleteConfirm = (id) => {
    setConfirmDialog({ isOpen: true, categoryId: id });
  };

  const closeDeleteConfirm = () => {
    setConfirmDialog({ isOpen: false, categoryId: null });
  };

  const deleteCategory = async () => {
    const id = confirmDialog.categoryId;
    try {
      await axios.delete(
        `${API_BASE_URL}/categories/${id}`,
        getAuthHeaders()
      );
      showNotification("success", "Thành công", "Xóa danh mục thành công!");

      // Nếu xóa item cuối cùng của trang và không phải trang đầu
      if (categories.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        getAllCategories();
      }
    } catch (err) {
      console.error("Error deleting category:", err);
      showNotification(
        "error",
        "Lỗi",
        err.response?.data?.message || "Có lỗi khi xóa danh mục!"
      );
    }
  };

  // ========== HANDLERS ==========
  const handleCategoryActionSuccess = () => {
    const wasAdding = isAddModalOpen;
    setIsAddModalOpen(false);
    setEditCategoryId(null);
    getAllCategories();

    // Show success notification
    if (wasAdding) {
      showNotification("success", "Thành công", "Thêm danh mục thành công!");
    } else {
      showNotification("success", "Thành công", "Cập nhật danh mục thành công!");
    }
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
          className="px-3 py-2 text-xs border border-gray-300 hover:border-black transition-colors"
        >
          1
        </button>
      );
      if (startPage > 1) {
        pages.push(
          <span key="start-ellipsis" className="px-2 text-gray-400">
            ...
          </span>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-2 text-xs transition-all ${
            page === i
              ? "bg-black text-white"
              : "border border-gray-300 hover:border-black"
          }`}
        >
          {i + 1}
        </button>
      );
    }

    if (endPage < totalPages - 1) {
      if (endPage < totalPages - 2) {
        pages.push(
          <span key="end-ellipsis" className="px-2 text-gray-400">
            ...
          </span>
        );
      }
      pages.push(
        <button
          key={totalPages - 1}
          onClick={() => handlePageChange(totalPages - 1)}
          className="px-3 py-2 text-xs border border-gray-300 hover:border-black transition-colors"
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="w-full min-h-screen pt-1 px-4 pb-8">
      <div className="max-w-[1600px] mx-auto">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-baseline gap-4 mb-2">
            <h1 className="text-3xl font-light tracking-tight">Category Management</h1>
            <span className="text-sm font-light text-gray-500">
              {totalElements} danh mục
            </span>
          </div>
          <div className="w-20 h-px bg-black"></div>
        </div>

        {/* SEARCH & ACTIONS */}
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm theo tên danh mục..."
                  className="w-full h-12 px-4 pl-11 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                />
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
              <button
                type="submit"
                className="h-12 px-6 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Tìm kiếm
              </button>
              {searchKeyword && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="h-12 px-6 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
                >
                  Xóa
                </button>
              )}
            </form>

            {/* Add Button */}
            <button
              className="h-12 px-6 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors whitespace-nowrap"
              onClick={() => setIsAddModalOpen(true)}
            >
              + Tạo mới
            </button>
          </div>

          {/* Search Result Info */}
          {searchKeyword && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs font-light text-gray-600">
                Kết quả tìm kiếm cho: <span className="text-black">"{searchKeyword}"</span>
                {totalElements === 0 && (
                  <span className="ml-2">- Không tìm thấy kết quả</span>
                )}
              </p>
            </div>
          )}
        </div>

        {/* TABLE */}
        <div className="bg-white border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Tên danh mục
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Mô tả
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-light uppercase tracking-wider text-gray-500">
                    Thao tác
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-1 h-12 bg-black animate-pulse"></div>
                        <span className="text-xs tracking-wider text-gray-500 uppercase">
                          Đang tải...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : categories.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 border-2 border-gray-300"></div>
                        <p className="text-sm font-light text-gray-500">
                          {searchKeyword
                            ? "Không tìm thấy danh mục phù hợp"
                            : "Chưa có danh mục nào"}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  categories.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm font-light text-gray-700">
                        {c.id}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-900">
                        {c.name}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-600">
                        {c.description && c.description.length > 100
                          ? `${c.description.substring(0, 100)}...`
                          : c.description || "-"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => handleOpenEditModal(c.id)}
                            title="Sửa"
                            className="text-gray-600 hover:text-black transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(c.id)}
                            title="Xóa"
                            className="text-gray-600 hover:text-black transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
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
            <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs font-light text-gray-600">
                Trang <span className="text-black">{page + 1}</span> / {totalPages}
                <span className="mx-2">·</span>
                <span className="text-black">{categories.length}</span> / {totalElements} danh mục
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 0}
                  className={`p-2 border transition-colors ${
                    page === 0
                      ? "border-gray-200 text-gray-300 cursor-not-allowed"
                      : "border-gray-300 hover:border-black"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1">{renderPageNumbers()}</div>

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages - 1}
                  className={`p-2 border transition-colors ${
                    page === totalPages - 1
                      ? "border-gray-200 text-gray-300 cursor-not-allowed"
                      : "border-gray-300 hover:border-black"
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ADD/EDIT MODAL */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4"
          onClick={() => {
            setIsAddModalOpen(false);
            setEditCategoryId(null);
          }}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] bg-white border border-gray-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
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

      {/* NOTIFICATION MODAL */}
      <NotificationModal
        isOpen={notification.isOpen}
        onClose={closeNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
      />

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        onClose={closeDeleteConfirm}
        onConfirm={deleteCategory}
        title="Xác nhận xóa"
        message="Bạn có chắc chắn muốn xóa danh mục này không? Hành động này không thể hoàn tác."
        confirmText="Xóa"
        cancelText="Hủy"
        variant="danger"
      />
    </div>
  );
}

export default Category;
