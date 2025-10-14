// src/components/CartManager.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import Header from "./HomePage/Header";
import Footer from "./HomePage/Footer";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";

import { API_BASE_URL } from '../config/api';

const CartManager = () => {
  const [cart, setCart] = useState({ cartItems: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Modal states
  const [notification, setNotification] = useState({ show: false, message: "", type: "success" });
  const [confirmModal, setConfirmModal] = useState({ show: false, action: null, itemId: null });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchCart = async () => {
    setLoading(true);
    try {
      if (!localStorage.getItem("accessToken")) {
        setError("Bạn chưa đăng nhập. Vui lòng đăng nhập.");
        return;
      }
      const response = await axios.get(`${API_BASE_URL}/carts`, getAuthHeaders());
      setCart(response.data || { cartItems: [] });
      setError(null);
    } catch (err) {
      console.error("Error fetching cart:", err);
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      } else {
        setError("Không thể tải giỏ hàng. Vui lòng thử lại sau.");
      }
    } finally {
      setLoading(false);
    }
  };

  const addItemToCart = async (productVariantId, quantity) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/carts/add`,
        { productVariantId, quantity },
        getAuthHeaders()
      );
      setCart(response.data || { cartItems: [] });
      setNotification({
        show: true,
        message: "Thêm sản phẩm vào giỏ thành công!",
        type: "success"
      });

      // Dispatch event to update cart count in Header
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      console.error("Error adding item:", err);
      setNotification({
        show: true,
        message: `Lỗi khi thêm sản phẩm: ${err.response?.data?.message || err.message}`,
        type: "error"
      });
    }
  };

  const handleRemoveItemClick = (cartItemId) => {
    setConfirmModal({
      show: true,
      action: "removeItem",
      itemId: cartItemId
    });
  };

  const removeItemFromCart = async (cartItemId) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/carts/remove/${cartItemId}`, getAuthHeaders());
      setCart(response.data || { cartItems: [] });

      // Dispatch event to update cart count in Header
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      console.error("Error removing item:", err);
      setNotification({
        show: true,
        message: `Lỗi khi xóa sản phẩm: ${err.response?.data?.message || err.message}`,
        type: "error"
      });
    }
  };

  const updateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      if (newQuantity === 0) handleRemoveItemClick(cartItemId);
      return;
    }
    try {
      const response = await axios.put(
        `${API_BASE_URL}/carts/update-quantity/${cartItemId}/${newQuantity}`,
        null,
        getAuthHeaders()
      );
      setCart(response.data || { cartItems: [] });

      // Dispatch event to update cart count in Header
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      console.error("Error updating quantity:", err);
      setNotification({
        show: true,
        message: `Lỗi khi cập nhật số lượng: ${err.response?.data?.message || err.message}`,
        type: "error"
      });
    }
  };

  const checkout = () => {
    navigate("/checkout", { state: cart });
  };

  const handleClearCartClick = () => {
    setConfirmModal({
      show: true,
      action: "clearCart",
      itemId: null
    });
  };

  const clearCart = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/carts/clear`, getAuthHeaders());
      setCart({ cartItems: [] });

      // Dispatch event to update cart count in Header
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      console.error("Error clearing cart:", err);
      setNotification({
        show: true,
        message: `Lỗi khi xóa giỏ hàng: ${err.response?.data?.message || err.message}`,
        type: "error"
      });
    }
  };

  const handleConfirmAction = () => {
    const { action, itemId } = confirmModal;
    setConfirmModal({ show: false, action: null, itemId: null });

    if (action === "removeItem") {
      removeItemFromCart(itemId);
    } else if (action === "clearCart") {
      clearCart();
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const totalAmount = cart.cartItems.reduce(
    (total, item) => total + parseFloat(item.unitPrice || 0) * item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-24 pb-20">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
          {/* Header Section */}
          <header className="mb-12">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-4xl md:text-5xl font-light tracking-tight">Giỏ hàng</h1>
              <Link to="/" className="text-xs text-gray-500 hover:text-black uppercase tracking-wider transition-colors">
                Tiếp tục mua sắm
              </Link>
            </div>
            <div className="w-20 h-px bg-black"></div>
          </header>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32">
              <div className="w-1 h-12 bg-black animate-pulse mb-4"></div>
              <p className="text-xs tracking-wider text-gray-500 uppercase">Đang tải...</p>
            </div>
          ) : error ? (
            <div className="border border-gray-300 p-12 text-center">
              <p className="text-sm text-gray-700 font-light mb-6">{error}</p>
              <Link
                to="/login"
                className="inline-block px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Đăng nhập ngay
              </Link>
            </div>
          ) : cart.cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-gray-500">
              <svg className="w-16 h-16 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h2 className="text-2xl font-light tracking-tight mb-2">Giỏ hàng trống</h2>
              <p className="text-sm font-light text-gray-500 mb-8">Bạn chưa có sản phẩm nào trong giỏ hàng</p>
              <Link
                to="/"
                className="px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Khám phá sản phẩm
              </Link>
            </div>
          ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-6">
              {cart.cartItems.map((item) => {
                const unitPrice = parseFloat(item.unitPrice || 0);
                const totalItemPrice = item.quantity * unitPrice;

                // Xử lý imageUrl - ưu tiên imageUrl, fallback về url
                let imageUrl = null;
                const rawUrl = item.imageUrl || item.url;

                if (rawUrl) {
                  imageUrl = rawUrl.startsWith('http')
                    ? rawUrl
                    : `${API_BASE_URL}${rawUrl}`;
                }

                return (
                  <article
                    key={item.id}
                    className="border border-gray-200 p-6 hover:border-black transition-colors"
                  >
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={item.productName}
                            className="w-full md:w-32 aspect-[3/4] object-cover bg-gray-100"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextElementSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div
                          className="w-full md:w-32 aspect-[3/4] bg-gray-100 flex items-center justify-center"
                          style={{ display: imageUrl ? 'none' : 'flex' }}
                        >
                          <svg className="w-12 h-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      </div>

                      {/* Product Info */}
                      <div className="flex-grow">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-light tracking-wide mb-2">
                              {item.productName || "Sản phẩm"}
                            </h3>
                            <div className="space-y-1 text-xs text-gray-500 uppercase tracking-wider">
                              <p>Màu: <span className="text-black">{item.color}</span></p>
                              <p>Size: <span className="text-black">{item.size}</span></p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleRemoveItemClick(item.id)}
                            className="text-gray-400 hover:text-black transition-colors"
                            title="Xóa sản phẩm"
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>

                        {/* Price and Quantity */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-gray-200">
                          <p className="text-xl font-light">
                            {unitPrice.toLocaleString("vi-VN")}₫
                          </p>

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-6">
                            <div className="flex items-center border border-gray-300">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-10 h-10 text-sm font-light hover:bg-gray-100 transition-colors disabled:opacity-30"
                                disabled={item.quantity <= 1}
                              >
                                −
                              </button>
                              <span className="w-12 h-10 flex items-center justify-center text-sm font-light border-x border-gray-300">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-10 h-10 text-sm font-light hover:bg-gray-100 transition-colors"
                              >
                                +
                              </button>
                            </div>

                            <div className="text-right">
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Tổng</p>
                              <p className="text-lg font-light">
                                {totalItemPrice.toLocaleString("vi-VN")}₫
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="border border-gray-200 p-8 sticky top-28">
                <h2 className="text-xl font-light tracking-tight mb-8">Tóm tắt đơn hàng</h2>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between text-sm font-light">
                    <span className="text-gray-500 uppercase tracking-wider">Tạm tính</span>
                    <span>{totalAmount.toLocaleString("vi-VN")}₫</span>
                  </div>
                  <div className="flex justify-between text-sm font-light">
                    <span className="text-gray-500 uppercase tracking-wider">Vận chuyển</span>
                    <span>Miễn phí</span>
                  </div>
                  <div className="border-t border-gray-200 pt-4 flex justify-between text-lg font-light">
                    <span className="uppercase tracking-wider">Tổng cộng</span>
                    <span>{totalAmount.toLocaleString("vi-VN")}₫</span>
                  </div>
                </div>

                <button
                  onClick={checkout}
                  className="w-full h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors mb-3"
                >
                  Thanh toán
                </button>

                <button
                  onClick={handleClearCartClick}
                  className="w-full h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
                >
                  Xóa giỏ hàng
                </button>

                {/* Additional Info */}
                <div className="mt-8 pt-8 border-t border-gray-200 space-y-4 text-xs text-gray-500 font-light">
                  <div className="flex items-start gap-3">
                    <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Miễn phí vận chuyển cho đơn hàng trên 500.000₫</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Đổi trả trong vòng 30 ngày</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
      </main>

      <Footer />

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notification.show}
        onClose={() => setNotification({ show: false, message: "", type: "success" })}
        message={notification.message}
        type={notification.type}
      />

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={confirmModal.show}
        onClose={() => setConfirmModal({ show: false, action: null, itemId: null })}
        onConfirm={handleConfirmAction}
        title={confirmModal.action === "clearCart" ? "Xác nhận xóa giỏ hàng" : "Xác nhận xóa sản phẩm"}
        message={confirmModal.action === "clearCart" ? "Bạn có chắc muốn xóa toàn bộ giỏ hàng?" : "Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?"}
      />
    </div>
  );
};

export default CartManager;
