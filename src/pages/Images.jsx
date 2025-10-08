import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import UploadImages from "./UploadImages";

function Images() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showUpload, setShowUpload] = useState(false);

  // ========== PAGINATION & SEARCH STATES ==========
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 8;

  // ========== FETCH IMAGES ==========
  const fetchImages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let url = `http://localhost:8080/images/page?page=${page}&size=${pageSize}`;
      
      // Thêm search keyword nếu có
      if (searchKeyword.trim()) {
        url += `&keySearch=${encodeURIComponent(searchKeyword.trim())}`;
      }

      const res = await axios.get(url);
      
      // Xử lý response pagination
      if (res.data.content) {
        setImages(res.data.content);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
      } else {
        setImages(res.data);
        setTotalPages(1);
        setTotalElements(res.data.length);
      }
    } catch (err) {
      console.error("Error fetching images:", err);
      setError("Không thể tải danh sách ảnh. Vui lòng kiểm tra server.");
      setImages([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, searchKeyword]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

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

  // ========== DELETE HANDLER ==========
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc muốn xóa ảnh "${name || id}" không?`)) return;
    try {
      await axios.delete(`http://localhost:8080/images/${id}`);
      alert("Xóa ảnh thành công!");
      
      if (images.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        fetchImages();
      }
    } catch (err) {
      console.error("Error deleting image:", err);
      alert("Lỗi khi xóa ảnh!");
    }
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
    <div className="flex min-h-screen">
      {/* Main Content Area */}
      <div className={`transition-all duration-300 ${showUpload ? 'w-3/5' : 'w-full'}`}>
        <div className="p-4">
          {/* HEADER */}
          <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-800 mb-1">Product Images Management</h1>
                <p className="text-sm text-gray-500">
                  Quản lý ảnh sản phẩm · Tổng: {totalElements} ảnh
                </p>
              </div>

              <div className="flex items-center gap-2 w-full lg:w-auto">
                {/* Search Form */}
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
                    placeholder="Tìm theo tên SP hoặc ID SP..."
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

                {/* Upload Button */}
                <button
                  onClick={() => setShowUpload(!showUpload)}
                  className={`px-4 py-2 rounded-lg shadow-sm transition-all duration-200 flex items-center gap-2 whitespace-nowrap font-medium ${
                    showUpload 
                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {showUpload ? (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                      <span>Quay lại</span>
                    </>
                  ) : (
                    <>
                      <span className="text-lg">+</span>
                      <span>Upload</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Search Result Info */}
            {searchKeyword && (
              <div className="mt-3 text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                Kết quả tìm kiếm: <span className="font-semibold">"{searchKeyword}"</span>
                {totalElements === 0 && <span className="ml-2 text-red-600">- Không tìm thấy kết quả</span>}
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* TABLE */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {[
                      { label: "ID", width: "w-16" },
                      { label: "Tên ảnh", width: "w-48" },
                      { label: "ID SP", width: "w-20" },
                      { label: "Tên sản phẩm", width: "w-48" },
                      { label: "Ảnh xem trước", width: "w-32" },
                      { label: "Thao tác", width: "w-32" },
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
                      <td colSpan="6" className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                          <span className="text-gray-500 text-sm">Đang tải ảnh...</span>
                        </div>
                      </td>
                    </tr>
                  ) : images.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <span className="text-4xl">🖼️</span>
                          <p className="text-gray-500 font-medium">
                            {searchKeyword ? "Không tìm thấy ảnh phù hợp" : "Chưa có ảnh nào"}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    images.map((image) => (
                      <tr key={image.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4 text-sm text-gray-700 font-medium">{image.id}</td>
                        <td className="px-4 py-4 text-sm text-gray-700">{image.name || "N/A"}</td>
                        <td className="px-4 py-4 text-sm text-blue-600 font-medium">{image.productId || "N/A"}</td>
                        <td className="px-4 py-4 text-sm text-gray-800 font-medium">
                          {image.productName || "N/A"}
                        </td>
                        <td className="px-4 py-4">
                          <img
                            src={`http://localhost:8080${image.imgUrl || image.url}`}
                            alt={image.name || `Image ${image.id}`}
                            className="w-24 h-16 object-cover rounded-lg border border-gray-200"
                          />
                        </td>
                        <td className="px-4 py-4">
                          <button
                            onClick={() => handleDelete(image.id, image.name)}
                            className="px-3 py-1.5 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all font-medium"
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {!loading && images.length > 0 && totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-sm text-gray-600">
                    Trang <span className="font-semibold">{page + 1}</span> trên{" "}
                    <span className="font-semibold">{totalPages}</span>
                    <span className="mx-2">·</span>
                    Hiển thị <span className="font-semibold">{images.length}</span> / {totalElements} ảnh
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
      </div>

      {/* Upload Panel */}
      {showUpload && (
        <div className="w-2/5 bg-gray-50 border-l border-gray-200 h-screen overflow-y-auto sticky top-0 transition-all duration-300">
          <UploadImages
            onSuccess={() => {
              fetchImages();
              setShowUpload(false);
            }}
            onClose={() => setShowUpload(false)}
          />
        </div>
      )}
    </div>
  );
}

export default Images;