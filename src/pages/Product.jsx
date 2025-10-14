import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import AddProduct from "./AddProduct";
import EditProduct from "./EditProduct";
import AdminTable from "../components/admin/AdminTable";
import ProductDetailModal from "../components/admin/ProductDetailModal";
import NotificationModal from "../components/admin/NotificationModal";
import ConfirmModal from "../components/admin/ConfirmModal";
import { Edit2, Trash2, Eye } from "lucide-react";

import { API_BASE_URL } from '../config/api';
function Product() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 8;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editProductId, setEditProductId] = useState(null);
  const [detailProductId, setDetailProductId] = useState(null);
  const isEditModalOpen = editProductId !== null;

  // Modal states
  const [notification, setNotification] = useState({ show: false, message: "", type: "success" });
  const [confirmModal, setConfirmModal] = useState({ show: false, productId: null });

  // ========== AUTH HEADERS ==========
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  // ========== FETCH CATEGORIES ==========
  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/categories`, getAuthHeaders());
      const categoryOptions = [
        { id: 0, name: "Tất cả", nameValue: "all" },
        ...res.data.map((cat) => ({
          ...cat,
          nameValue: cat.name,
        })),
      ];
      setCategories(categoryOptions);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  }, [getAuthHeaders]);

  // ========== FETCH PRODUCTS ==========
  const fetchProductsByPage = useCallback(
    async (page, keyword, category) => {
      setLoading(true);
      try {
        let url = `${API_BASE_URL}/products/page?page=${page}&size=${pageSize}`;

        if (keyword.trim() !== "") {
          url += `&keyword=${encodeURIComponent(keyword)}`;
        }

        if (category && category !== "all") {
          url += `&category=${encodeURIComponent(category)}`;
        }

        const res = await axios.get(url, getAuthHeaders());

        setProducts(res.data.content);
        setTotalPages(res.data.totalPages);
        setCurrentPage(res.data.number);
      } catch (err) {
        console.error("Error fetching products:", err);
        setProducts([]);
        setTotalPages(0);
        setCurrentPage(0);
      } finally {
        setLoading(false);
      }
    },
    [getAuthHeaders]
  );

  // ========== HANDLERS ==========
  const handleSearch = () => {
    setCurrentPage(0);
    fetchProductsByPage(0, searchKeyword, selectedCategory);
  };

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setSelectedCategory(newCategory);
    setCurrentPage(0);
    fetchProductsByPage(0, searchKeyword, newCategory);
  };

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 0 && pageNumber < totalPages) {
      setCurrentPage(pageNumber);
      fetchProductsByPage(pageNumber, searchKeyword, selectedCategory);
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmModal({ show: true, productId: id });
  };

  const handleConfirmDelete = async () => {
    const id = confirmModal.productId;
    setConfirmModal({ show: false, productId: null });

    try {
      await axios.delete(`${API_BASE_URL}/products/${id}`, getAuthHeaders());

      if (products.length === 1 && currentPage > 0) {
        const newPage = currentPage - 1;
        setCurrentPage(newPage);
        fetchProductsByPage(newPage, searchKeyword, selectedCategory);
      } else {
        fetchProductsByPage(currentPage, searchKeyword, selectedCategory);
      }

      setNotification({
        show: true,
        message: "Xóa sản phẩm thành công!",
        type: "success"
      });
    } catch (error) {
      console.error("Error deleting product:", error);
      setNotification({
        show: true,
        message: "Có lỗi khi xóa sản phẩm.",
        type: "error"
      });
    }
  };

  const handleProductActionSuccess = () => {
    setIsAddModalOpen(false);
    setEditProductId(null);
    fetchProductsByPage(currentPage, searchKeyword, selectedCategory);
  };

  const handleOpenEditModal = (id) => {
    setEditProductId(id);
  };

  const handleOpenDetailModal = (id) => {
    setDetailProductId(id);
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProductsByPage(0, searchKeyword, selectedCategory);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Truncate description function
  const truncateText = (text, maxLength = 80) => {
    if (!text) return "-";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Define table columns
  const columns = [
    {
      key: "id",
      label: "ID",
      render: (item) => (
        <span className="font-medium">{item.id}</span>
      ),
    },
    {
      key: "image",
      label: "Hình ảnh",
      render: (item) =>
        item.urls && item.urls.length > 0 ? (
          <img
            src={item.urls[0]?.startsWith('http') ? item.urls[0] : `${API_BASE_URL}${item.urls[0]}`}
            alt={item.name}
            className="w-16 h-16 object-cover bg-gray-100"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.parentElement.innerHTML =
                '<div class="w-16 h-16 bg-gray-100 flex items-center justify-center text-gray-400 text-xs">No image</div>';
            }}
          />
        ) : (
          <div className="w-16 h-16 bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
            No image
          </div>
        ),
    },
    {
      key: "stockKeepingUnit",
      label: "SKU",
      render: (item) => (
        <span className="text-xs text-gray-600">{item.stockKeepingUnit}</span>
      ),
    },
    {
      key: "name",
      label: "Tên sản phẩm",
      render: (item) => (
        <span className="font-medium">{item.name}</span>
      ),
    },
    {
      key: "description",
      label: "Mô tả",
      render: (item) => (
        <span className="text-gray-600">{truncateText(item.description, 60)}</span>
      ),
    },
    {
      key: "price",
      label: "Giá",
      render: (item) => (
        <span className="font-medium">{item.price.toLocaleString("vi-VN")}₫</span>
      ),
    },
    {
      key: "categoryName",
      label: "Danh mục",
    },
    {
      key: "variants",
      label: "Biến thể",
      render: (item) => {
        const variantCount = item.productVariants?.length || 0;
        return (
          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700">
            {variantCount} biến thể
          </span>
        );
      },
    },
    {
      key: "totalStock",
      label: "Tổng tồn kho",
      render: (item) => {
        const totalStock = item.productVariants?.reduce((sum, variant) => {
          return sum + (variant.stock?.quantity ?? 0);
        }, 0) ?? 0;

        const isLowStock = totalStock > 0 && totalStock <= 10;
        const isOutOfStock = totalStock === 0;

        return (
          <div className="flex flex-col items-start gap-1">
            <span className={`font-medium ${isOutOfStock ? 'text-red-600' : isLowStock ? 'text-orange-600' : 'text-gray-900'}`}>
              {totalStock}
            </span>
            {isOutOfStock && (
              <span className="text-[10px] px-1.5 py-0.5 bg-red-100 text-red-700 uppercase tracking-wider">Hết hàng</span>
            )}
            {isLowStock && (
              <span className="text-[10px] px-1.5 py-0.5 bg-orange-100 text-orange-700 uppercase tracking-wider">Sắp hết</span>
            )}
          </div>
        );
      },
    },
  ];

  // Render action buttons
  const renderActions = (item) => (
    <>
      <button
        onClick={() => handleOpenDetailModal(item.id)}
        className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 transition-colors"
        title="Xem chi tiết"
      >
        <Eye className="w-4 h-4" />
      </button>
      <button
        onClick={() => handleOpenEditModal(item.id)}
        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
        title="Chỉnh sửa"
      >
        <Edit2 className="w-4 h-4" />
      </button>
      <button
        onClick={() => handleDeleteClick(item.id)}
        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors"
        title="Xóa"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </>
  );

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-light tracking-tight mb-2">Quản lý sản phẩm</h1>
        <p className="text-sm font-light text-gray-500">Quản lý và theo dõi sản phẩm của cửa hàng</p>
      </div>

      {/* Admin Table */}
      <AdminTable
        data={products}
        columns={columns}
        renderActions={renderActions}
        loading={loading}
        emptyMessage="Không có sản phẩm nào"
        search={{
          value: searchKeyword,
          onChange: (e) => setSearchKeyword(e.target.value),
          onSubmit: handleSearch,
          placeholder: "Tìm kiếm sản phẩm...",
        }}
        filter={{
          value: selectedCategory,
          onChange: handleCategoryChange,
          options: categories.map((cat) => ({
            value: cat.nameValue,
            label: cat.name,
          })),
          label: "Danh mục",
        }}
        pagination={{
          current: currentPage,
          total: totalPages,
          onPageChange: handlePageChange,
        }}
        onAdd={() => setIsAddModalOpen(true)}
        addButtonText="Thêm sản phẩm"
      />

      {/* Add/Edit Product Modals */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div
          className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex justify-center items-center p-4 animate-fade-in"
          onClick={() => {
            setIsAddModalOpen(false);
            setEditProductId(null);
          }}
        >
          <div
            className="relative w-full max-w-6xl max-h-[95vh] bg-white overflow-hidden transform transition-all duration-300 animate-scale-in shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => {
                setIsAddModalOpen(false);
                setEditProductId(null);
              }}
              className="absolute top-6 right-6 z-10 p-2 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Modal Content */}
            <div className="overflow-y-auto max-h-[95vh]">
              {isAddModalOpen && <AddProduct onClose={() => setIsAddModalOpen(false)} onSuccess={handleProductActionSuccess} />}
              {isEditModalOpen && <EditProduct productId={editProductId} onClose={() => setEditProductId(null)} onSuccess={handleProductActionSuccess} />}
            </div>
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        isOpen={detailProductId !== null}
        onClose={() => setDetailProductId(null)}
        productId={detailProductId}
      />

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notification.show}
        onClose={() => setNotification({ show: false, message: "", type: "success" })}
        message={notification.message}
        type={notification.type}
      />

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={confirmModal.show}
        onClose={() => setConfirmModal({ show: false, productId: null })}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xóa"
        message="Bạn có chắc chắn muốn xóa sản phẩm này không?"
      />

      {/* Animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }

        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}

export default Product;
