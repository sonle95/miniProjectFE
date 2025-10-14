import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import { API_BASE_URL } from '../../config/api';
function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cartItemCount, setCartItemCount] = useState(0);
  const navigate = useNavigate();

  // Helper function to decode JWT token
  const decodeToken = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error("Error decoding token:", error);
      return null;
    }
  };

  // Fetch cart items count
  const fetchCartItemCount = useCallback(async () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (token) {
        const response = await axios.get(`${API_BASE_URL}/carts`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Tính tổng số lượng items trong cart
        const totalItems = response.data.cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
        console.log("✅ Cart count updated:", totalItems);
        setCartItemCount(totalItems);
      } else {
        setCartItemCount(0);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
      setCartItemCount(0);
    }
  }, []);

  // Kiểm tra login và role admin khi load trang
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      setIsLoggedIn(true);

      // Decode token để check admin role
      const decoded = decodeToken(token);

      if (decoded) {
        // Check multiple possible role field names
        const roleField = decoded.role || decoded.roles || decoded.authorities || decoded.scope;

        if (roleField) {
          // Convert to string for easier checking
          const roleString = Array.isArray(roleField) ? roleField.join(' ') : String(roleField);

          // Check if role string contains ADMIN or ROLE_ADMIN
          const isAdminUser =
            roleString.includes("ROLE_ADMIN") ||
            roleString.includes("ADMIN") ||
            roleString.toLowerCase().includes("admin");

          if (isAdminUser) {
            setIsAdmin(true);
          }
        }
      }

      // Fetch cart count nếu đã login
      fetchCartItemCount();
    }
  }, []);

  // Refresh cart count khi user thêm/xóa sản phẩm (listen to storage event)
  useEffect(() => {
    const handleCartUpdate = () => {
      console.log("🔄 Cart update event received");
      fetchCartItemCount();
    };

    window.addEventListener('storage', handleCartUpdate);
    window.addEventListener('cartUpdated', handleCartUpdate);

    return () => {
      window.removeEventListener('storage', handleCartUpdate);
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, [fetchCartItemCount]);

  const toggleMenu = async () => {
    const newMenuState = !isMenuOpen;
    setIsMenuOpen(newMenuState);

    // Fetch categories khi mở menu lần đầu
    if (newMenuState && categories.length === 0) {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE_URL}/categories`);
        setCategories(res.data);
      } catch (err) {
        console.error("Lỗi khi fetch categories:", err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCategoryClick = (categoryName) => {
    setIsMenuOpen(false);
    if (categoryName === "all") {
      navigate("/display-products");
    } else {
      // Encode category name to handle special characters like "/"
      navigate(`/products/category/${encodeURIComponent(categoryName)}`);
    }
  };

  const handleLogin = () => {
    navigate("/login");
  };

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      await axios.post(`${API_BASE_URL}/auth/logout`, {
        refreshToken: refreshToken,
      });

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setIsLoggedIn(false);
      setIsAdmin(false);
      navigate("/");
    } catch (err) {
      console.error("Lỗi khi logout:", err);
    }
  };

  const handleCartClick = () => {
    navigate("/cart-manager");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 hover:opacity-70 transition-opacity group"
          >
            {/* Minimalist Home Logo Icon */}
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="transition-transform group-hover:scale-105"
            >
              {/* House Roof */}
              <path
                d="M4 16L16 6L28 16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* House Body */}
              <path
                d="M7 16V26H25V16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Door */}
              <path
                d="M13 26V20H19V26"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <span className="text-2xl font-light tracking-[0.2em]">
              S Essentials
            </span>
          </Link>

          {/* Right Actions */}
          <nav className="flex items-center gap-6 lg:gap-8">
            {/* Language switcher */}
            <div className="hidden md:flex items-center text-xs font-light tracking-wider">
              <button className="hover:opacity-70 transition-opacity">VI</button>
              <span className="mx-2 text-gray-300">|</span>
              <button className="hover:opacity-70 transition-opacity">EN</button>
            </div>

            {/* Admin Link - Only show if user is admin */}
            {isAdmin && (
              <Link
                to="/dashboard"
                className="text-xs font-light tracking-wider uppercase hover:opacity-70 transition-opacity hidden md:block"
              >
                Admin
              </Link>
            )}

            {/* Login / Logout */}
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="text-xs font-light tracking-wider uppercase hover:opacity-70 transition-opacity"
              >
                Đăng xuất
              </button>
            ) : (
              <>
                <button
                  onClick={handleLogin}
                  className="text-xs font-light tracking-wider uppercase hover:opacity-70 transition-opacity hidden md:block"
                >
                  Đăng nhập
                </button>
                <Link
                  to="/register"
                  className="text-xs font-light tracking-wider uppercase hover:opacity-70 transition-opacity hidden md:block"
                >
                  Đăng ký
                </Link>
              </>
            )}

            {/* Cart Icon */}
            <button
              onClick={handleCartClick}
              className="relative hover:opacity-70 transition-opacity p-2"
              aria-label="Giỏ hàng"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>

              {/* Cart Item Count Badge */}
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-[10px] font-medium rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </button>

            {/* Menu toggle */}
            <button
              onClick={toggleMenu}
              className="hover:opacity-70 transition-opacity p-2"
              aria-label="Menu"
            >
              <div className="flex flex-col gap-1.5 w-5">
                <span className="w-full h-px bg-black transition-all"></span>
                <span className="w-full h-px bg-black transition-all"></span>
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Sidebar Menu */}
      {isMenuOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/20 transition-opacity z-40 animate-fade-in"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Sidebar */}
          <aside
            className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-black shadow-2xl z-50 transform transition-transform duration-500 ease-out ${
              isMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            {/* Header */}
            <div className="flex justify-between items-center px-8 py-6 border-b border-gray-800 bg-black">
              <h2 className="text-sm font-light tracking-[0.2em] uppercase text-white">Danh mục</h2>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Đóng menu"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Categories List */}
            <nav className="overflow-y-auto h-[calc(100vh-80px)] px-8 py-6 bg-black">
              {/* Admin Link - Only show if user is admin */}
              {isAdmin && (
                <Link
                  to="/dashboard"
                  className="block w-full text-left py-4 border-b border-gray-800 text-sm font-light tracking-wider transition-all duration-300 text-gray-300 hover:text-white hover:bg-white/5 hover:px-10 uppercase"
                  onClick={() => setIsMenuOpen(false)}
                >
                  ADMIN DASHBOARD
                </Link>
              )}

              {/* Order History - Show if user is logged in */}
              {isLoggedIn && (
                <Link
                  to="/order-history"
                  className="block w-full text-left py-4 border-b border-gray-800 text-sm font-light tracking-wider transition-all duration-300 text-gray-300 hover:text-white hover:bg-white/5 hover:px-10 uppercase"
                  onClick={() => setIsMenuOpen(false)}
                >
                  ĐƠN HÀNG CỦA TÔI
                </Link>
              )}

              {/* All Products */}
              <button
                className="w-full text-left py-4 border-b border-gray-800 text-sm font-light tracking-wider transition-all duration-300 text-gray-300 hover:text-white hover:bg-white/5 hover:px-10 uppercase"
                onClick={() => handleCategoryClick("all")}
              >
                TẤT CẢ SẢN PHẨM
              </button>

              {/* Loading State */}
              {loading ? (
                <div className="py-12 text-center">
                  <div className="w-1 h-12 bg-white animate-pulse mx-auto mb-4"></div>
                  <p className="text-xs tracking-wider text-gray-400 uppercase">Đang tải...</p>
                </div>
              ) : (
                <>
                  {/* Category Items */}
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      className="w-full text-left py-4 border-b border-gray-800 text-sm font-light tracking-wider transition-all duration-300 text-gray-300 hover:text-white hover:bg-white/5 hover:px-10 uppercase"
                      onClick={() => handleCategoryClick(cat.name)}
                    >
                      {cat.name}
                    </button>
                  ))}

                  {/* Empty State */}
                  {!loading && categories.length === 0 && (
                    <div className="py-12 text-center text-gray-500">
                      <p className="text-xs tracking-wider uppercase">Chưa có danh mục</p>
                    </div>
                  )}
                </>
              )}
            </nav>
          </aside>
        </>
      )}

      {/* Custom CSS for animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </header>
  );
}

export default Header;