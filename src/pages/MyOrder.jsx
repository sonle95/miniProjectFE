import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Header from "./HomePage/Header";
import Footer from "./HomePage/Footer";
import { CheckCircle, Package, MapPin, CreditCard, Calendar } from "lucide-react";

import { API_BASE_URL } from '../config/api';
const formatCurrency = (value) => {
  const n = Number(value) || 0;
  return n.toLocaleString("vi-VN") + "₫";
};

function MyOrder() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = API_BASE_URL;

  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: { Authorization: `Bearer ${token}` },
    };
  };

  useEffect(() => {
    const fetchOrderDetail = async () => {
      if (!orderId) {
        setError("Không tìm thấy mã đơn hàng");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `${API_BASE_URL}/orders/${orderId}`,
          getAuthHeaders()
        );
        setOrder(response.data);
      } catch (err) {
        console.error("Error fetching order:", err);
        setError("Không thể tải thông tin đơn hàng. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetail();
  }, [orderId]);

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

  if (error || !order) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="pt-24 pb-20">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="border border-gray-300 p-12">
              <p className="text-sm text-gray-700 font-light mb-6">{error || "Không tìm thấy đơn hàng"}</p>
              <Link
                to="/"
                className="inline-block px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Về trang chủ
              </Link>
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
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          {/* Success Banner */}
          <div className="mb-12 text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 border-2 border-black flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-black" strokeWidth={1} />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-light tracking-tight mb-2">
              Đặt hàng thành công!
            </h1>
            <div className="w-20 h-px bg-black mx-auto mb-4"></div>
            <p className="text-sm font-light text-gray-600">
              Cảm ơn bạn đã đặt hàng. Chúng tôi sẽ xử lý đơn hàng của bạn sớm nhất có thể.
            </p>
          </div>

          {/* Order Information */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="border border-gray-200 p-8">
              <div className="flex items-center gap-3 mb-6">
                <Package className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
                <h2 className="text-xl font-light tracking-tight">Thông tin đơn hàng</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="py-3 border-b border-gray-100">
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                      Mã đơn hàng
                    </span>
                    <span className="text-sm font-light text-gray-900">
                      {order.orderNumber || `#${order.id}`}
                    </span>
                  </div>

                  <div className="py-3 border-b border-gray-100">
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                      Trạng thái đơn hàng
                    </span>
                    <span className="inline-flex items-center px-3 py-1 border border-black text-xs font-light">
                      {order.status}
                    </span>
                  </div>

                  <div className="py-3 border-b border-gray-100">
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                      Phương thức thanh toán
                    </span>
                    <span className="text-sm font-light text-gray-900">
                      {order.paymentMethod === "COD" && "Thanh toán khi nhận hàng"}
                      {order.paymentMethod === "VNPAY" && "VNPAY"}
                      {order.paymentMethod === "BANK_TRANSFER" && "Chuyển khoản ngân hàng"}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="py-3 border-b border-gray-100">
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                      Tổng tiền
                    </span>
                    <span className="text-lg font-light text-gray-900">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>

                  <div className="py-3 border-b border-gray-100">
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                      Trạng thái thanh toán
                    </span>
                    <span className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs font-light">
                      {order.paymentStatus}
                    </span>
                  </div>

                  <div className="py-3 border-b border-gray-100 flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-gray-400" strokeWidth={1.5} />
                    <div>
                      <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                        Ngày đặt hàng
                      </span>
                      <span className="text-sm font-light text-gray-900">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleString("vi-VN")
                          : "N/A"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            {order.address && (
              <div className="border border-gray-200 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <MapPin className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
                  <h2 className="text-xl font-light tracking-tight">Địa chỉ giao hàng</h2>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="py-2 border-b border-gray-100">
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                      Người nhận
                    </span>
                    <span className="font-light text-gray-900">
                      {order.address.firstName} {order.address.lastName}
                    </span>
                  </div>

                  <div className="py-2 border-b border-gray-100">
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                      Số điện thoại
                    </span>
                    <span className="font-light text-gray-900">{order.address.phone}</span>
                  </div>

                  <div className="py-2">
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                      Địa chỉ
                    </span>
                    <span className="font-light text-gray-900">
                      {order.address.street}, {order.address.ward}, {order.address.district},{" "}
                      {order.address.province}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Order Items */}
            <div className="border border-gray-200 p-8">
              <div className="flex items-center gap-3 mb-6">
                <CreditCard className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
                <h2 className="text-xl font-light tracking-tight">Sản phẩm đã đặt</h2>
              </div>

              {order.orderItems && order.orderItems.length > 0 ? (
                <div className="space-y-4">
                  {order.orderItems.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="flex gap-4 pb-4 border-b border-gray-100 last:border-0"
                    >
                      <div className="flex-grow">
                        <p className="text-sm font-light mb-1">{item.productName || "N/A"}</p>
                        <p className="text-xs text-gray-500 font-light mb-2">
                          Màu: {item.productVariant?.color || item.color || "-"} / Size:{" "}
                          {item.productVariant?.size || item.size || "N/A"}
                        </p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500 font-light">
                            Số lượng: {item.quantity}
                          </span>
                          <span className="text-sm font-light">
                            {formatCurrency(item.price)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Total */}
                  <div className="pt-4 border-t-2 border-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-light uppercase tracking-wider">
                        Tổng cộng
                      </span>
                      <span className="text-lg font-light">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-light text-gray-500 text-center py-4">
                  Không có sản phẩm
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <button
                onClick={() => navigate("/")}
                className="flex-1 h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
              >
                Tiếp tục mua sắm
              </button>
              <button
                onClick={() => navigate("/order-history")}
                className="flex-1 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Xem tất cả đơn hàng
              </button>
            </div>

            {/* Additional Info */}
            <div className="border border-gray-200 p-6 bg-gray-50">
              <p className="text-xs font-light text-gray-600 mb-3">
                📧 Chúng tôi đã gửi email xác nhận đến địa chỉ email của bạn
              </p>
              <p className="text-xs font-light text-gray-600">
                📦 Đơn hàng sẽ được giao trong vòng 3-5 ngày làm việc
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default MyOrder;
