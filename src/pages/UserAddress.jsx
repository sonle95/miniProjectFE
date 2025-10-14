import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { MapPin, Search, X, ChevronLeft, ChevronRight } from "lucide-react";

import { API_BASE_URL } from '../config/api';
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
      let url = `${API_BASE_URL}/addresses/page?page=${page}&size=${pageSize}`;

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
          className="px-3 py-2 text-xs border border-gray-300 hover:border-black transition-colors"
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
          <span key="end-ellipsis" className="px-2 text-gray-400">...</span>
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
        {/* HEADER */}
        <div className="mb-6">
          <div className="flex items-baseline gap-4 mb-2">
            <h1 className="text-3xl font-light tracking-tight">User Address Management</h1>
            <span className="text-sm font-light text-gray-500">
              {totalElements} địa chỉ
            </span>
          </div>
          <div className="w-20 h-px bg-black"></div>
        </div>

        {/* SEARCH BAR */}
        <div className="bg-white border border-gray-200 p-4 mb-4">
          <form onSubmit={handleSearch} className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tìm theo username..."
                className="w-full h-12 pl-12 pr-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>

            <button
              type="submit"
              className="h-12 px-6 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
              Tìm kiếm
            </button>

            {searchKeyword && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="h-12 px-6 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Xóa
              </button>
            )}
          </form>

          {/* Search Result Info */}
          {searchKeyword && (
            <div className="mt-3 text-sm font-light text-gray-600 border border-gray-200 px-3 py-2">
              Kết quả tìm kiếm cho username: <span className="text-black">"{searchKeyword}"</span>
              {totalElements === 0 && <span className="ml-2 text-gray-500">- Không tìm thấy kết quả</span>}
            </div>
          )}
        </div>

        {/* TABLE */}
        <div className="bg-white border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    ID
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Username
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Email
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Họ tên
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Địa chỉ chi tiết
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Phường/Xã
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Quận/Huyện
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Tỉnh/Thành
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                    Điện thoại
                  </th>
                  <th className="px-3 py-3 text-center text-xs font-light uppercase tracking-wider text-gray-500">
                    Mặc định
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="10" className="px-3 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-1 h-12 bg-black animate-pulse"></div>
                        <span className="text-xs tracking-wider text-gray-500 uppercase">
                          Đang tải...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : addresses.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="px-3 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <MapPin className="w-12 h-12 text-gray-300" strokeWidth={1} />
                        <p className="text-sm font-light text-gray-500">
                          {searchKeyword ? "Không tìm thấy địa chỉ phù hợp" : "Chưa có địa chỉ nào"}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  addresses.map((addr) => (
                    <tr key={addr.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-3 py-2.5 text-xs font-light text-gray-700">{addr.id}</td>
                      <td className="px-3 py-2.5 text-xs font-light text-gray-900">{addr.username}</td>
                      <td className="px-3 py-2.5 text-xs font-light text-gray-700 max-w-[160px] break-words">{addr.email}</td>
                      <td className="px-3 py-2.5 text-xs font-light text-gray-900 max-w-[110px] break-words">
                        {addr.firstName} {addr.lastName}
                      </td>
                      <td className="px-3 py-2.5 text-xs font-light text-gray-700 max-w-[180px] break-words">{addr.street}</td>
                      <td className="px-3 py-2.5 text-xs font-light text-gray-700 max-w-[100px] break-words">{addr.ward}</td>
                      <td className="px-3 py-2.5 text-xs font-light text-gray-700 max-w-[100px] break-words">{addr.district}</td>
                      <td className="px-3 py-2.5 text-xs font-light text-gray-700 max-w-[100px] break-words">{addr.province}</td>
                      <td className="px-3 py-2.5 text-xs font-light text-gray-700">{addr.phone}</td>
                      <td className="px-3 py-2.5 text-center">
                        {addr.addressDefault ? (
                          <span className="inline-flex items-center px-2 py-1 border border-gray-900 text-xs font-light whitespace-nowrap">
                            Mặc định
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 border border-gray-200 text-xs font-light text-gray-500 whitespace-nowrap">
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
            <div className="px-4 py-3 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs font-light text-gray-600">
                Trang <span className="text-black">{page + 1}</span> / {totalPages}
                <span className="mx-2">·</span>
                <span className="text-black">{addresses.length}</span> / {totalElements} địa chỉ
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
    </div>
  );
}

export default UserAddress;
