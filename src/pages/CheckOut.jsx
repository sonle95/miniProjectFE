import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import Header from "./HomePage/Header";
import Footer from "./HomePage/Footer";
import { createVNPayPayment } from "./PaymentService";

import { API_BASE_URL } from '../config/api';
// Component thông báo tùy chỉnh
const CustomMessage = ({ message, type, onClose }) => {
  if (!message) return null;

  return (
    <div className={`fixed top-28 right-6 z-50 p-6 border max-w-md animate-slide-in ${
      type === 'success' ? 'bg-white border-black text-black' : 'bg-white border-gray-300 text-gray-900'
    }`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-light">{message}</p>
        <button onClick={onClose} className="ml-6 text-xl leading-none hover:opacity-70 font-light">&times;</button>
      </div>
    </div>
  );
};

function Checkout() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState({ text: null, type: "" });

  const [isAddressConfirmed, setIsAddressConfirmed] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const API_BASE_URL = API_BASE_URL;

  const clearMessage = useCallback(() => setMessage({ text: null, type: "" }), []);

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return { headers: { Authorization: `Bearer ${token}` } };
  }, []);

  // --- LOGIC GIỎ HÀNG ---
  const fetchCartForCheckout = useCallback(async () => {
    clearMessage();
    try {
      if (!localStorage.getItem("accessToken")) {
        setError("Bạn chưa đăng nhập. Vui lòng đăng nhập.");
        return;
      }
      const response = await axios.get(`${API_BASE_URL}/carts`, getAuthHeaders());
      setCartItems(response.data?.cartItems || []);
    } catch (err) {
      console.error("Error fetching cart:", err);
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      } else {
        setError("Không thể tải giỏ hàng để thanh toán.");
      }
    }
  }, [getAuthHeaders, clearMessage]);

  // --- LOGIC ĐỊA CHỈ ---
  const [address, setAddress] = useState({
    street: "",
    province: "",
    district: "",
    ward: "",
    phone: "",
    firstName: "",
    lastName: "",
    addressDefault: true,
  });

  const [savedAddressId, setSavedAddressId] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState(null);

  const fetchUserAddresses = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/addresses/me`, getAuthHeaders());
      const addresses = response.data || [];
      console.log('📍 Fetched addresses:', addresses);
      setSavedAddresses(addresses);

      if (addresses.length > 0) {
        const defaultAddress = addresses.find((addr) => addr.addressDefault);
        console.log('🏠 Default address found:', defaultAddress);
        const addressToSelect = defaultAddress || addresses[0];
        console.log('✅ Selected address:', addressToSelect);

        setSelectedAddressId(addressToSelect.id);
        setSavedAddressId(addressToSelect.id);
        setIsAddressConfirmed(true);
        setAddress({
          ...addressToSelect,
          addressDefault: !!addressToSelect.addressDefault,
        });
        setShowAddressForm(false);
      } else {
        setSelectedAddressId(null);
        setSavedAddressId(null);
        setIsAddressConfirmed(false);
        setAddress({
          street: "",
          province: "",
          district: "",
          ward: "",
          phone: "",
          firstName: "",
          lastName: "",
          addressDefault: true,
        });
        setShowAddressForm(true);
      }
    } catch (err) {
      console.error("Error fetching addresses:", err);
      setSelectedAddressId(null);
      setSavedAddressId(null);
      setIsAddressConfirmed(false);
      setShowAddressForm(true);
    }
  }, [getAuthHeaders]);

  const handleSelectAddress = (addrId) => {
    clearMessage();
    const selected = savedAddresses.find((addr) => addr.id === addrId);
    if (selected) {
      setSelectedAddressId(addrId);
      setSavedAddressId(addrId);
      setAddress({ ...selected, addressDefault: !!selected.addressDefault });
      setIsAddressConfirmed(true);
      setShowAddressForm(false);
    }
  };

  const handleEditAddress = (addrId, e) => {
    e.stopPropagation(); // Prevent triggering select
    clearMessage();
    const selected = savedAddresses.find((addr) => addr.id === addrId);
    if (selected) {
      setSelectedAddressId(addrId);
      setSavedAddressId(addrId);
      setAddress({ ...selected, addressDefault: !!selected.addressDefault });
      setIsAddressConfirmed(false);
      setShowAddressForm(true);
    }
  };

  const handleDeleteAddress = async () => {
    if (!addressToDelete) return;

    try {
      await axios.delete(`${API_BASE_URL}/addresses/${addressToDelete}`, getAuthHeaders());

      setMessage({ text: "Đã xóa địa chỉ thành công!", type: "success" });

      // Reset states if deleted address was selected
      if (selectedAddressId === addressToDelete) {
        setSelectedAddressId(null);
        setSavedAddressId(null);
        setIsAddressConfirmed(false);
      }

      // Refresh addresses
      await fetchUserAddresses();

      setShowDeleteConfirm(false);
      setAddressToDelete(null);
    } catch (err) {
      console.error("Error deleting address:", err);
      setMessage({
        text: err.response?.data?.message || "Không thể xóa địa chỉ. Vui lòng thử lại.",
        type: "error",
      });
      setShowDeleteConfirm(false);
      setAddressToDelete(null);
    }
  };

  const openDeleteConfirm = (addrId, e) => {
    e.stopPropagation(); // Prevent triggering select
    setAddressToDelete(addrId);
    setShowDeleteConfirm(true);
  };

  useEffect(() => {
    if (localStorage.getItem("accessToken")) {
      Promise.all([fetchCartForCheckout(), fetchUserAddresses()]).finally(() => {
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [fetchCartForCheckout, fetchUserAddresses]);

  const handlingOnchangeAddress = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
    setIsAddressConfirmed(false);
    if (selectedAddressId !== null) {
      setSelectedAddressId(null);
    }
  };

  const handlingConfirmAddress = async (e) => {
    e.preventDefault();
    clearMessage();

    const requiredFields = ["firstName", "lastName", "phone", "street", "province", "district", "ward"];
    const isFormValid = requiredFields.every((field) => address[field] && address[field].trim() !== "");

    if (!isFormValid) {
      setMessage({
        text: "Vui lòng điền đầy đủ tất cả các trường thông tin địa chỉ.",
        type: "error",
      });
      return;
    }

    // CHECK: Giới hạn 3 addresses
    if (!selectedAddressId && savedAddresses.length >= 3) {
      setMessage({
        text: "Bạn chỉ được lưu tối đa 3 địa chỉ. Vui lòng xóa địa chỉ cũ trước khi thêm mới.",
        type: "error",
      });
      return;
    }

    try {
      const payload = {
        ...address,
        id: selectedAddressId,
      };

      const endpoint = selectedAddressId
        ? `${API_BASE_URL}/addresses/${selectedAddressId}`
        : `${API_BASE_URL}/addresses`;

      const res = await (selectedAddressId
        ? axios.put(endpoint, payload, getAuthHeaders())
        : axios.post(endpoint, payload, getAuthHeaders()));

      if (res.data && res.data.id) {
        await fetchUserAddresses();
        setSavedAddressId(res.data.id);
        setSelectedAddressId(res.data.id);
        setIsAddressConfirmed(true);
        setMessage({
          text: `Địa chỉ đã được ${selectedAddressId ? "cập nhật" : "lưu"} thành công!`,
          type: "success",
        });
      } else {
        throw new Error("Address ID không được trả về từ server");
      }
    } catch (err) {
      console.error("Error saving address:", err);
      setMessage({
        text: err.response?.data?.message || "Không thể lưu địa chỉ. Vui lòng kiểm tra lại thông tin.",
        type: "error",
      });
    }
  };

  // --- LOGIC THANH TOÁN & ĐẶT HÀNG ---
  const [payment, setPayment] = useState({ method: "" });

  const handlingOnchangePayment = (e) => {
    setPayment({ ...payment, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    clearMessage();

    if (!savedAddressId) {
      setMessage({
        text: "Vui lòng chọn hoặc lưu địa chỉ giao hàng trước khi đặt hàng!",
        type: "error",
      });
      return;
    }

    if (!isAddressConfirmed) {
      setMessage({
        text: "Vui lòng xác nhận địa chỉ giao hàng.",
        type: "error",
      });
      return;
    }

    if (!payment.method) {
      setMessage({
        text: "Vui lòng chọn phương thức thanh toán.",
        type: "error",
      });
      return;
    }

    if (cartItems.length === 0) {
      setMessage({ text: "Giỏ hàng của bạn đang trống.", type: "error" });
      return;
    }

    setIsPlacingOrder(true);
    try {
      const checkoutPayload = {
        addressId: savedAddressId,
        paymentMethod: payment.method,
      };

      // Tạo đơn hàng trước
      const response = await axios.post(
        `${API_BASE_URL}/carts/checkout`,
        checkoutPayload,
        getAuthHeaders()
      );

      const newOrderId = response.data?.id;

      // Xử lý theo payment method
      if (payment.method === "VNPAY") {
        // VNPAY: redirect đến cổng thanh toán
        if (!newOrderId) {
          throw new Error("Không thể lấy mã đơn hàng");
        }

        setMessage({
          text: "Đang chuyển đến cổng thanh toán VNPAY...",
          type: "success",
        });

        // Chờ 1s để user thấy message, sau đó redirect
        setTimeout(async () => {
          try {
            await createVNPayPayment(newOrderId);
            // Function sẽ redirect, không cần navigate
          } catch (paymentError) {
            console.error("VNPay error:", paymentError);
            setMessage({
              text: "Không thể kết nối đến VNPAY. Vui lòng thử lại.",
              type: "error",
            });
            setIsPlacingOrder(false);
          }
        }, 1000);
      } else {
        // COD hoặc BANK_TRANSFER: navigate như cũ
        setMessage({
          text: "Đơn hàng đã được đặt thành công!",
          type: "success",
        });

        setCartItems([]);

        setTimeout(() => {
          navigate(newOrderId ? `/my-order/${newOrderId}` : "/order-history");
        }, 1500);
      }
    } catch (err) {
      console.error("Order error:", err.response ? err.response.data : err);
      const errorMessage = err.response?.data?.message || "Có lỗi khi đặt hàng. Vui lòng thử lại.";
      setMessage({
        text: errorMessage,
        type: "error",
      });
      setIsPlacingOrder(false);
    }
  };

  // --- TÍNH TOÁN & FORMAT ---
  const formatCurrency = (value) => {
    const n = Number(value) || 0;
    return n.toLocaleString("vi-VN") + "₫";
  };

  const cartTotal = cartItems.reduce(
    (sum, it) => sum + (it.totalPrice || it.unitPrice * it.quantity || 0),
    0
  );

  const shippingFee = cartTotal > 500000 ? 0 : 30000;
  const finalTotal = cartTotal + shippingFee;

  // --- RENDERING ---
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
                <Link to="/login" className="inline-block px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors">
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

  if (cartItems.length === 0 && !loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="pt-24 pb-20">
          <div className="flex flex-col items-center justify-center py-32 text-gray-500">
            <svg className="w-16 h-16 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h2 className="text-2xl font-light tracking-tight mb-2">Giỏ hàng trống</h2>
            <p className="text-sm font-light text-gray-500 mb-8">Không có sản phẩm nào để thanh toán</p>
            <Link to="/" className="px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors">
              Tiếp tục mua sắm
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isCheckoutReady = isAddressConfirmed && payment.method && cartItems.length > 0 && savedAddressId;
  const isNewAddressMode = selectedAddressId === null;
  const isAddressFormDirty = savedAddressId && JSON.stringify(address) !== JSON.stringify(savedAddresses.find((addr) => addr.id === savedAddressId));

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <CustomMessage message={message.text} type={message.type} onClose={clearMessage} />

      <main className="pt-24 pb-20">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
          {/* Header */}
          <header className="mb-12">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-4xl md:text-5xl font-light tracking-tight">Thanh toán</h1>
              <Link to="/cart-manager" className="text-xs text-gray-500 hover:text-black uppercase tracking-wider transition-colors">
                Quay lại giỏ hàng
              </Link>
            </div>
            <div className="w-20 h-px bg-black"></div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-8">
              {/* Address Section */}
              <section className="border border-gray-200 p-8">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-light tracking-tight">Địa chỉ giao hàng</h2>
                  {isAddressConfirmed && (
                    <span className="text-xs font-light uppercase tracking-wider text-black border border-black px-3 py-1">
                      ✓ Đã xác nhận
                    </span>
                  )}
                </div>

              {/* Saved Addresses */}
              {savedAddresses.length > 0 && (
                <div className="mb-8">
                  <p className="text-xs font-light uppercase tracking-wider text-gray-500 mb-4">Chọn địa chỉ:</p>
                  <div className="space-y-3">
                    {savedAddresses.map((addr) => (
                      <div
                        key={addr.id}
                        onClick={() => handleSelectAddress(addr.id)}
                        className={`p-6 border cursor-pointer transition-all ${
                          selectedAddressId === addr.id
                            ? "border-black"
                            : "border-gray-200 hover:border-gray-400"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-grow">
                            <p className="text-sm font-light mb-2">
                              {addr.firstName} {addr.lastName} | {addr.phone}
                            </p>
                            <p className="text-xs text-gray-500 font-light">
                              {addr.street}, {addr.ward}, {addr.district}, {addr.province}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 ml-4">
                            {addr.addressDefault && (
                              <span className="text-xs font-light uppercase tracking-wider text-gray-500 border border-gray-300 px-2 py-1">
                                Mặc định
                              </span>
                            )}
                            {selectedAddressId === addr.id && (
                              <span className="text-black text-lg">✓</span>
                            )}
                            {/* Edit & Delete Buttons */}
                            <button
                              onClick={(e) => handleEditAddress(addr.id, e)}
                              className="p-2 hover:bg-gray-100 rounded transition-colors"
                              title="Sửa địa chỉ"
                            >
                              <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={(e) => openDeleteConfirm(addr.id, e)}
                              className="p-2 hover:bg-red-50 rounded transition-colors"
                              title="Xóa địa chỉ"
                            >
                              <svg className="w-4 h-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setShowAddressForm(true);
                      setSelectedAddressId(null);
                      setIsAddressConfirmed(false);
                      setAddress({
                        street: "",
                        province: "",
                        district: "",
                        ward: "",
                        phone: "",
                        firstName: "",
                        lastName: "",
                        addressDefault: true,
                      });
                    }}
                    className="mt-6 text-xs font-light uppercase tracking-wider text-black hover:opacity-70 transition-opacity"
                  >
                    + Thêm địa chỉ mới
                  </button>
                </div>
              )}

              {/* Address Form */}
              {(showAddressForm || selectedAddressId !== null) && (
                <form onSubmit={handlingConfirmAddress} className="space-y-5">
                  {!showAddressForm && <div className="border-t border-gray-200 pt-8"></div>}
                  <p className="text-xs font-light uppercase tracking-wider text-gray-500 mb-4">
                    {isNewAddressMode ? "Nhập địa chỉ mới:" : "Chi tiết địa chỉ:"}
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="firstName"
                      placeholder="Tên *"
                      value={address.firstName || ""}
                      onChange={handlingOnchangeAddress}
                      className="h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      required
                    />
                    <input
                      type="text"
                      name="lastName"
                      placeholder="Họ *"
                      value={address.lastName || ""}
                      onChange={handlingOnchangeAddress}
                      className="h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      required
                    />
                  </div>

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Số điện thoại *"
                    value={address.phone || ""}
                    onChange={handlingOnchangeAddress}
                    className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                    required
                  />

                  <div className="grid grid-cols-3 gap-4">
                    <input
                      type="text"
                      name="province"
                      placeholder="Tỉnh/TP *"
                      value={address.province || ""}
                      onChange={handlingOnchangeAddress}
                      className="h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      required
                    />
                    <input
                      type="text"
                      name="district"
                      placeholder="Quận/Huyện *"
                      value={address.district || ""}
                      onChange={handlingOnchangeAddress}
                      className="h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      required
                    />
                    <input
                      type="text"
                      name="ward"
                      placeholder="Phường/Xã *"
                      value={address.ward || ""}
                      onChange={handlingOnchangeAddress}
                      className="h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                      required
                    />
                  </div>

                  <input
                    type="text"
                    name="street"
                    placeholder="Số nhà, tên đường *"
                    value={address.street || ""}
                    onChange={handlingOnchangeAddress}
                    className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                    required
                  />

                  <div className="flex items-center">
                    <input
                      id="addressDefault"
                      type="checkbox"
                      checked={!!address.addressDefault}
                      onChange={(e) => setAddress({ ...address, addressDefault: e.target.checked })}
                      className="w-4 h-4 text-black border-gray-300 focus:ring-0 focus:ring-offset-0"
                    />
                    <label htmlFor="addressDefault" className="ml-3 text-xs font-light text-gray-700">
                      Đặt làm địa chỉ mặc định
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isAddressConfirmed && !isAddressFormDirty && !isNewAddressMode}
                    className={`w-full h-12 text-xs font-light uppercase tracking-wider transition-colors ${
                      isAddressConfirmed && !isAddressFormDirty && !isNewAddressMode
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-black text-white hover:bg-gray-800"
                    }`}
                  >
                    {isNewAddressMode
                      ? "Lưu & Xác nhận địa chỉ"
                      : isAddressConfirmed && !isAddressFormDirty
                      ? "Đã xác nhận"
                      : "Cập nhật địa chỉ"}
                  </button>
                </form>
              )}
            </section>

            {/* Payment Section */}
            <section className="border border-gray-200 p-8">
              <h2 className="text-xl font-light tracking-tight mb-8">Phương thức thanh toán</h2>
              <div className="space-y-4">
                <label
                  className={`flex items-center p-6 border cursor-pointer transition-all ${
                    payment.method === "COD" ? "border-black" : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="method"
                    value="COD"
                    checked={payment.method === "COD"}
                    onChange={handlingOnchangePayment}
                    className="w-4 h-4 text-black border-gray-300 focus:ring-0 focus:ring-offset-0"
                  />
                  <div className="ml-4">
                    <p className="text-sm font-light mb-1">Thanh toán khi nhận hàng (COD)</p>
                    <p className="text-xs text-gray-500 font-light">Thanh toán bằng tiền mặt cho nhân viên giao hàng</p>
                  </div>
                </label>

                <label
                  className={`flex items-center p-6 border cursor-pointer transition-all ${
                    payment.method === "BANK_TRANSFER" ? "border-black" : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="method"
                    value="BANK_TRANSFER"
                    checked={payment.method === "BANK_TRANSFER"}
                    onChange={handlingOnchangePayment}
                    className="w-4 h-4 text-black border-gray-300 focus:ring-0 focus:ring-offset-0"
                  />
                  <div className="ml-4">
                    <p className="text-sm font-light mb-1">Chuyển khoản ngân hàng</p>
                    <p className="text-xs text-gray-500 font-light">Thực hiện chuyển khoản sau khi đặt hàng</p>
                  </div>
                </label>

                <label
                  className={`flex items-center p-6 border cursor-pointer transition-all ${
                    payment.method === "VNPAY" ? "border-black" : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="method"
                    value="VNPAY"
                    checked={payment.method === "VNPAY"}
                    onChange={handlingOnchangePayment}
                    className="w-4 h-4 text-black border-gray-300 focus:ring-0 focus:ring-offset-0"
                  />
                  <div className="ml-4">
                    <p className="text-sm font-light mb-1">VNPAY</p>
                    <p className="text-xs text-gray-500 font-light">Thanh toán qua cổng VNPAY (ATM, Visa, MasterCard, JCB)</p>
                  </div>
                </label>
              </div>
            </section>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="border border-gray-200 p-8 sticky top-28">
              <h2 className="text-xl font-light tracking-tight mb-8 pb-6 border-b border-gray-200">Đơn hàng của bạn</h2>

              {/* Cart Items */}
              <div className="space-y-6 mb-8 max-h-96 overflow-y-auto">
                {cartItems.map((item) => {
                  const imageUrl = item.imageUrl
                    ? item.imageUrl.startsWith("http")
                      ? item.imageUrl
                      : `${API_BASE_URL}${item.imageUrl}`
                    : null;

                  return (
                    <div key={item.id} className="flex gap-4">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={item.productName}
                          className="w-20 aspect-[3/4] object-cover bg-gray-100 flex-shrink-0"
                          onError={(e) => (e.target.style.display = "none")}
                        />
                      ) : (
                        <div className="w-20 aspect-[3/4] bg-gray-100 flex-shrink-0"></div>
                      )}
                      <div className="flex-grow min-w-0">
                        <p className="text-sm font-light mb-1 truncate">{item.productName}</p>
                        <p className="text-xs text-gray-500 font-light mb-2">
                          {item.color} / {item.size} × {item.quantity}
                        </p>
                        <p className="text-sm font-light">
                          {formatCurrency(item.totalPrice || item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary */}
              <div className="space-y-4 border-t border-gray-200 pt-6 mb-8">
                <div className="flex justify-between text-sm font-light">
                  <span className="text-gray-500 uppercase tracking-wider">Tạm tính</span>
                  <span>{formatCurrency(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-sm font-light">
                  <span className="text-gray-500 uppercase tracking-wider">Vận chuyển</span>
                  <span className={shippingFee === 0 ? "text-black" : ""}>
                    {shippingFee === 0 ? "Miễn phí" : formatCurrency(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-light pt-4 border-t border-gray-200">
                  <span className="uppercase tracking-wider">Tổng cộng</span>
                  <span>{formatCurrency(finalTotal)}</span>
                </div>
              </div>

              {/* Place Order Button */}
              <button
                onClick={handlePlaceOrder}
                disabled={!isCheckoutReady || isPlacingOrder}
                className={`w-full h-14 text-sm font-light uppercase tracking-wider transition-colors mb-4 ${
                  isCheckoutReady && !isPlacingOrder
                    ? "bg-black text-white hover:bg-gray-800"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                {isPlacingOrder ? "Đang xử lý..." : "Đặt hàng"}
              </button>

              {!isCheckoutReady && (
                <p className="text-center text-xs text-gray-500 font-light mb-6">
                  {!isAddressConfirmed
                    ? "Vui lòng xác nhận địa chỉ giao hàng"
                    : "Vui lòng chọn phương thức thanh toán"}
                </p>
              )}

              {/* Additional Info */}
              <div className="pt-6 border-t border-gray-200 space-y-4 text-xs text-gray-500 font-light">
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
        </div>
      </main>

      <Footer />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              setShowDeleteConfirm(false);
              setAddressToDelete(null);
            }}
          />

          {/* Modal */}
          <div className="relative bg-white p-8 max-w-md w-full mx-4">
            <h3 className="text-xl font-light tracking-tight mb-4">Xác nhận xóa địa chỉ</h3>
            <p className="text-sm font-light text-gray-600 mb-8">
              Bạn có chắc chắn muốn xóa địa chỉ này? Hành động này không thể hoàn tác.
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setAddressToDelete(null);
                }}
                className="flex-1 h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleDeleteAddress}
                className="flex-1 h-12 bg-red-600 text-white text-xs font-light uppercase tracking-wider hover:bg-red-700 transition-colors"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Checkout;
