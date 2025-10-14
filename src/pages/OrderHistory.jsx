import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Header from "./HomePage/Header";
import Footer from "./HomePage/Footer";
import { Package, Calendar, Eye, ChevronLeft, ChevronRight } from "lucide-react";

import { API_BASE_URL } from '../config/api';
const formatCurrency = (value) => {
  const n = Number(value) || 0;
  return n.toLocaleString("vi-VN") + "₫";
};

function OrderHistory() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  const API_BASE_URL = API_BASE_URL;

  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: { Authorization: `Bearer ${token}` },
    };
  };

  useEffect(() => {
    const fetchMyOrders = async () => {
      if (!localStorage.getItem("accessToken")) {
        setError("Bạn chưa đăng nhập. Vui lòng đăng nhập để xem đơn hàng.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `${API_BASE_URL}/orders/me?page=${page}&size=${pageSize}&sortDir=desc`,
          getAuthHeaders()
        );

        // Xử lý response pagination
        if (response.data.content) {
          setOrders(response.data.content);
          setTotalPages(response.data.totalPages || 0);
          setTotalElements(response.data.totalElements || 0);
        } else {
          setOrders(response.data || []);
          setTotalPages(1);
          setTotalElements(response.data.length || 0);
        }
      } catch (err) {
        console.error("Error fetching orders:", err);
        if (err.response && (err.response.status === 401 || err.response.status === 403)) {
          setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
        } else {
          setError("Không thể tải danh sách đơn hàng. Vui lòng thử lại sau.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, [page]);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="pt-24 pb-20">
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-1 h-12 bg-black animate-pulse mb-4"></div>
            <p className="text-xs tracking-wider text-gray-500 uppercase">Đang tải...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="pt-24 pb-20">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="border border-gray-300 p-12">
              <p className="text-sm text-gray-700 font-light mb-6">{error}</p>
              {error.includes("đăng nhập") && (
                <Link
                  to="/login"
                  className="inline-block px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
                >
                  Đăng nhập
                </Link>
              )}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-24 pb-20">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-4xl md:text-5xl font-light tracking-tight">Đơn hàng của tôi</h1>
              <span className="text-sm font-light text-gray-500">
                {totalElements} đơn hàng
              </span>
            </div>
            <div className="w-20 h-px bg-black"></div>
          </div>

          {/* Orders List */}
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-gray-500">
              <Package className="w-16 h-16 mb-6" strokeWidth={1} />
              <h2 className="text-2xl font-light tracking-tight mb-2">Chưa có đơn hàng</h2>
              <p className="text-sm font-light text-gray-500 mb-8">
                Bạn chưa có đơn hàng nào
              </p>
              <Link
                to="/"
                className="px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Tiếp tục mua sắm
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-6">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-gray-200 p-6 hover:border-black transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                      <div className="flex items-center gap-4 mb-4 md:mb-0">
                        <Package className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
                        <div>
                          <p className="text-sm font-light text-gray-500 uppercase tracking-wider mb-1">
                            Mã đơn hàng
                          </p>
                          <p className="text-lg font-light">
                            {order.orderNumber || `#${order.id}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" strokeWidth={1.5} />
                          <span className="text-xs font-light text-gray-500">
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString("vi-VN")
                              : "N/A"}
                          </span>
                        </div>
                        <button
                          onClick={() => navigate(`/my-order/${order.id}`)}
                          className="flex items-center gap-2 px-4 py-2 border border-gray-300 hover:border-black transition-colors text-xs font-light uppercase tracking-wider"
                        >
                          <Eye className="w-4 h-4" />
                          Xem chi tiết
                        </button>
                      </div>
                    </div>

                    {/* Order Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                      <div className="border-l-2 border-gray-200 pl-4">
                        <p className="text-xs font-light uppercase tracking-wider text-gray-500 mb-1">
                          Trạng thái
                        </p>
                        <span className="inline-flex items-center px-3 py-1 border border-black text-xs font-light">
                          {order.status}
                        </span>
                      </div>

                      <div className="border-l-2 border-gray-200 pl-4">
                        <p className="text-xs font-light uppercase tracking-wider text-gray-500 mb-1">
                          Thanh toán
                        </p>
                        <div className="space-y-1">
                          <span className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs font-light">
                            {order.paymentStatus}
                          </span>
                          <p className="text-xs text-gray-500 font-light">
                            {order.paymentMethod === "COD" && "Thanh toán khi nhận hàng"}
                            {order.paymentMethod === "VNPAY" && "VNPAY"}
                            {order.paymentMethod === "BANK_TRANSFER" && "Chuyển khoản"}
                          </p>
                        </div>
                      </div>

                      <div className="border-l-2 border-gray-200 pl-4">
                        <p className="text-xs font-light uppercase tracking-wider text-gray-500 mb-1">
                          Tổng tiền
                        </p>
                        <p className="text-xl font-light">{formatCurrency(order.totalAmount)}</p>
                      </div>
                    </div>

                    {/* Order Items Preview */}
                    {order.orderItems && order.orderItems.length > 0 && (
                      <div className="pt-6 border-t border-gray-200">
                        <p className="text-xs font-light uppercase tracking-wider text-gray-500 mb-3">
                          Sản phẩm ({order.orderItems.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {order.orderItems.slice(0, 3).map((item, index) => (
                            <span
                              key={item.id || index}
                              className="inline-block border border-gray-200 px-3 py-1 text-xs font-light text-gray-700"
                            >
                              {item.productName || "Sản phẩm"} (x{item.quantity})
                            </span>
                          ))}
                          {order.orderItems.length > 3 && (
                            <span className="inline-block border border-gray-200 px-3 py-1 text-xs font-light text-gray-500">
                              +{order.orderItems.length - 3} sản phẩm khác
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-200 pt-8">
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
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default OrderHistory;
