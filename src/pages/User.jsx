import axios from "axios";
import { useState, useEffect, useCallback } from "react";
import UserDetail from "./UserDetail";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import { Users, Trash2, ChevronLeft, ChevronRight, Search, X, Shield, Plus, UserPlus, Power } from "lucide-react";

import { API_BASE_URL } from '../config/api';
function User() {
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

  // ========== ROLE MANAGEMENT STATES ==========
  const [roleModal, setRoleModal] = useState({
    isOpen: false,
    user: null,
  });
  const [availableRoles, setAvailableRoles] = useState([]);
  const [roleLoading, setRoleLoading] = useState(false);

  // ========== CREATE USER STATES ==========
  const [createUserModal, setCreateUserModal] = useState(false);
  const [createUserForm, setCreateUserForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    dob: "",
    roles: [],
  });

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
      let url = `${API_BASE_URL}/users/page?page=${page}&size=${pageSize}`;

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

  // ========== FETCH AVAILABLE ROLES ==========
  const fetchAvailableRoles = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/roles`, getAuthHeaders());
      setAvailableRoles(response.data);
    } catch (error) {
      console.error("Error fetching roles:", error);
      showNotification("error", "Lỗi", "Không thể tải danh sách roles");
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchAvailableRoles();
  }, [fetchAvailableRoles]);

  // ========== CREATE USER ==========
  const openCreateUserModal = () => {
    setCreateUserModal(true);
    setCreateUserForm({
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      dob: "",
      roles: [],
    });
  };

  const closeCreateUserModal = () => {
    setCreateUserModal(false);
    setCreateUserForm({
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      dob: "",
      roles: [],
    });
  };

  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!createUserForm.username.trim()) {
      showNotification("error", "Lỗi", "Vui lòng nhập username!");
      return;
    }
    if (!createUserForm.email.trim()) {
      showNotification("error", "Lỗi", "Vui lòng nhập email!");
      return;
    }
    if (!createUserForm.password) {
      showNotification("error", "Lỗi", "Vui lòng nhập password!");
      return;
    }
    if (createUserForm.password !== createUserForm.confirmPassword) {
      showNotification("error", "Lỗi", "Password và Confirm Password không khớp!");
      return;
    }

    try {
      await axios.post(
        `${API_BASE_URL}/users`,
        {
          username: createUserForm.username,
          email: createUserForm.email,
          password: createUserForm.password,
          confirmPassword: createUserForm.confirmPassword,
          firstName: createUserForm.firstName,
          lastName: createUserForm.lastName,
          dob: createUserForm.dob,
          roles: createUserForm.roles,
        },
        getAuthHeaders()
      );

      showNotification("success", "Thành công", `Tạo user ${createUserForm.username} thành công!`);
      closeCreateUserModal();
      fetchUser();
    } catch (error) {
      console.error("Error creating user:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Có lỗi khi tạo user!"
      );
    }
  };

  const toggleRoleInCreateForm = (roleName) => {
    setCreateUserForm(prev => ({
      ...prev,
      roles: prev.roles.includes(roleName)
        ? prev.roles.filter(r => r !== roleName)
        : [...prev.roles, roleName]
    }));
  };

  // ========== ROLE MANAGEMENT ==========
  const openRoleModal = (user) => {
    setRoleModal({ isOpen: true, user });
  };

  const closeRoleModal = () => {
    setRoleModal({ isOpen: false, user: null });
  };

  const toggleUserRole = async (userId, roleName, currentlyHas) => {
    setRoleLoading(true);
    try {
      const user = users.find(u => u.id === userId);
      const updatedRoles = currentlyHas
        ? user.roles.filter(r => r.name !== roleName).map(r => r.name)
        : [...user.roles.map(r => r.name), roleName];

      await axios.put(
        `${API_BASE_URL}/users/${userId}`,
        {
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          dob: user.dob,
          password: null, // Don't update password when changing roles
          roles: updatedRoles,
        },
        getAuthHeaders()
      );

      showNotification(
        "success",
        "Thành công",
        currentlyHas ? `Đã xóa role ${roleName}` : `Đã thêm role ${roleName}`
      );

      // Refresh user list
      await fetchUser();

      // Update modal user data
      const updatedUser = users.find(u => u.id === userId);
      if (roleModal.isOpen && roleModal.user?.id === userId) {
        setRoleModal({ ...roleModal, user: updatedUser });
      }
    } catch (error) {
      console.error("Error toggling role:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Không thể cập nhật role"
      );
    } finally {
      setRoleLoading(false);
    }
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
      await axios.delete(`${API_BASE_URL}/users/${id}`, getAuthHeaders());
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

  // ========== TOGGLE ACTIVE STATUS ==========
  const toggleActiveStatus = async (userId, currentStatus) => {
    try {
      await axios.patch(
        `${API_BASE_URL}/users/${userId}/toggle-active`,
        {},
        getAuthHeaders()
      );

      showNotification(
        "success",
        "Thành công",
        `User đã được ${!currentStatus ? "kích hoạt" : "vô hiệu hóa"}`
      );

      // Refresh user list
      await fetchUser();
    } catch (error) {
      console.error("Error toggling user active status:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Không thể thay đổi trạng thái user"
      );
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
          <div className="flex items-baseline justify-between mb-2">
            <div className="flex items-baseline gap-4">
              <h1 className="text-3xl font-light tracking-tight">User Management</h1>
              <span className="text-sm font-light text-gray-500">
                {totalElements} người dùng
              </span>
            </div>
            <button
              onClick={openCreateUserModal}
              className="flex items-center gap-2 px-6 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Tạo User
            </button>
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
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-light uppercase tracking-wider text-gray-500">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-16 text-center">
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
                    <td colSpan="9" className="px-6 py-16 text-center">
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
                        <div className="flex justify-center">
                          <span
                            className={`inline-flex items-center px-3 py-1 text-xs font-light uppercase tracking-wider ${
                              u.active
                                ? "bg-green-50 text-green-700 border border-green-200"
                                : "bg-red-50 text-red-700 border border-red-200"
                            }`}
                          >
                            {u.active ? "Active" : "Inactive"}
                          </span>
                        </div>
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
                            onClick={() => openRoleModal(u)}
                            title="Quản lý roles"
                            className="text-gray-600 hover:text-black transition-colors"
                          >
                            <Shield className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toggleActiveStatus(u.id, u.active)}
                            title={u.active ? "Vô hiệu hóa" : "Kích hoạt"}
                            className={`transition-colors ${
                              u.active
                                ? "text-orange-600 hover:text-orange-800"
                                : "text-green-600 hover:text-green-800"
                            }`}
                          >
                            <Power className="w-4 h-4" />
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

      {/* CREATE USER MODAL */}
      {createUserModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-3xl shadow-2xl animate-scale-in max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-light tracking-tight">Tạo User mới</h2>
                  <p className="text-sm text-gray-500 mt-1">Thêm user mới vào hệ thống</p>
                </div>
                <button
                  onClick={closeCreateUserModal}
                  className="w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleCreateUserSubmit} className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                {/* Username & Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                      Username *
                    </label>
                    <input
                      type="text"
                      value={createUserForm.username}
                      onChange={(e) => setCreateUserForm({ ...createUserForm, username: e.target.value })}
                      className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      placeholder="johndoe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={createUserForm.email}
                      onChange={(e) => setCreateUserForm({ ...createUserForm, email: e.target.value })}
                      className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                {/* Password & Confirm Password */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                      Password *
                    </label>
                    <input
                      type="password"
                      value={createUserForm.password}
                      onChange={(e) => setCreateUserForm({ ...createUserForm, password: e.target.value })}
                      className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      value={createUserForm.confirmPassword}
                      onChange={(e) => setCreateUserForm({ ...createUserForm, confirmPassword: e.target.value })}
                      className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {/* First Name & Last Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={createUserForm.firstName}
                      onChange={(e) => setCreateUserForm({ ...createUserForm, firstName: e.target.value })}
                      className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      placeholder="John"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={createUserForm.lastName}
                      onChange={(e) => setCreateUserForm({ ...createUserForm, lastName: e.target.value })}
                      className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={createUserForm.dob}
                    onChange={(e) => setCreateUserForm({ ...createUserForm, dob: e.target.value })}
                    className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                  />
                </div>

                {/* Roles */}
                <div>
                  <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-3">
                    Assign Roles
                  </label>
                  <div className="border border-gray-200 p-4 space-y-2 max-h-48 overflow-y-auto">
                    {availableRoles.length === 0 ? (
                      <p className="text-sm text-gray-400 italic font-light text-center py-4">
                        Chưa có roles nào
                      </p>
                    ) : (
                      availableRoles.map((role) => (
                        <label
                          key={role.name}
                          className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={createUserForm.roles.includes(role.name)}
                            onChange={() => toggleRoleInCreateForm(role.name)}
                            className="w-4 h-4 border-gray-300"
                          />
                          <div className="flex items-center gap-2 flex-1">
                            <Shield className="w-4 h-4 text-gray-400" />
                            <div>
                              <div className="font-medium text-sm">{role.name}</div>
                              <div className="text-xs text-gray-500 font-light">
                                {role.description || "Không có mô tả"}
                              </div>
                            </div>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-2 font-light">
                    Đã chọn: {createUserForm.roles.length} roles
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeCreateUserModal}
                    className="px-6 py-3 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    Tạo User
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ROLE MANAGEMENT MODAL */}
      {roleModal.isOpen && roleModal.user && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-2xl shadow-2xl animate-scale-in">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-light tracking-tight">Quản lý Roles</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    User: <span className="text-black">{roleModal.user.username}</span>
                  </p>
                </div>
                <button
                  onClick={closeRoleModal}
                  className="w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <div className="space-y-3">
                {availableRoles.map((role) => {
                  const hasRole = roleModal.user.roles?.some(r => r.name === role.name);
                  return (
                    <div
                      key={role.name}
                      className="flex items-center justify-between p-4 border border-gray-200 hover:border-gray-300 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            hasRole ? 'bg-black' : 'bg-gray-200'
                          }`}>
                            <Shield className={`w-5 h-5 ${hasRole ? 'text-white' : 'text-gray-400'}`} />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{role.name}</h3>
                            <p className="text-sm text-gray-500">{role.description || 'Không có mô tả'}</p>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleUserRole(roleModal.user.id, role.name, hasRole)}
                        disabled={roleLoading}
                        className={`px-4 py-2 text-xs font-light uppercase tracking-wider transition-colors ${
                          hasRole
                            ? 'border border-red-500 text-red-500 hover:bg-red-500 hover:text-white'
                            : 'bg-black text-white hover:bg-gray-800'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {roleLoading ? '...' : hasRole ? 'Xóa' : 'Thêm'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {availableRoles.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <Shield className="w-12 h-12 mx-auto mb-3" />
                  <p className="text-sm">Không có roles nào</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex justify-end">
                <button
                  onClick={closeRoleModal}
                  className="px-6 py-3 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
                >
                  Đóng
                </button>
              </div>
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

        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }

        .animate-slide-left {
          animation: slide-left 0.3s ease-out;
        }

        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}

export default User;
