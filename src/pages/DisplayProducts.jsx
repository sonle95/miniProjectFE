import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Header from "./HomePage/Header";
import Footer from "./HomePage/Footer";
import { API_BASE_URL } from '../config/api';

function DisplayProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const pageSize = 12;

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    // Only add Authorization header if token exists
    if (token) {
      return {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
    }
    return {}; // No auth headers if no token
  }, []);

  const fetchProductsByPage = useCallback(
    async (page, keyword) => {
      setLoading(true);
      try {
        let url = `${API_BASE_URL}/products/pageable?page=${page}&size=${pageSize}`;
        if (keyword.trim() !== "") {
          url += `&keyword=${encodeURIComponent(keyword)}`;
        }

        const res = await axios.get(url, getAuthHeaders());
        setProducts(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
        setCurrentPage(res.data.number || 0);
      } catch (err) {
        console.error("Error fetching products:", err);
        setProducts([]);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    },
    [getAuthHeaders]
  );

  useEffect(() => {
    fetchProductsByPage(0, "");
  }, [fetchProductsByPage]);
  

  const handleSearch = () => {
    fetchProductsByPage(0, searchKeyword);
  };

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 0 && pageNumber < totalPages) {
      fetchProductsByPage(pageNumber, searchKeyword);
    }
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i);

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-24 pb-20">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
          {/* Page Header */}
          <header className="mb-12">
            <h1 className="text-4xl md:text-5xl font-light tracking-tight mb-4">
              Tất cả sản phẩm
            </h1>
            <div className="w-20 h-px bg-black"></div>
          </header>

          {/* Search Bar */}
          <div className="mb-12">
            <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="flex gap-4 max-w-2xl">
              <input
                type="text"
                placeholder="Tìm kiếm sản phẩm..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="flex-1 px-6 py-3 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              />
              <button
                type="submit"
                className="px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Tìm kiếm
              </button>
            </form>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32">
              <div className="w-1 h-12 bg-black animate-pulse mb-4"></div>
              <p className="text-xs tracking-wider text-gray-500 uppercase">Đang tải...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-gray-500">
              <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-sm font-light">Không tìm thấy sản phẩm</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 lg:gap-12 mb-16">
                {products.map((p) => {
                  // Check if product is out of stock
                  const isOutOfStock = p.productVariants?.every(variant =>
                    !variant.stock || variant.stock.quantity === 0
                  ) ?? false;

                  // Get image URL - prioritize urls array, fallback to images array
                  const imageUrl = p.urls && p.urls.length > 0
                    ? (p.urls[0]?.startsWith('http') ? p.urls[0] : `${API_BASE_URL}${p.urls[0]}`)
                    : (p.images && p.images.length > 0
                      ? (p.images[0].url?.startsWith('http') ? p.images[0].url : `${API_BASE_URL}${p.images[0].url}`)
                      : null);

                  return (
                    <article key={p.id} className="group">
                      <Link to={`/products/${p.id}`} className={isOutOfStock ? 'pointer-events-none' : ''}>
                        {/* Product Image */}
                        <div className="relative aspect-[3/4] overflow-hidden mb-4 bg-gray-80">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={p.name}
                              onError={(e) => {
                                // Fallback to placeholder if image fails to load
                                e.target.style.display = 'none';
                                e.target.nextElementSibling.style.display = 'flex';
                              }}
                              className={`w-full h-full object-cover transition-all duration-700 ${
                                isOutOfStock ? 'opacity-40 group-hover:scale-100' : 'group-hover:scale-105'
                              }`}
                            />
                          ) : null}
                          <div className={`w-full h-full flex items-center justify-center ${imageUrl ? 'hidden' : ''}`}>
                            <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          {isOutOfStock && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/30">
                              <span className="px-6 py-2 bg-black text-white text-xs font-light uppercase tracking-wider">
                                Hết hàng
                              </span>
                            </div>
                          )}
                          {!isOutOfStock && (
                            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="space-y-1">
                          <h3 className={`text-sm font-light tracking-wide transition-transform duration-300 ${
                            isOutOfStock ? 'text-gray-400' : 'group-hover:translate-x-1'
                          }`}>
                            {p.name}
                          </h3>
                          <p className={`text-sm font-light ${
                            isOutOfStock ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            {p.price?.toLocaleString('vi-VN')}₫
                          </p>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-gray-200">
                  <p className="text-xs tracking-wider text-gray-500 uppercase">
                    Trang {currentPage + 1} / {totalPages}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      disabled={currentPage === 0 || loading}
                      onClick={() => handlePageChange(currentPage - 1)}
                      className="px-6 py-2 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black disabled:opacity-30 disabled:hover:border-gray-300 transition-colors"
                    >
                      Trước
                    </button>

                    <div className="hidden sm:flex items-center gap-1">
                      {pageNumbers.slice(
                        Math.max(0, currentPage - 2),
                        Math.min(totalPages, currentPage + 3)
                      ).map((page) => (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`w-10 h-10 text-xs font-light transition-colors ${
                            currentPage === page
                              ? "bg-black text-white"
                              : "border border-gray-300 hover:border-black"
                          }`}
                          disabled={loading}
                        >
                          {page + 1}
                        </button>
                      ))}
                    </div>

                    <button
                      disabled={currentPage + 1 >= totalPages || loading}
                      onClick={() => handlePageChange(currentPage + 1)}
                      className="px-6 py-2 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black disabled:opacity-30 disabled:hover:border-gray-300 transition-colors"
                    >
                      Sau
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

export default DisplayProducts;
