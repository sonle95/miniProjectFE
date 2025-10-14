import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import OrderDetail from "./OrderDetail";
import { Edit2, Trash2, ChevronLeft, ChevronRight, ShoppingBag, Eye, X } from "lucide-react";

import { API_BASE_URL } from '../config/api';

const ORDER_STATUSES = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"];

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return "0";
  return amount.toLocaleString("vi-VN");
};

function Order() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [newPaymentStatus, setNewPaymentStatus] = useState("");

  // Detail modal state
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // Pagination & Sort states
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [sortDir, setSortDir] = useState("desc");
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
    orderId: null,
  });

  // ========== NOTIFICATION HELPER ==========
  const showNotification = (type, title, message) => {
    setNotification({ isOpen: true, type, title, message });
  };

  const closeNotification = () => {
    setNotification({ ...notification, isOpen: false });
  };

  // Lấy token cho request
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: { Authorization: `Bearer ${token}` },
    };
  }, []);

  // Gọi API lấy danh sách orders
  const getOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${API_BASE_URL}/orders/page?page=${page}&size=${pageSize}&sortDir=${sortDir}`,
        getAuthHeaders()
      );

      // Xử lý response pagination
      if (res.data.content) {
        setOrders(res.data.content);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
      } else {
        setOrders(res.data);
        setTotalPages(1);
        setTotalElements(res.data.length);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
      setTotalPages(0);
      setTotalElements(0);
      showNotification("error", "Lỗi", "Không thể tải danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  }, [page, sortDir, getAuthHeaders]);

  useEffect(() => {
    getOrders();
  }, [getOrders]);

  // ========== DELETE ORDER ==========
  const openDeleteConfirm = (id) => {
    setConfirmDialog({ isOpen: true, orderId: id });
  };

  const closeDeleteConfirm = () => {
    setConfirmDialog({ isOpen: false, orderId: null });
  };

  const handlingDelete = async () => {
    const id = confirmDialog.orderId;
    try {
      await axios.delete(`${API_BASE_URL}/orders/${id}`, getAuthHeaders());
      showNotification("success", "Thành công", "Xóa đơn hàng thành công!");

      // Nếu xóa item cuối cùng của trang và không phải trang đầu
      if (orders.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        getOrders();
      }
    } catch (error) {
      console.error("Error deleting order:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Có lỗi khi xóa đơn hàng!"
      );
    }
  };

  // Mở modal cập nhật
  const openUpdateModal = (order) => {
    setCurrentOrder(order);
    setNewStatus(order.status);
    setNewPaymentStatus(order.paymentStatus);
    setIsModalOpen(true);
  };

  // ========== DETAIL MODAL ==========
  const openDetailModal = (orderId) => {
    setSelectedOrderId(orderId);
    setIsDetailModalOpen(true);
  };

  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedOrderId(null);
  };

  // Update order status + payment status
  const handlingUpdate = async () => {
    if (!currentOrder || !newStatus) return;

    try {
      // Update order status
      await axios.put(
        `${API_BASE_URL}/orders/${currentOrder.id}/status`,
        { newStatus },
        getAuthHeaders()
      );

      // Update payment status
      await axios.put(
        `${API_BASE_URL}/orders/${currentOrder.id}/payment-status`,
        { paymentStatus: newPaymentStatus },
        getAuthHeaders()
      );

      setIsModalOpen(false);
      getOrders();
      showNotification(
        "success",
        "Thành công",
        `Cập nhật đơn hàng #${currentOrder.orderNumber} thành công!`
      );
    } catch (error) {
      console.error("Error updating order:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Có lỗi khi cập nhật đơn hàng!"
      );
    }
  };

  // Pagination handlers
  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
    }
  };

  const handleSortChange = (newSortDir) => {
    setSortDir(newSortDir);
    setPage(0);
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
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-baseline gap-4 mb-2">
            <h1 className="text-3xl font-light tracking-tight">Order Management</h1>
            <span className="text-sm font-light text-gray-500">
              {totalElements} đơn hàng
            </span>
          </div>
          <div className="w-20 h-px bg-black"></div>
        </div>

        {/* ACTIONS */}
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-3">
            <label className="text-xs font-light uppercase tracking-wider text-gray-500">
              Sắp xếp
            </label>
            <select
              value={sortDir}
              onChange={(e) => handleSortChange(e.target.value)}
              className="h-10 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
            >
              <option value="desc">Ngày đặt mới nhất</option>
              <option value="asc">Ngày đặt cũ nhất</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Mã đơn
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Người dùng
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Sản phẩm
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Tổng tiền
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Thanh toán
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Ngày tạo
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
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <ShoppingBag className="w-12 h-12 text-gray-300" strokeWidth={1} />
                        <p className="text-sm font-light text-gray-500">
                          Không có đơn hàng nào
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-light text-gray-700">
                        {order.id}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-900">
                        {order.orderNumber}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-700">
                        {order.username}
                      </td>
                      <td className="px-6 py-4 text-xs">
                        {order.orderItems && order.orderItems.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {order.orderItems.map((item) => (
                              <span
                                key={item.id}
                                className="inline-block border border-gray-200 px-2 py-1 text-gray-700 font-light"
                              >
                                {item.productName || "Sản phẩm"} (x{item.quantity})
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic font-light">
                            Không có sản phẩm
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-900">
                        {formatCurrency(order.totalAmount)}₫
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 border border-gray-200 text-xs font-light">
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 border border-gray-200 text-xs font-light">
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-600">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString("vi-VN")
                          : "N/A"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => openDetailModal(order.id)}
                            title="Xem chi tiết"
                            className="text-gray-600 hover:text-black transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openUpdateModal(order)}
                            title="Cập nhật"
                            className="text-gray-600 hover:text-black transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(order.id)}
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

          {/* Pagination */}
          {!loading && orders.length > 0 && totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs font-light text-gray-600">
                Trang <span className="text-black">{page + 1}</span> / {totalPages}
                <span className="mx-2">·</span>
                <span className="text-black">{orders.length}</span> / {totalElements} đơn hàng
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

      {/* Modal Update */}
      {isModalOpen && currentOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-white border border-gray-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8">
              {/* Header */}
              <div className="mb-8">
                <h3 className="text-3xl font-light tracking-tight mb-2">
                  Cập nhật đơn hàng #{currentOrder.orderNumber}
                </h3>
                <div className="w-20 h-px bg-black"></div>
              </div>

              {/* Thông tin đơn hàng */}
              <div className="mb-6 p-4 border border-gray-200">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                      Người dùng
                    </span>
                    <div className="mt-1 font-light text-gray-900">
                      {currentOrder.username}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                      Tổng tiền
                    </span>
                    <div className="mt-1 font-light text-gray-900">
                      {formatCurrency(currentOrder.totalAmount)}₫
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                      Trạng thái hiện tại
                    </span>
                    <div className="mt-1">
                      <span className="inline-flex items-center px-2 py-1 border border-gray-200 text-xs font-light">
                        {currentOrder.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Status */}
              <div className="mb-6">
                <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                  Trạng thái mới
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Status */}
              <div className="mb-8">
                <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                  Trạng thái thanh toán
                </label>
                <select
                  value={newPaymentStatus}
                  onChange={(e) => setNewPaymentStatus(e.target.value)}
                  className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                >
                  {PAYMENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handlingUpdate}
                  className="flex-1 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
                >
                  Lưu thay đổi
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
        message="Bạn có chắc chắn muốn xóa đơn hàng này không? Hành động này không thể hoàn tác."
        confirmText="Xóa"
        cancelText="Hủy"
        variant="danger"
      />

      {/* ORDER DETAIL MODAL */}
      {isDetailModalOpen && selectedOrderId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-fade-in">
          <div
            className="absolute inset-0"
            onClick={closeDetailModal}
          />
          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl transform transition-transform duration-300 ease-in-out animate-slide-left flex flex-col">
            <div className="flex-shrink-0 p-8 pb-0">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                <div>
                  <h2 className="text-2xl font-light tracking-tight">Chi tiết đơn hàng</h2>
                  <div className="w-12 h-px bg-black mt-2"></div>
                </div>
                <button
                  className="w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black transition-colors"
                  onClick={closeDetailModal}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-8 pb-8">
              <OrderDetail orderId={selectedOrderId} />
            </div>
          </div>
        </div>
      )}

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

export default Order;
