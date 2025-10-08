import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

function UserAddress() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);

  // ========== PAGINATION & SEARCH STATES ==========
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 8;

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // ========== FETCH ADDRESSES ==========
  const fetchAddresses = useCallback(async () => {
    setLoading(true);
    try {
      let url = `http://localhost:8080/addresses/page?page=${page}&size=${pageSize}`;
      
      // Thêm search keyword nếu có
      if (searchKeyword.trim()) {
        url += `&username=${encodeURIComponent(searchKeyword.trim())}`;
        url += `&keySearch=${encodeURIComponent(searchKeyword.trim())}`;
      }

      const response = await axios.get(url, getAuthHeaders());
      
      // Xử lý response pagination
      if (response.data.content) {
        setAddresses(response.data.content);
        setTotalPages(response.data.totalPages || 0);
        setTotalElements(response.data.totalElements || 0);
      } else {
        setAddresses(response.data);
        setTotalPages(1);
        setTotalElements(response.data.length);
      }
    } catch (error) {
      console.error("Error fetching addresses:", error);
      setAddresses([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, searchKeyword, getAuthHeaders]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  // ========== SEARCH HANDLER ==========
  const handleSearch = (e) => {
    e.preventDefault();
    setSearchKeyword(searchInput);
    setPage(0);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchKeyword("");
    setPage(0);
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
          className="px-3 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
        >
          1
        </button>
      );
      if (startPage > 1) {
        pages.push(
          <span key="start-ellipsis" className="px-2 text-gray-400">...</span>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-2 text-sm rounded-lg transition-all ${
            page === i
              ? "bg-blue-600 text-white font-semibold shadow-sm"
              : "border border-gray-300 hover:bg-gray-50"
          }`}
        >
          {i + 1}
        </button>
      );
    }

    if (endPage < totalPages - 1) {
      if (endPage < totalPages - 2) {
        pages.push(
          <span key="end-ellipsis" className="px-2 text-gray-400">...</span>
        );
      }
      pages.push(
        <button
          key={totalPages - 1}
          onClick={() => handlePageChange(totalPages - 1)}
          className="px-3 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="w-full min-h-screen">
      {/* HEADER */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">User Address Management</h1>
            <p className="text-sm text-gray-500">
              Quản lý địa chỉ người dùng · Tổng: {totalElements} địa chỉ
            </p>
          </div>

          {/* Search Form */}
          <div className="flex gap-2 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-80">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearch(e);
                  }
                }}
                placeholder="Tìm theo username..."
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg 
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <button
              type="button"
              onClick={handleSearch}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium whitespace-nowrap"
            >
              Tìm kiếm
            </button>
            
            {searchKeyword && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-medium"
              >
                Xóa
              </button>
            )}
          </div>
        </div>

        {/* Search Result Info */}
        {searchKeyword && (
          <div className="mt-3 text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
            Kết quả tìm kiếm cho username: <span className="font-semibold">"{searchKeyword}"</span>
            {totalElements === 0 && <span className="ml-2 text-red-600">- Không tìm thấy kết quả</span>}
          </div>
        )}
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {[
                  { label: "ID", width: "w-16" },
                  { label: "Username", width: "w-32" },
                  { label: "Email", width: "w-40" },
                  { label: "Họ tên", width: "w-40" },
                  { label: "Địa chỉ chi tiết", width: "w-48" },
                  { label: "Phường/Xã", width: "w-32" },
                  { label: "Quận/Huyện", width: "w-32" },
                  { label: "Tỉnh/Thành", width: "w-32" },
                  { label: "Điện thoại", width: "w-32" },
                  { label: "Mặc định", width: "w-24" },
                ].map((header) => (
                  <th
                    key={header.label}
                    className={`${header.width} px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="9" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                      <span className="text-gray-500 text-sm">Đang tải địa chỉ...</span>
                    </div>
                  </td>
                </tr>
              ) : addresses.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">🏠</span>
                      <p className="text-gray-500 font-medium">
                        {searchKeyword ? "Không tìm thấy địa chỉ phù hợp" : "Chưa có địa chỉ nào"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                addresses.map((addr) => (
                  <tr key={addr.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 text-sm text-gray-700 font-medium">{addr.id}</td>
                    <td className="px-4 py-4 text-sm font-medium text-blue-600">{addr.username}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{addr.email}</td>
                    <td className="px-4 py-4 text-sm text-gray-800">
                      {addr.firstName} {addr.lastName}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">{addr.street}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{addr.ward}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{addr.district}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{addr.province}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{addr.phone}</td>
                    <td className="px-4 py-4 text-center">
                      {addr.addressDefault ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Mặc định
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                          Phụ
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {!loading && addresses.length > 0 && totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600">
                Trang <span className="font-semibold">{page + 1}</span> trên{" "}
                <span className="font-semibold">{totalPages}</span>
                <span className="mx-2">·</span>
                Hiển thị <span className="font-semibold">{addresses.length}</span> / {totalElements} địa chỉ
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 0}
                  className={`px-3 py-2 text-sm rounded-lg border transition-all flex items-center gap-1 ${
                    page === 0
                      ? "border-gray-200 text-gray-400 cursor-not-allowed"
                      : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span className="hidden sm:inline">Trước</span>
                </button>

                <div className="flex items-center gap-1">
                  {renderPageNumbers()}
                </div>

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages - 1}
                  className={`px-3 py-2 text-sm rounded-lg border transition-all flex items-center gap-1 ${
                    page === totalPages - 1
                      ? "border-gray-200 text-gray-400 cursor-not-allowed"
                      : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span className="hidden sm:inline">Sau</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserAddress;