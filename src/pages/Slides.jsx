import { useEffect, useState } from "react";
import axios from "axios";
import UploadSlide from "./UploadSlide";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import { Image, Trash2, Plus, X } from "lucide-react";

import { API_BASE_URL } from '../config/api';
function Slides() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // ========== NOTIFICATION & CONFIRM MODAL STATES ==========
  const [notification, setNotification] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    slideId: null,
    slideName: "",
  });

  // ========== NOTIFICATION HELPER ==========
  const showNotification = (type, title, message) => {
    setNotification({ isOpen: true, type, title, message });
  };

  const closeNotification = () => {
    setNotification({ ...notification, isOpen: false });
  };

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // ========== FETCH SLIDES ==========
  const fetchSlides = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/slides`, getAuthHeaders());
      setSlides(res.data);
    } catch (err) {
      console.error("Error fetching slides:", err);
      showNotification("error", "Lỗi", "Không thể tải danh sách slide. Vui lòng kiểm tra server hoặc quyền truy cập.");
    } finally {
      setLoading(false);
    }
  };

  // ========== DELETE SLIDE ==========
  const openDeleteConfirm = (id, name) => {
    setConfirmDialog({ isOpen: true, slideId: id, slideName: name });
  };

  const closeDeleteConfirm = () => {
    setConfirmDialog({ isOpen: false, slideId: null, slideName: "" });
  };

  const handleDelete = async () => {
    const { slideId, slideName } = confirmDialog;
    try {
      await axios.delete(`${API_BASE_URL}/slides/show/${slideId}`, getAuthHeaders());
      showNotification("success", "Thành công", `Xóa slide "${slideName || slideId}" thành công!`);
      setSlides((prev) => prev.filter((slide) => slide.id !== slideId));
    } catch (err) {
      console.error("Error deleting slide:", err);
      showNotification(
        "error",
        "Lỗi",
        err.response?.data?.message || "Có lỗi khi xóa slide!"
      );
    } finally {
      closeDeleteConfirm();
    }
  };

  // ========== UPLOAD SUCCESS HANDLER ==========
  const handleUploadSuccess = () => {
    setShowModal(false);
    fetchSlides();
    showNotification("success", "Thành công", "Upload slide mới thành công!");
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  return (
    <div className="w-full min-h-screen pt-1 px-4 pb-8">
      <div className="max-w-[1600px] mx-auto">
        {/* HEADER */}
        <div className="mb-6">
          <div className="flex items-baseline gap-4 mb-2">
            <h1 className="text-3xl font-light tracking-tight">Slide Management</h1>
            <span className="text-sm font-light text-gray-500">
              {slides.length} slides
            </span>
          </div>
          <div className="w-20 h-px bg-black"></div>
        </div>

        {/* ADD BUTTON */}
        <div className="mb-6">
          <button
            onClick={() => setShowModal(true)}
            className="h-12 px-6 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Thêm Slide Mới
          </button>
        </div>

        {/* TABLE */}
        <div className="bg-white border border-gray-200">
          {loading ? (
            <div className="px-6 py-16 text-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-1 h-12 bg-black animate-pulse"></div>
                <span className="text-xs tracking-wider text-gray-500 uppercase">
                  Đang tải...
                </span>
              </div>
            </div>
          ) : slides.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="flex flex-col items-center gap-3">
                <Image className="w-12 h-12 text-gray-300" strokeWidth={1} />
                <p className="text-sm font-light text-gray-500">
                  Không có slide nào
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500 w-16">
                      ID
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500 w-20">
                      Thứ tự
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                      Tên Slide
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500">
                      URL Liên Kết
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-500 w-64">
                      Ảnh
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-light uppercase tracking-wider text-gray-500 w-24">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {slides.map((slide) => (
                    <tr key={slide.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-light text-gray-700">
                        {slide.id}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-700">
                        {slide.order || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-900">
                        {slide.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-sm font-light text-gray-700">
                        {slide.url ? (
                          <a
                            href={slide.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-900 hover:text-black underline max-w-[200px] inline-block overflow-hidden text-ellipsis whitespace-nowrap"
                            title={slide.url}
                          >
                            {slide.url}
                          </a>
                        ) : (
                          <span className="text-gray-400 italic">Không có liên kết</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <img
                          src={slide.imgUrl?.startsWith('http') ? slide.imgUrl : `${API_BASE_URL}${slide.imgUrl}`}
                          alt={slide.name || `Slide ID ${slide.id}`}
                          className="w-48 h-24 object-cover border border-gray-200"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => openDeleteConfirm(slide.id, slide.name)}
                          title="Xóa"
                          className="text-gray-600 hover:text-black transition-colors inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* UPLOAD MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in">
          <div
            className="absolute inset-0"
            onClick={() => setShowModal(false)}
          />
          <div className="relative w-full max-w-2xl bg-white border border-gray-200 animate-slide-up">
            {/* Close button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Upload Component */}
            <UploadSlide onUploadSuccess={handleUploadSuccess} />
          </div>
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
        message={`Bạn có chắc chắn muốn xóa slide "${confirmDialog.slideName || confirmDialog.slideId}" không?`}
        confirmText="Xóa"
        cancelText="Hủy"
        variant="danger"
      />

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(50px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

export default Slides;
