import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminModal from "./AdminModal";
import { Package, DollarSign, Hash, Layers, Tag, FileText, Image as ImageIcon } from "lucide-react";

/**
 * ProductDetailModal Component
 * Hiển thị toàn bộ thông tin chi tiết của sản phẩm
 *
 * @param {Object} props
 * @param {Boolean} props.isOpen - Modal open state
 * @param {Function} props.onClose - Function to close modal
 * @param {Number} props.productId - Product ID to fetch details
 */
function ProductDetailModal({ isOpen, onClose, productId }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    if (isOpen && productId) {
      fetchProductDetails();
    }
  }, [isOpen, productId]);

  const fetchProductDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`http://localhost:8080/products/${productId}`, getAuthHeaders());
      console.log("Product data:", res.data); // Debug log
      setProduct(res.data);
    } catch (err) {
      console.error("Error fetching product details:", err);
      setError("Không thể tải thông tin sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to process image URL
  const getImageUrl = (url) => {
    if (!url) return null;
    // If URL already starts with http, return as is
    if (url.startsWith('http')) return url;
    // Otherwise, prepend base URL
    return `http://localhost:8080${url}`;
  };

  const InfoRow = ({ icon: Icon, label, value, fullWidth = false }) => (
    <div className={`${fullWidth ? 'col-span-2' : ''} space-y-2`}>
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-gray-500" />
        <label className="text-xs font-light uppercase tracking-wider text-gray-500">
          {label}
        </label>
      </div>
      <div className="text-sm font-light text-gray-900 pl-6">
        {value || <span className="text-gray-400 italic">Chưa có thông tin</span>}
      </div>
    </div>
  );

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title="Chi tiết sản phẩm"
      size="xl"
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-1 h-12 bg-black animate-pulse mb-4"></div>
          <p className="text-xs tracking-wider text-gray-500 uppercase">Đang tải...</p>
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-sm font-light text-red-600">{error}</p>
        </div>
      ) : product ? (
        <div className="space-y-8">
          {/* Product Images */}
          {((product.urls && product.urls.length > 0) || (product.images && product.images.length > 0)) && (
            <div>
              <h3 className="text-sm font-light uppercase tracking-wider text-gray-700 mb-4 flex items-center gap-2">
                <ImageIcon className="w-4 h-4" />
                Hình ảnh sản phẩm
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {(product.urls || product.images)?.map((img, index) => {
                  // Handle both string URL and object with url property
                  const imageUrl = typeof img === 'string' ? getImageUrl(img) : getImageUrl(img?.url);

                  return (
                    <div key={index} className="aspect-square bg-gray-100 overflow-hidden border border-gray-200">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Basic Information */}
          <div className="border-t border-gray-200 pt-8">
            <h3 className="text-sm font-light uppercase tracking-wider text-gray-700 mb-6">Thông tin cơ bản</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InfoRow icon={Package} label="Tên sản phẩm" value={product.name} fullWidth />
              <InfoRow icon={Tag} label="SKU" value={product.stockKeepingUnit} />
              <InfoRow icon={DollarSign} label="Giá" value={product.price ? `${Number(product.price).toLocaleString('vi-VN')}₫` : null} />
              <InfoRow icon={Layers} label="Danh mục" value={product.categoryName || product.category?.name} />
              <InfoRow icon={Hash} label="Mã sản phẩm" value={product.id} />
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div className="border-t border-gray-200 pt-8">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4 text-gray-500" />
                <h3 className="text-sm font-light uppercase tracking-wider text-gray-700">Mô tả</h3>
              </div>
              <div className="pl-6 text-sm font-light text-gray-900 leading-relaxed whitespace-pre-wrap">
                {product.description}
              </div>
            </div>
          )}

          {/* Product Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="border-t border-gray-200 pt-8">
              <h3 className="text-sm font-light uppercase tracking-wider text-gray-700 mb-4">Biến thể sản phẩm ({product.variants.length})</h3>
              <div className="space-y-3">
                {product.variants.map((variant, index) => (
                  <div key={variant.id || index} className="border border-gray-200 p-4 hover:border-black transition-colors">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm font-light">
                      <div>
                        <span className="text-gray-500 text-xs uppercase tracking-wider">Màu:</span>
                        <p className="mt-1">{variant.color || variant.colorName || '-'}</p>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs uppercase tracking-wider">Size:</span>
                        <p className="mt-1">{variant.size || variant.sizeName || '-'}</p>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs uppercase tracking-wider">Tồn kho:</span>
                        <p className="mt-1">{variant.stockQuantity ?? '-'}</p>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs uppercase tracking-wider">Giá:</span>
                        <p className="mt-1">{variant.price ? `${Number(variant.price).toLocaleString('vi-VN')}₫` : '-'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Close Button */}
          <div className="border-t border-gray-200 pt-8 flex justify-end">
            <button
              onClick={onClose}
              className="px-8 py-3 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      ) : null}
    </AdminModal>
  );
}

export default ProductDetailModal;
