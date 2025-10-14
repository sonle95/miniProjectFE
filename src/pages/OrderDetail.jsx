import { useEffect, useState } from "react";
import axios from "axios";
import { User, MapPin, CreditCard, Package, Calendar } from "lucide-react";

import { API_BASE_URL } from '../config/api';
const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return "0";
  return amount.toLocaleString("vi-VN");
};

function OrderDetail({ orderId }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: { Authorization: `Bearer ${token}` },
    };
  };

  useEffect(() => {
    const fetchOrderDetail = async () => {
      if (!orderId) return;

      setLoading(true);
      try {
        const response = await axios.get(
          `${API_BASE_URL}/orders/${orderId}`,
          getAuthHeaders()
        );
        setOrder(response.data);
      } catch (error) {
        console.error("Error fetching order detail:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetail();
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-16">
        <div className="w-1 h-12 bg-black animate-pulse"></div>
        <span className="text-xs tracking-wider text-gray-500 uppercase">
          Đang tải...
        </span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm font-light text-gray-500">Không tìm thấy đơn hàng</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ORDER INFO */}
      <div className="border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Package className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
          <h3 className="text-lg font-light tracking-tight">Thông tin đơn hàng</h3>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-xs font-light uppercase tracking-wider text-gray-500">
              Mã đơn hàng
            </span>
            <span className="font-light text-gray-900">{order.orderNumber}</span>
          </div>

          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-xs font-light uppercase tracking-wider text-gray-500">
              Tổng tiền
            </span>
            <span className="font-light text-gray-900">{formatCurrency(order.totalAmount)}₫</span>
          </div>

          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-xs font-light uppercase tracking-wider text-gray-500">
              Trạng thái
            </span>
            <span className="inline-flex items-center px-2 py-1 border border-gray-900 text-xs font-light">
              {order.status}
            </span>
          </div>

          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-xs font-light uppercase tracking-wider text-gray-500">
              Thanh toán
            </span>
            <span className="inline-flex items-center px-2 py-1 border border-gray-200 text-xs font-light">
              {order.paymentStatus}
            </span>
          </div>

          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-xs font-light uppercase tracking-wider text-gray-500">
              Phương thức
            </span>
            <span className="font-light text-gray-900">
              {order.paymentMethod || "N/A"}
            </span>
          </div>

          <div className="flex items-center gap-3 py-2">
            <Calendar className="w-4 h-4 text-gray-400" strokeWidth={1.5} />
            <div className="flex-1">
              <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                Ngày tạo
              </span>
              <span className="font-light text-gray-900">
                {order.createdAt
                  ? new Date(order.createdAt).toLocaleString("vi-VN")
                  : "N/A"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* USER INFO */}
      <div className="border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <User className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
          <h3 className="text-lg font-light tracking-tight">Thông tin người đặt</h3>
        </div>

        <div className="space-y-3 text-sm">
          <div className="py-2 border-b border-gray-100">
            <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
              Tên đăng nhập
            </span>
            <span className="font-light text-gray-900">{order.username || "N/A"}</span>
          </div>

          {order.user && (
            <>
              <div className="py-2 border-b border-gray-100">
                <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                  Họ tên
                </span>
                <span className="font-light text-gray-900">
                  {order.user.firstName} {order.user.lastName}
                </span>
              </div>

              <div className="py-2 border-b border-gray-100">
                <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                  Email
                </span>
                <span className="font-light text-gray-900">{order.user.email || "N/A"}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ADDRESS INFO */}
      {order.address && (
        <div className="border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <MapPin className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
            <h3 className="text-lg font-light tracking-tight">Địa chỉ giao hàng</h3>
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
                Địa chỉ chi tiết
              </span>
              <span className="font-light text-gray-900">
                {order.address.street}, {order.address.ward}, {order.address.district},{" "}
                {order.address.province}
              </span>
            </div>

            <div className="py-2 border-b border-gray-100">
              <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                Điện thoại
              </span>
              <span className="font-light text-gray-900">{order.address.phone}</span>
            </div>

            {order.address.addressDefault && (
              <div className="py-2">
                <span className="inline-flex items-center px-2 py-1 border border-gray-900 text-xs font-light">
                  Địa chỉ mặc định
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ORDER ITEMS */}
      <div className="border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <CreditCard className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
          <h3 className="text-lg font-light tracking-tight">Sản phẩm</h3>
        </div>

        {order.orderItems && order.orderItems.length > 0 ? (
          <div className="space-y-3">
            {order.orderItems.map((item, index) => {
              // Color mapping for display
              const colorMap = {
                'black': '#000000',
                'white': '#FFFFFF',
                'red': '#FF0000',
                'blue': '#0000FF',
                'green': '#00FF00',
                'yellow': '#FFFF00',
                'pink': '#FFC0CB',
                'purple': '#800080',
                'orange': '#FFA500',
                'brown': '#8B4513',
                'gray': '#808080',
                'grey': '#808080',
                'navy': '#000080',
                'beige': '#F5F5DC',
                'khaki': '#F0E68C',
              };

              const color = item.productVariant?.color || item.color || '-';
              const colorHex = colorMap[color.toLowerCase()] || '#ccc';

              return (
                <div key={item.id || index} className="border border-gray-200 p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                        Sản phẩm
                      </span>
                      <span className="font-light text-gray-900">
                        {item.productName || "N/A"}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                        Mã sản phẩm
                      </span>
                      <span className="font-light text-gray-700 font-mono text-xs">
                        {item.productSku || item.sku || "N/A"}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                        Màu sắc
                      </span>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-5 h-5 border border-gray-300 rounded-sm"
                          style={{ backgroundColor: colorHex }}
                          title={color}
                        />
                        <span className="font-light text-gray-900 capitalize">{color}</span>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                        Kích thước
                      </span>
                      <span className="font-light text-gray-900">
                        {item.productVariant?.size || item.size || "N/A"}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                        Số lượng
                      </span>
                      <span className="font-light text-gray-900">x{item.quantity}</span>
                    </div>

                    <div className="flex justify-between pt-2 border-t border-gray-100">
                      <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                        Giá
                      </span>
                      <span className="font-light text-gray-900">
                        {formatCurrency(item.price)}₫
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm font-light text-gray-500 text-center py-4">
            Không có sản phẩm
          </p>
        )}
      </div>

      {/* COUPON INFO */}
      {order.coupon && (
        <div className="border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <CreditCard className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
            <h3 className="text-lg font-light tracking-tight">Mã giảm giá</h3>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                Mã
              </span>
              <span className="font-light text-gray-900">{order.coupon.code}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                Giảm giá
              </span>
              <span className="font-light text-gray-900">{order.coupon.discount}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrderDetail;
