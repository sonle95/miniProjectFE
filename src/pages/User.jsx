import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import UserDetail from "./UserDetail";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import { Users, Trash2, ChevronLeft, ChevronRight, Search, X } from "lucide-react";

function User() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  // ========== PAGINATION & SEARCH STATES ==========
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 8;

  // ========== NOTIFICATION & CONFIRM MODAL STATES ==========
  const [notification, setNotification] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    userId: null,
  });

  // ========== NOTIFICATION HELPER ==========
  const showNotification = (type, title, message) => {
    setNotification({ isOpen: true, type, title, message });
  };

  const closeNotification = () => {
    setNotification({ ...notification, isOpen: false });
  };

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // ========== FETCH USERS ==========
  const fetchUser = useCallback(async () => {
    setLoading(true);
    try {
      let url = `http://localhost:8080/users/page?page=${page}&size=${pageSize}`;

      // Thêm search keyword nếu có
      if (searchKeyword.trim()) {
        url += `&search=${encodeURIComponent(searchKeyword.trim())}`;
         url += `&keySearch=${encodeURIComponent(searchKeyword.trim())}`;
      }

      const response = await axios.get(url, getAuthHeaders());

      // Xử lý response pagination
      if (response.data.content) {
        setUsers(response.data.content);
        setTotalPages(response.data.totalPages || 0);
        setTotalElements(response.data.totalElements || 0);
      } else {
        setUsers(response.data);
        setTotalPages(1);
        setTotalElements(response.data.length);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setUsers([]);
      setTotalPages(0);
      setTotalElements(0);
      showNotification("error", "Lỗi", "Không thể tải danh sách người dùng");
    } finally {
      setLoading(false);
    }
  }, [page, searchKeyword, getAuthHeaders]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // ========== SEARCH HANDLER ==========
  const handleSearch = (e) => {
    e.preventDefault();
    setSearchKeyword(searchInput);
    setPage(0); // Reset về trang đầu khi search
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchKeyword("");
    setPage(0);
  };

  // ========== DELETE USER ==========
  const openDeleteConfirm = (id) => {
    setConfirmDialog({ isOpen: true, userId: id });
  };

  const closeDeleteConfirm = () => {
    setConfirmDialog({ isOpen: false, userId: null });
  };

  const handlingDelete = async () => {
    const id = confirmDialog.userId;
    try {
      await axios.delete(`http://localhost:8080/users/${id}`, getAuthHeaders());
      showNotification("success", "Thành công", "Xóa người dùng thành công!");

      // Nếu xóa item cuối cùng của trang và không phải trang đầu
      if (users.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        fetchUser();
      }

      if (selectedUserId === id) setSelectedUserId(null);
    } catch (error) {
      console.error("Error deleting user:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Có lỗi khi xóa người dùng!"
      );
    } finally {
      closeDeleteConfirm();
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
          <span key="start-ellipsis" className="px-2 text-gray-400">...</span>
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
          <span key="end-ellipsis" className="px-2 text-gray-400">...</span>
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
            <h1 className="text-3xl font-light tracking-tight">User Management</h1>
            <span className="text-sm font-light text-gray-500">
              {totalElements} người dùng
            </span>
          </div>
          <div className="w-20 h-px bg-black"></div>
        </div>

        {/* SEARCH BAR */}
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <form onSubmit={handleSearch} className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tìm theo tên, email..."
                className="w-full h-12 pl-12 pr-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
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
                className="h-12 px-6 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Xóa
              </button>
            )}
          </form>

          {/* Search Result Info */}
          {searchKeyword && (
            <div className="mt-4 text-sm font-light text-gray-600 border border-gray-200 px-4 py-3">
              Kết quả tìm kiếm cho: <span className="text-black">"{searchKeyword}"</span>
              {totalElements === 0 && <span className="ml-2 text-gray-500">- Không tìm thấy kết quả</span>}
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
                    Username
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    First Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Last Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    DOB
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Roles
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-light uppercase tracking-wider text-gray-500">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-1 h-12 bg-black animate-pulse"></div>
                        <span className="text-xs tracking-wider text-gray-500 uppercase">
                          Đang tải...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Users className="w-12 h-12 text-gray-300" strokeWidth={1} />
                        <p className="text-sm font-light text-gray-500">
                          {searchKeyword ? "Không tìm thấy người dùng phù hợp" : "Chưa có người dùng nào"}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-light text-gray-700">{u.id}</td>
                      <td className="px-6 py-4 text-sm font-light text-gray-900">{u.username}</td>
                      <td className="px-6 py-4 text-sm font-light text-gray-700">{u.firstName}</td>
                      <td className="px-6 py-4 text-sm font-light text-gray-700">{u.lastName}</td>
                      <td className="px-6 py-4 text-sm font-light text-gray-700">{u.email}</td>
                      <td className="px-6 py-4 text-sm font-light text-gray-600">{u.dob}</td>
                      <td className="px-6 py-4 text-xs">
                        {u.roles?.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {u.roles.map((r) => (
                              <span
                                key={r.name}
                                className="inline-flex items-center px-2 py-1 border border-gray-200 font-light"
                              >
                                {r.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic font-light">No roles</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => setSelectedUserId(u.id)}
                            title="Xem chi tiết"
                            className="text-xs font-light uppercase tracking-wider text-gray-600 hover:text-black transition-colors"
                          >
                            Detail
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(u.id)}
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
          {!loading && users.length > 0 && totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs font-light text-gray-600">
                Trang <span className="text-black">{page + 1}</span> / {totalPages}
                <span className="mx-2">·</span>
                <span className="text-black">{users.length}</span> / {totalElements} người dùng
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

      {/* USER DETAIL MODAL */}
      {selectedUserId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-fade-in">
          <div
            className="absolute inset-0"
            onClick={() => setSelectedUserId(null)}
          />
          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl transform transition-transform duration-300 ease-in-out animate-slide-left flex flex-col">
            <div className="flex-shrink-0 p-8 pb-0">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                <div>
                  <h2 className="text-2xl font-light tracking-tight">Thông tin chi tiết</h2>
                  <div className="w-12 h-px bg-black mt-2"></div>
                </div>
                <button
                  className="w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black transition-colors"
                  onClick={() => setSelectedUserId(null)}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-8 pb-8">
              <UserDetail id={selectedUserId} />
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
        onConfirm={handlingDelete}
        title="Xác nhận xóa"
        message="Bạn có chắc chắn muốn xóa người dùng này không? Hành động này không thể hoàn tác."
        confirmText="Xóa"
        cancelText="Hủy"
        variant="danger"
      />

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slide-left {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }

        .animate-slide-left {
          animation: slide-left 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

export default User;
