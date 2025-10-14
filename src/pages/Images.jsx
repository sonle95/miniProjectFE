import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import UploadImages from "./UploadImages";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import { ImageIcon, Trash2, Search, X, ChevronLeft, ChevronRight, Upload, ArrowLeft } from "lucide-react";
import { API_BASE_URL } from '../config/api.js';

function Images() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  // ========== PAGINATION & SEARCH STATES ==========
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 8;

  // ========== NOTIFICATION & CONFIRM MODAL STATES ==========
  const [notification, setNotification] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    imageId: null,
    imageName: "",
  });

  // ========== NOTIFICATION HELPER ==========
  const showNotification = (type, title, message) => {
    setNotification({ isOpen: true, type, title, message });
  };

  const closeNotification = () => {
    setNotification({ ...notification, isOpen: false });
  };

  // ========== FETCH IMAGES ==========
  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/images/page?page=${page}&size=${pageSize}`;

      if (searchKeyword.trim()) {
        url += `&keySearch=${encodeURIComponent(searchKeyword.trim())}`;
      }

      const res = await axios.get(url);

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
      showNotification("error", "Lỗi", "Không thể tải danh sách ảnh. Vui lòng kiểm tra server.");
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
  const openDeleteConfirm = (id, name) => {
    setConfirmDialog({ isOpen: true, imageId: id, imageName: name });
  };

  const closeDeleteConfirm = () => {
    setConfirmDialog({ isOpen: false, imageId: null, imageName: "" });
  };

  const handleDelete = async () => {
    const { imageId, imageName } = confirmDialog;
    try {
      const token = localStorage.getItem("accessToken");
      await axios.delete(`${API_BASE_URL}/images/${imageId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      showNotification("success", "Thành công", `Xóa ảnh "${imageName || imageId}" thành công!`);

      if (images.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        fetchImages();
      }
    } catch (err) {
      console.error("Error deleting image:", err);
      showNotification(
        "error",
        "Lỗi",
        err.response?.data?.message || "Có lỗi khi xóa ảnh!"
      );
    } finally {
      closeDeleteConfirm();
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
    <div className="flex min-h-screen">
      {/* Main Content Area */}
      <div className={`transition-all duration-300 ${showUpload ? 'w-3/5' : 'w-full'}`}>
        <div className="pt-1 px-4 pb-8">
          <div className="max-w-[1600px] mx-auto">
            {/* HEADER */}
            <div className="mb-6">
              <div className="flex items-baseline gap-4 mb-2">
                <h1 className="text-3xl font-light tracking-tight">Product Images Management</h1>
                <span className="text-sm font-light text-gray-500">
                  {totalElements} ảnh
                </span>
              </div>
              <div className="w-20 h-px bg-black"></div>
            </div>

            {/* SEARCH BAR & UPLOAD BUTTON */}
            <div className="bg-white border border-gray-200 p-4 mb-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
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
                    className="w-full h-12 pl-12 pr-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                  />
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>

                <button
                  type="button"
                  onClick={handleSearch}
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

                <button
                  onClick={() => setShowUpload(!showUpload)}
                  className={`h-12 px-6 text-xs font-light uppercase tracking-wider transition-colors flex items-center gap-2 ${
                    showUpload
                      ? 'border border-gray-300 hover:border-black'
                      : 'bg-black text-white hover:bg-gray-800'
                  }`}
                >
                  {showUpload ? (
                    <>
                      <ArrowLeft className="w-4 h-4" />
                      Quay lại
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Upload
                    </>
                  )}
                </button>
              </div>

              {searchKeyword && (
                <div className="mt-3 text-sm font-light text-gray-600 border border-gray-200 px-3 py-2">
                  Kết quả tìm kiếm: <span className="text-black">"{searchKeyword}"</span>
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
                      <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500 w-16">
                        ID
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                        Tên ảnh
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500 w-24">
                        ID SP
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                        Tên sản phẩm
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500 w-40">
                        Ảnh xem trước
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-light uppercase tracking-wider text-gray-500 w-24">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {loading ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-16 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <div className="w-1 h-12 bg-black animate-pulse"></div>
                            <span className="text-xs tracking-wider text-gray-500 uppercase">
                              Đang tải...
                            </span>
                          </div>
                        </td>
                      </tr>
                    ) : images.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-16 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <ImageIcon className="w-12 h-12 text-gray-300" strokeWidth={1} />
                            <p className="text-sm font-light text-gray-500">
                              {searchKeyword ? "Không tìm thấy ảnh phù hợp" : "Chưa có ảnh nào"}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      images.map((image) => (
                        <tr key={image.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm font-light text-gray-700">
                            {image.id}
                          </td>
                          <td className="px-6 py-4 text-sm font-light text-gray-700">
                            {image.name || "N/A"}
                          </td>
                          <td className="px-6 py-4 text-sm font-light text-gray-900">
                            {image.productId || "N/A"}
                          </td>
                          <td className="px-6 py-4 text-sm font-light text-gray-900">
                            {image.productName || "N/A"}
                          </td>
                          <td className="px-6 py-4">
                            <img
                              src={
                                (image.imgUrl || image.url)?.startsWith('http')
                                  ? (image.imgUrl || image.url)
                                  : `${API_BASE_URL}${image.imgUrl || image.url}`
                              }
                              alt={image.name || `Image ${image.id}`}
                              className="w-32 h-20 object-cover border border-gray-200"
                            />
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button
                              onClick={() => openDeleteConfirm(image.id, image.name)}
                              title="Xóa"
                              className="text-gray-600 hover:text-black transition-colors inline-flex items-center justify-center"
                            >
                              <Trash2 className="w-4 h-4" />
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
                <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs font-light text-gray-600">
                    Trang <span className="text-black">{page + 1}</span> / {totalPages}
                    <span className="mx-2">·</span>
                    <span className="text-black">{images.length}</span> / {totalElements} ảnh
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
      </div>

      {/* Upload Panel */}
      {showUpload && (
        <div className="w-2/5 bg-white border-l border-gray-200 h-screen overflow-y-auto sticky top-0 transition-all duration-300">
          <UploadImages
            onSuccess={() => {
              fetchImages();
              setShowUpload(false);
              showNotification("success", "Thành công", "Upload ảnh thành công!");
            }}
            onClose={() => setShowUpload(false)}
          />
        </div>
      )}

      {/* NOTIFICATION MODAL */}
      <NotificationModal
        isOpen={notification.isOpen}
        onClose={closeNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
      />

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        onClose={closeDeleteConfirm}
        onConfirm={handleDelete}
        title="Xác nhận xóa"
        message={`Bạn có chắc chắn muốn xóa ảnh "${confirmDialog.imageName || confirmDialog.imageId}" không?`}
        confirmText="Xóa"
        cancelText="Hủy"
        variant="danger"
      />
    </div>
  );
}

export default Images;
