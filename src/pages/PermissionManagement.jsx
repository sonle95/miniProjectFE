import axios from "axios";
import { useState, useEffect, useCallback } from "react";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import { Key, Trash2, Edit, Plus, X, Search } from "lucide-react";

import { API_BASE_URL } from '../config/api';
function PermissionManagement() {
  const [permissions, setPermissions] = useState([]);
  const [filteredPermissions, setFilteredPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  // Notification & Confirm states
  const [notification, setNotification] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    permissionName: null,
  });

  const showNotification = (type, title, message) => {
    setNotification({ isOpen: true, type, title, message });
  };

  const closeNotification = () => {
    setNotification({ ...notification, isOpen: false });
  };

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // Fetch Permissions
  const fetchPermissions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/permissions`, getAuthHeaders());
      setPermissions(response.data);
      setFilteredPermissions(response.data);
    } catch (error) {
      console.error("Error fetching permissions:", error);
      showNotification("error", "Lỗi", "Không thể tải danh sách permissions");
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  // Search
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredPermissions(permissions);
    } else {
      const filtered = permissions.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPermissions(filtered);
    }
  }, [searchQuery, permissions]);

  // Open Create Modal
  const openCreateModal = () => {
    setEditMode(false);
    setSelectedPermission(null);
    setFormData({
      name: "",
      description: "",
    });
    setModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (permission) => {
    setEditMode(true);
    setSelectedPermission(permission);
    setFormData({
      name: permission.name,
      description: permission.description || "",
    });
    setModalOpen(true);
  };

  // Close Modal
  const closeModal = () => {
    setModalOpen(false);
    setEditMode(false);
    setSelectedPermission(null);
    setFormData({
      name: "",
      description: "",
    });
  };

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showNotification("error", "Lỗi", "Vui lòng nhập tên permission!");
      return;
    }

    try {
      if (editMode) {
        // Note: Backend might not have update endpoint for permissions
        showNotification("warning", "Thông báo", "Chức năng cập nhật permission chưa được hỗ trợ");
      } else {
        // Create
        await axios.post(
          `${API_BASE_URL}/permissions`,
          formData,
          getAuthHeaders()
        );
        showNotification("success", "Thành công", "Tạo permission mới thành công!");
        closeModal();
        fetchPermissions();
      }
    } catch (error) {
      console.error("Error saving permission:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Có lỗi khi lưu permission!"
      );
    }
  };

  // Delete Permission
  const openDeleteConfirm = (permissionName) => {
    setConfirmDialog({ isOpen: true, permissionName });
  };

  const closeDeleteConfirm = () => {
    setConfirmDialog({ isOpen: false, permissionName: null });
  };

  const handleDelete = async () => {
    const permissionName = confirmDialog.permissionName;
    try {
      await axios.delete(`${API_BASE_URL}/permissions/${permissionName}`, getAuthHeaders());
      showNotification("success", "Thành công", "Xóa permission thành công!");
      fetchPermissions();
    } catch (error) {
      console.error("Error deleting permission:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Có lỗi khi xóa permission!"
      );
    } finally {
      closeDeleteConfirm();
    }
  };

  return (
    <div className="w-full min-h-screen pt-1 px-4 pb-8">
      <div className="max-w-[1600px] mx-auto">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-baseline justify-between mb-2">
            <div className="flex items-baseline gap-4">
              <h1 className="text-3xl font-light tracking-tight">Permission Management</h1>
              <span className="text-sm font-light text-gray-500">
                {filteredPermissions.length} permissions
              </span>
            </div>
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-6 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Tạo Permission
            </button>
          </div>
          <div className="w-20 h-px bg-black"></div>
        </div>

        {/* SEARCH BAR */}
        <div className="bg-white border border-gray-200 p-4 mb-6">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm permissions..."
              className="w-full h-12 pl-12 pr-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
            />
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-black"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* PERMISSIONS TABLE */}
        <div className="bg-white border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Permission Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Description
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-light uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-1 h-12 bg-black animate-pulse"></div>
                        <span className="text-xs tracking-wider text-gray-500 uppercase">
                          Đang tải...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : filteredPermissions.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Key className="w-12 h-12 text-gray-300" strokeWidth={1} />
                        <p className="text-sm font-light text-gray-500">
                          {searchQuery ? "Không tìm thấy permission phù hợp" : "Chưa có permission nào"}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredPermissions.map((permission) => (
                    <tr key={permission.name} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                            <Key className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{permission.name}</div>
                            <div className="text-xs text-gray-500 uppercase tracking-wider font-light">Permission</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-700">
                        {permission.description || <span className="italic text-gray-400">Không có mô tả</span>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => openDeleteConfirm(permission.name)}
                            title="Xóa"
                            className="text-gray-600 hover:text-red-500 transition-colors"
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
        </div>
      </div>

      {/* CREATE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-lg shadow-2xl animate-scale-in">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-light tracking-tight">
                    {editMode ? "Chỉnh sửa Permission" : "Tạo Permission mới"}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {editMode ? `Cập nhật: ${selectedPermission?.name}` : "Thêm permission mới vào hệ thống"}
                  </p>
                </div>
                <button
                  onClick={closeModal}
                  className="w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit}>
              <div className="p-6 space-y-6">
                {/* Permission Name */}
                <div>
                  <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                    Tên Permission *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={editMode}
                    className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light disabled:bg-gray-100"
                    placeholder="VD: CREATE_PRODUCT, DELETE_ORDER..."
                  />
                  {editMode && (
                    <p className="text-xs text-gray-500 mt-1 font-light">Tên permission không thể thay đổi</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                    Mô tả
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light resize-none"
                    placeholder="Mô tả về quyền hạn này..."
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-gray-200 bg-gray-50">
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-6 py-3 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
                  >
                    {editMode ? "Cập nhật" : "Tạo mới"}
                  </button>
                </div>
              </div>
            </form>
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
        onConfirm={handleDelete}
        title="Xác nhận xóa"
        message="Bạn có chắc chắn muốn xóa permission này không? Hành động này không thể hoàn tác."
        confirmText="Xóa"
        cancelText="Hủy"
        variant="danger"
      />

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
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

        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}

export default PermissionManagement;
