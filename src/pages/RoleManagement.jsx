import axios from "axios";
import { useState, useEffect, useCallback } from "react";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import { Shield, Trash2, Edit, Plus, X, Key } from "lucide-react";

import { API_BASE_URL } from '../config/api';
function RoleManagement() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    permissionName: [],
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
    roleId: null,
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

  // Fetch Roles
  const fetchRoles = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/roles`, getAuthHeaders());
      setRoles(response.data);
    } catch (error) {
      console.error("Error fetching roles:", error);
      showNotification("error", "Lỗi", "Không thể tải danh sách roles");
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  // Fetch Permissions
  const fetchPermissions = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/permissions`, getAuthHeaders());
      setPermissions(response.data);
    } catch (error) {
      console.error("Error fetching permissions:", error);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, [fetchRoles, fetchPermissions]);

  // Open Create Modal
  const openCreateModal = () => {
    setEditMode(false);
    setSelectedRole(null);
    setFormData({
      name: "",
      description: "",
      permissionName: [],
    });
    setModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (role) => {
    setEditMode(true);
    setSelectedRole(role);
    setFormData({
      name: role.name,
      description: role.description || "",
      permissionName: role.permissions?.map(p => p.name) || [],
    });
    setModalOpen(true);
  };

  // Close Modal
  const closeModal = () => {
    setModalOpen(false);
    setEditMode(false);
    setSelectedRole(null);
    setFormData({
      name: "",
      description: "",
      permissionName: [],
    });
  };

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showNotification("error", "Lỗi", "Vui lòng nhập tên role!");
      return;
    }

    try {
      if (editMode) {
        // Update
        await axios.put(
          `${API_BASE_URL}/roles/${selectedRole.name}`,
          formData,
          getAuthHeaders()
        );
        showNotification("success", "Thành công", "Cập nhật role thành công!");
      } else {
        // Create
        await axios.post(
          `${API_BASE_URL}/roles`,
          formData,
          getAuthHeaders()
        );
        showNotification("success", "Thành công", "Tạo role mới thành công!");
      }

      closeModal();
      fetchRoles();
    } catch (error) {
      console.error("Error saving role:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Có lỗi khi lưu role!"
      );
    }
  };

  // Delete Role
  const openDeleteConfirm = (roleId) => {
    setConfirmDialog({ isOpen: true, roleId });
  };

  const closeDeleteConfirm = () => {
    setConfirmDialog({ isOpen: false, roleId: null });
  };

  const handleDelete = async () => {
    const roleId = confirmDialog.roleId;
    try {
      await axios.delete(`${API_BASE_URL}/roles/${roleId}`, getAuthHeaders());
      showNotification("success", "Thành công", "Xóa role thành công!");
      fetchRoles();
    } catch (error) {
      console.error("Error deleting role:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Có lỗi khi xóa role!"
      );
    } finally {
      closeDeleteConfirm();
    }
  };

  // Toggle Permission
  const togglePermission = (permissionName) => {
    setFormData(prev => ({
      ...prev,
      permissionName: prev.permissionName.includes(permissionName)
        ? prev.permissionName.filter(p => p !== permissionName)
        : [...prev.permissionName, permissionName]
    }));
  };

  return (
    <div className="w-full min-h-screen pt-1 px-4 pb-8">
      <div className="max-w-[1600px] mx-auto">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-baseline justify-between mb-2">
            <div className="flex items-baseline gap-4">
              <h1 className="text-3xl font-light tracking-tight">Role Management</h1>
              <span className="text-sm font-light text-gray-500">
                {roles.length} roles
              </span>
            </div>
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-6 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Tạo Role
            </button>
          </div>
          <div className="w-20 h-px bg-black"></div>
        </div>

        {/* ROLES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full flex flex-col items-center justify-center py-16">
              <div className="w-1 h-12 bg-black animate-pulse mb-4"></div>
              <span className="text-xs tracking-wider text-gray-500 uppercase">
                Đang tải...
              </span>
            </div>
          ) : roles.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-gray-500">
              <Shield className="w-16 h-16 mb-4" strokeWidth={1} />
              <p className="text-sm font-light">Chưa có role nào</p>
            </div>
          ) : (
            roles.map((role) => (
              <div
                key={role.name}
                className="bg-white border border-gray-200 p-6 hover:border-gray-400 transition-all group"
              >
                {/* Role Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{role.name}</h3>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Role</p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-600 mb-4 min-h-[2.5rem] font-light">
                  {role.description || "Không có mô tả"}
                </p>

                {/* Permissions */}
                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Key className="w-4 h-4 text-gray-400" />
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                      Permissions ({role.permissions?.length || 0})
                    </span>
                  </div>
                  {role.permissions?.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {role.permissions.slice(0, 3).map((perm) => (
                        <span
                          key={perm.name}
                          className="inline-flex items-center px-2 py-1 text-xs border border-gray-200 font-light"
                        >
                          {perm.name}
                        </span>
                      ))}
                      {role.permissions.length > 3 && (
                        <span className="inline-flex items-center px-2 py-1 text-xs text-gray-500 font-light">
                          +{role.permissions.length - 3} more
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic font-light">Chưa có permissions</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(role)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Sửa
                  </button>
                  <button
                    onClick={() => openDeleteConfirm(role.name)}
                    className="px-4 py-2 border border-gray-300 text-gray-600 hover:border-red-500 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* CREATE/EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-2xl shadow-2xl animate-scale-in max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-light tracking-tight">
                    {editMode ? "Chỉnh sửa Role" : "Tạo Role mới"}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {editMode ? `Cập nhật thông tin role: ${selectedRole?.name}` : "Thêm role mới vào hệ thống"}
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
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                {/* Role Name */}
                <div>
                  <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-2">
                    Tên Role *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={editMode}
                    className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light disabled:bg-gray-100"
                    placeholder="VD: MANAGER, STAFF..."
                  />
                  {editMode && (
                    <p className="text-xs text-gray-500 mt-1 font-light">Tên role không thể thay đổi</p>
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
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light resize-none"
                    placeholder="Mô tả vai trò và trách nhiệm..."
                  />
                </div>

                {/* Permissions */}
                <div>
                  <label className="block text-sm font-light uppercase tracking-wider text-gray-700 mb-3">
                    Permissions
                  </label>
                  <div className="border border-gray-200 p-4 max-h-64 overflow-y-auto">
                    {permissions.length === 0 ? (
                      <p className="text-sm text-gray-400 italic font-light text-center py-4">
                        Chưa có permissions nào
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {permissions.map((perm) => (
                          <label
                            key={perm.name}
                            className="flex items-start gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={formData.permissionName.includes(perm.name)}
                              onChange={() => togglePermission(perm.name)}
                              className="mt-0.5 w-4 h-4 border-gray-300"
                            />
                            <div className="flex-1">
                              <div className="font-medium text-sm">{perm.name}</div>
                              <div className="text-xs text-gray-500 font-light">
                                {perm.description || "Không có mô tả"}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-2 font-light">
                    Đã chọn: {formData.permissionName.length} permissions
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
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
        message="Bạn có chắc chắn muốn xóa role này không? Hành động này không thể hoàn tác."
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

export default RoleManagement;
