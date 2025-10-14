import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import CreateStock from "./CreateStock";
import EditStock from "./EditStock";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import { Edit2, Trash2, ChevronLeft, ChevronRight, Package } from "lucide-react";

import { API_BASE_URL } from '../config/api';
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

  // ========== NOTIFICATION & CONFIRM MODAL STATES ==========
  const [notification, setNotification] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    stockId: null,
  });

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // ========== NOTIFICATION HELPER ==========
  const showNotification = (type, title, message) => {
    setNotification({ isOpen: true, type, title, message });
  };

  const closeNotification = () => {
    setNotification({ ...notification, isOpen: false });
  };

  // ========== FETCH STOCKS ==========
  const fetchStocks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${API_BASE_URL}/stocks/page?page=${page}&size=${pageSize}&sortDir=${sortDir}`,
        getAuthHeaders()
      );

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
      showNotification("error", "Lỗi", "Không thể tải danh sách kho hàng");
    } finally {
      setLoading(false);
    }
  }, [page, sortDir, getAuthHeaders]);

  // ========== HANDLERS ==========
  const handleStockActionSuccess = () => {
    const wasAdding = isAddModalOpen;
    setIsAddModalOpen(false);
    setEditStockId(null);
    fetchStocks();

    // Show success notification
    if (wasAdding) {
      showNotification("success", "Thành công", "Thêm kho hàng thành công!");
    } else {
      showNotification("success", "Thành công", "Cập nhật kho hàng thành công!");
    }
  };

  const handleSortChange = (newSortDir) => {
    setSortDir(newSortDir);
    setPage(0);
  };

  const handleOpenEditModal = (id) => {
    setIsAddModalOpen(false);
    setEditStockId(id);
  };

  const handleCloseEditModal = () => {
    setEditStockId(null);
  };

  // ========== DELETE STOCK ==========
  const openDeleteConfirm = (id) => {
    setConfirmDialog({ isOpen: true, stockId: id });
  };

  const closeDeleteConfirm = () => {
    setConfirmDialog({ isOpen: false, stockId: null });
  };

  const handlingDelete = async () => {
    const id = confirmDialog.stockId;
    try {
      await axios.delete(`${API_BASE_URL}/stocks/${id}`, getAuthHeaders());
      showNotification("success", "Thành công", "Xóa kho hàng thành công!");

      // Nếu xóa item cuối cùng của trang và không phải trang đầu
      if (stocks.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        fetchStocks();
      }
    } catch (error) {
      console.error("Error deleting stock:", error);
      showNotification(
        "error",
        "Lỗi",
        error.response?.data?.message || "Có lỗi khi xóa kho hàng!"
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

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchStocks();
  }, [fetchStocks]);

  return (
    <div className="w-full min-h-screen pt-1 px-4 pb-8">
      <div className="max-w-[1600px] mx-auto">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-baseline gap-4 mb-2">
            <h1 className="text-3xl font-light tracking-tight">Stock Management</h1>
            <span className="text-sm font-light text-gray-500">
              {totalElements} kho hàng
            </span>
          </div>
          <div className="w-20 h-px bg-black"></div>
        </div>

        {/* ACTIONS */}
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            {/* Sort Dropdown */}
            <div className="flex items-center gap-3">
              <label className="text-xs font-light uppercase tracking-wider text-gray-500">
                Sắp xếp
              </label>
              <select
                value={sortDir}
                onChange={(e) => handleSortChange(e.target.value)}
                className="h-10 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              >
                <option value="desc">Số lượng giảm dần</option>
                <option value="asc">Số lượng tăng dần</option>
              </select>
            </div>

            {/* Add Button */}
            <button
              className="h-12 px-6 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors whitespace-nowrap"
              onClick={() => {
                setIsAddModalOpen(true);
                setEditStockId(null);
              }}
            >
              + Tạo kho hàng
            </button>
          </div>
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
                    Tên sản phẩm
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Số lượng
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Mã kho
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Variant ID
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-light uppercase tracking-wider text-gray-500">
                    Thao tác
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-1 h-12 bg-black animate-pulse"></div>
                        <span className="text-xs tracking-wider text-gray-500 uppercase">
                          Đang tải...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : stocks.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Package className="w-12 h-12 text-gray-300" strokeWidth={1} />
                        <p className="text-sm font-light text-gray-500">
                          Chưa có kho hàng nào
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  stocks.map((stock) => (
                    <tr
                      key={stock.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm font-light text-gray-700">
                        {stock.id}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-900">
                        <span className="font-medium">
                          {stock.productVariant?.product?.name || stock.productName || '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-900">
                        <span className="inline-flex items-center gap-2">
                          <span className="font-normal">{stock.quantity}</span>
                          <span className="text-xs text-gray-500">sản phẩm</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-700">
                        {stock.warehouseCode}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-600">
                        <span className="inline-flex items-center px-2 py-1 border border-gray-200 text-xs">
                          {stock.productVariantId}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => handleOpenEditModal(stock.id)}
                            title="Sửa"
                            className="text-gray-600 hover:text-black transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(stock.id)}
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
          {!loading && stocks.length > 0 && totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs font-light text-gray-600">
                Trang <span className="text-black">{page + 1}</span> / {totalPages}
                <span className="mx-2">·</span>
                <span className="text-black">{stocks.length}</span> / {totalElements} kho hàng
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
            setEditStockId(null);
          }}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] bg-white border border-gray-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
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
        message="Bạn có chắc chắn muốn xóa kho hàng này không? Hành động này không thể hoàn tác."
        confirmText="Xóa"
        cancelText="Hủy"
        variant="danger"
      />
    </div>
  );
}

export default Stock;
