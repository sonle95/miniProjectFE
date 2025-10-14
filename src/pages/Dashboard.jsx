import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import ConfirmModal from "../components/admin/ConfirmModal";
import { API_BASE_URL } from '../config/api';
import {
  Menu,
  Home,
  Package,
  FolderOpen,
  Archive,
  Palette,
  MapPin,
  ShoppingCart,
  Users,
  FileImage,
  Images,
  LayoutDashboard,
  LogOut,
  Settings,
  Bell,
  Search,
  X,
  Shield,
  Key
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [username, setUsername] = useState("Admin");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const toggleSidebarExpanded = () => {
    setIsSidebarExpanded((prev) => !prev);
  };

  // Auto close sidebar on mobile after navigation
  const handleNavClick = () => {
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const decoded = jwtDecode(token);
      if (decoded.exp * 1000 < Date.now()) {
        localStorage.removeItem("accessToken");
        navigate("/login");
        return;
      }

      setIsAuthenticated(true);
      setUsername(decoded.sub || "Admin");

      const scope = decoded.scope;
      const authorities = scope ? scope.split(" ") : [];
      const userIsAdmin = authorities.includes("ROLE_ADMIN");
      setIsAdmin(userIsAdmin);

      if (!userIsAdmin) navigate("/");
    } catch (err) {
      console.error("Invalid token:", err);
      localStorage.removeItem("accessToken");
      navigate("/login");
    }

    setIsLoading(false);
  }, [navigate]);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    localStorage.removeItem("accessToken");
    navigate("/login");
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.get(`${API_BASE_URL}/api/notifications?limit=10`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("Notifications response:", response.data); // Debug log

      if (response.data.status === "success") {
        const allNotifications = response.data.notifications;
        setNotifications(allNotifications);

        // Get last read timestamp from localStorage
        const lastReadTime = localStorage.getItem("notificationsLastRead");

        if (lastReadTime) {
          // Count only notifications newer than last read time
          const unread = allNotifications.filter(notif => {
            const timestamp = notif.timestamp || notif.createdAt || notif.createdDate || notif.time;
            return timestamp && new Date(timestamp) > new Date(lastReadTime);
          });
          setUnreadCount(unread.length);
        } else {
          // First time - show all as unread
          setUnreadCount(response.data.count);
        }
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  // Fetch notifications on mount and poll every 30 seconds
  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      fetchNotifications();

      const interval = setInterval(() => {
        fetchNotifications();
      }, 30000); // Poll every 30 seconds

      return () => clearInterval(interval);
    }
  }, [isAuthenticated, isAdmin]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-black mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Đang tải dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-red-50 to-red-100">
        <div className="text-center p-8 bg-white rounded-2xl shadow-2xl max-w-md">
          <div className="text-red-500 text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Truy cập bị từ chối</h2>
          <p className="text-gray-600 mb-6">Bạn không có quyền truy cập vào trang quản trị</p>
          <button
            onClick={() => navigate("/")}
            className="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            Quay về trang chủ
          </button>
        </div>
      </div>
    );
  }

  const menuItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Tổng quan", end: true },
    { to: "/dashboard/products", icon: Package, label: "Sản phẩm" },
    { to: "/dashboard/categories", icon: FolderOpen, label: "Danh mục" },
    { to: "/dashboard/stocks", icon: Archive, label: "Kho hàng" },
    { to: "/dashboard/variants", icon: Palette, label: "Biến thể" },
    { to: "/dashboard/orders", icon: ShoppingCart, label: "Đơn hàng" },
    { to: "/dashboard/users", icon: Users, label: "Người dùng" },
    { to: "/dashboard/roles", icon: Shield, label: "Roles" },
    { to: "/dashboard/permissions", icon: Key, label: "Permissions" },
    { to: "/dashboard/UserAddress", icon: MapPin, label: "Địa chỉ" },
    { to: "/dashboard/slides", icon: Images, label: "Slides" },
    { to: "/dashboard/images", icon: FileImage, label: "Hình ảnh" },
  ];

  // Get current page title
  const getCurrentPageTitle = () => {
    const currentItem = menuItems.find(item => {
      if (item.end) {
        return location.pathname === item.to;
      }
      return location.pathname.startsWith(item.to);
    });
    return currentItem?.label || "Dashboard";
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`fixed lg:relative top-0 left-0 z-50 h-screen bg-white border-r border-gray-200 transition-all duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${isSidebarExpanded ? "w-64" : "lg:w-20 w-64"}`}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          <div className={`flex items-center space-x-3 ${isSidebarExpanded ? "opacity-100" : "lg:opacity-0 lg:w-0"} transition-all duration-300`}>
            <div className="w-10 h-10 bg-gradient-to-br from-black to-gray-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-lg">BYSON</h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </div>
          <button
            onClick={toggleSidebarExpanded}
            className="hidden lg:block p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-3 overflow-y-auto h-[calc(100vh-8rem)]">
          <div className="space-y-1">
            {menuItems.map((item) => (
              <SidebarLink
                key={item.to}
                to={item.to}
                icon={item.icon}
                label={item.label}
                isExpanded={isSidebarExpanded}
                onClick={handleNavClick}
                end={item.end}
              />
            ))}
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-200 bg-white">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 p-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors group"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span className={`font-medium whitespace-nowrap ${isSidebarExpanded ? "opacity-100" : "lg:opacity-0 lg:w-0"} transition-all duration-300`}>
              Đăng xuất
            </span>
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          onClick={toggleSidebar}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleSidebar}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{getCurrentPageTitle()}</h2>
              <p className="text-xs text-gray-500">Quản lý và theo dõi</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Search Button */}
            <button className="hidden md:flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
              <Search className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600">Tìm kiếm...</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  // Mark as read when opening dropdown
                  if (!showNotifications && unreadCount > 0) {
                    setTimeout(() => {
                      // Save current time to localStorage
                      localStorage.setItem("notificationsLastRead", new Date().toISOString());
                      setUnreadCount(0);
                    }, 500);
                  }
                }}
                className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Bell className="w-5 h-5 text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-red-500 text-white text-xs font-semibold rounded-full flex items-center justify-center px-1.5">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowNotifications(false)}
                  />
                  <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-[32rem] overflow-hidden">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="font-bold text-gray-900">Thông báo</h3>
                      <span className="text-xs text-gray-500">{unreadCount} thông báo mới</span>
                    </div>

                    {/* Notification List */}
                    <div className="overflow-y-auto max-h-[28rem]">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                          <p className="text-sm text-gray-500">Chưa có thông báo nào</p>
                        </div>
                      ) : (
                        notifications.map((notif, index) => {
                          // Try multiple timestamp field names
                          const timestamp = notif.timestamp || notif.createdAt || notif.createdDate || notif.time;
                          let formattedDate = 'N/A';

                          if (timestamp) {
                            try {
                              // Handle both ISO string and timestamp number
                              const date = new Date(timestamp);
                              if (!isNaN(date.getTime())) {
                                formattedDate = date.toLocaleString('vi-VN', {
                                  year: 'numeric',
                                  month: '2-digit',
                                  day: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                });
                              }
                            } catch (e) {
                              console.error('Date parsing error:', e);
                            }
                          }

                          return (
                            <div
                              key={index}
                              className="p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                              onClick={() => {
                                navigate('/dashboard/orders');
                                setShowNotifications(false);
                              }}
                            >
                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                  <ShoppingCart className="w-5 h-5 text-blue-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 mb-1">
                                    {notif.message}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    Đơn hàng: {notif.orderNumber}
                                  </p>
                                  <p className="text-xs text-gray-400 mt-1">
                                    {formattedDate}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                      <div className="p-3 border-t border-gray-200 text-center">
                        <button
                          onClick={() => {
                            navigate('/dashboard/orders');
                            setShowNotifications(false);
                          }}
                          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Xem tất cả đơn hàng
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Settings */}
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>

            {/* User Menu */}
            <div className="flex items-center space-x-3 pl-3 border-l border-gray-200">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {username.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-gray-900">{username}</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
            </div>

            {/* Home Button */}
            <button
              onClick={() => window.location.href = '/'}
              className="flex items-center space-x-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">Trang chủ</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>

      {/* Confirm Logout Modal */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
        title="Xác nhận đăng xuất"
        message="Bạn có chắc muốn đăng xuất?"
      />
    </div>
  );
}

/* SidebarLink Component */
function SidebarLink({ to, icon: Icon, label, isExpanded, onClick, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${
          isActive
            ? "bg-black text-white"
            : "text-gray-700 hover:bg-gray-100"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-700'}`} />
          <span className={`font-medium whitespace-nowrap transition-all duration-300 ${
            isExpanded ? 'opacity-100' : 'lg:opacity-0 lg:w-0 opacity-100'
          }`}>
            {label}
          </span>

          {/* Tooltip when collapsed */}
          {!isExpanded && (
            <div className="hidden lg:block absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50 shadow-xl">
              {label}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          )}
        </>
      )}
    </NavLink>
  );
}

export default Dashboard;
