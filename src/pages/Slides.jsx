import { useEffect, useState } from "react";
import axios from "axios";
import UploadSlide from "./UploadSlide"; // 🔑 Import component UploadSlide

// 🎨 CSS styles cơ bản cho bảng (Giữ nguyên)
// ... (tableStyles, thTdStyles, thStyles, tdStyles, imageTdStyles, imgStyles, buttonStyles)
const tableStyles = {
    borderCollapse: "collapse",
    width: "100%",
    marginTop: "20px",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
    borderRadius: "10px",
    overflow: "hidden", 
};

const thTdStyles = {
    padding: "15px 18px",
    textAlign: "left",
    borderBottom: "1px solid #e0e0e0",
};

const thStyles = {
    ...thTdStyles,
    backgroundColor: "#4a90e2", // Màu xanh dương nổi bật
    color: "white",
    fontWeight: "700",
    textTransform: "uppercase",
    fontSize: "14px",
};

const tdStyles = {
    ...thTdStyles,
    backgroundColor: "#fff",
    fontSize: "14px",
};

const imageTdStyles = {
    ...tdStyles,
    width: "250px", // Giữ cột ảnh cố định
};

const imgStyles = {
    width: "200px",
    height: "100px",
    objectFit: "cover",
    borderRadius: "6px",
    transition: "transform 0.2s",
};

const buttonStyles = {
    padding: "8px 14px",
    backgroundColor: "#ff4d4f",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    transition: "background-color 0.2s",
};

// 💡 Style cho Modal Overlay và Content
const modalOverlayStyles = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)", // Nền tối
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    transition: "opacity 0.3s ease-in-out", // Hiệu ứng mờ dần
};

const modalContentStyles = (show) => ({
    backgroundColor: "#f4f7f6", // Màu nền sáng cho modal
    padding: "20px",
    borderRadius: "12px",
    maxWidth: "600px",
    width: "90%",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
    // 🔑 Hiệu ứng trượt từ trên xuống với transform
    transform: show ? "translateY(0)" : "translateY(-100vh)", 
    opacity: show ? 1 : 0,
    transition: "transform 0.5s ease-out, opacity 0.5s ease-out", 
});


// 💻 Component chính
function Slides() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // 🔑 State để quản lý hiển thị modal
  const [showModal, setShowModal] = useState(false); 

  // 🔒 Hàm lấy header với token (Giữ nguyên)
  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // 🧩 Lấy danh sách slides (Giữ nguyên)
  const fetchSlides = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("http://localhost:8080/slides", getAuthHeaders());
      setSlides(res.data);
    } catch (err) {
      console.error("❌ Error fetching slides:", err);
      setError("Không thể tải danh sách slide. Vui lòng kiểm tra server hoặc quyền truy cập.");
    } finally {
      setLoading(false);
    }
  };

  // 🗑️ Hàm xoá slide (Giữ nguyên)
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc muốn xóa slide "${name || id}" không?`)) return;

    try {
      await axios.delete(`http://localhost:8080/slides/show/${id}`, getAuthHeaders());
      alert("🗑️ Xóa slide thành công!");
      setSlides((prev) => prev.filter((slide) => slide.id !== id));
    } catch (err) {
      console.error("❌ Error deleting slide:", err);
      alert("Lỗi khi xóa slide!");
    }
  };
  
  // 🔑 Hàm xử lý sau khi upload thành công: đóng modal và tải lại danh sách
  const handleUploadSuccess = () => {
      setShowModal(false); // Đóng modal
      fetchSlides(); // Tải lại danh sách slides để cập nhật
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  if (loading) {
    return <div style={{ padding: "20px", fontSize: "18px" }}>Đang tải danh sách slide... ⏳</div>;
  }

  if (error) {
    return <div style={{ padding: "20px", color: "#e63946", fontSize: "16px" }}>Lỗi: {error} 😟</div>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>📸 Quản lý Slide Trang Chủ</h1>
      
      {/* 🔑 Nút thêm mới */}
      <button 
        style={{...buttonStyles, backgroundColor: "#00bfa5", marginBottom: "20px"}}
        onClick={() => setShowModal(true)} // Mở modal khi click
      >
        + Thêm Slide Mới
      </button>
      
      {slides.length === 0 ? (
        <p style={{ fontSize: "16px", color: "#666" }}>Không có slide nào được tìm thấy. 🖼️</p>
      ) : (
        <table style={tableStyles}>
          <thead>
            <tr>
              <th style={{ ...thStyles, width: "50px" }}>ID</th>
              <th style={thStyles}>Thứ tự</th>
              <th style={thStyles}>Tên Slide</th>
              <th style={thStyles}>URL Liên Kết</th>
              <th style={{ ...thStyles, width: "250px" }}>Ảnh</th>
              <th style={{ ...thStyles, width: "100px", textAlign: "center" }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {slides.map((slide) => (
              <tr key={slide.id}>
                <td style={tdStyles}>{slide.id}</td>
                <td style={tdStyles}>{slide.order || "N/A"}</td>
                <td style={tdStyles}>{slide.name || "N/A"}</td>
                <td style={tdStyles}>
                    <a href={slide.url} target="_blank" rel="noopener noreferrer" title={slide.url} style={{color: "#4a90e2", textDecoration: "none", maxWidth: "200px", display: "inline-block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>
                        {slide.url || "Không có liên kết"}
                    </a>
                </td>
                <td style={imageTdStyles}>
                  <img
                    src={slide.imgUrl}
                    alt={slide.name || `Slide ID ${slide.id}`}
                    style={imgStyles}
                  />
                </td>
                <td style={{ ...tdStyles, textAlign: "center" }}>
                  <button
                    onClick={() => handleDelete(slide.id, slide.name)}
                    style={buttonStyles}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* 🔑 Modal Component */}
      {showModal && (
        <div style={{...modalOverlayStyles, opacity: showModal ? 1 : 0}}>
          <div style={modalContentStyles(showModal)} onClick={(e) => e.stopPropagation()}> 
            {/* Nút đóng Modal */}
            <button 
                onClick={() => setShowModal(false)}
                style={{
                    position: 'absolute',
                    top: '15px',
                    right: '15px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: '#ff4d4f',
                    zIndex: 10,
                }}
            >
                &times;
            </button>
            {/* Component UploadSlide được lồng vào */}
            <UploadSlide onUploadSuccess={handleUploadSuccess} />
          </div>
        </div>
      )}
    </div>
  );
}

export default Slides;