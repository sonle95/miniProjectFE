// src/components/ProductDetail.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Header from './HomePage/Header';
import Footer from './HomePage/Footer';
import NotificationModal from '../components/admin/NotificationModal';
import ConfirmModal from '../components/admin/ConfirmModal';
import { API_BASE_URL } from '../config/api';

function ProductDetail() {
  const params = useParams();
  const productId = params.productId ?? params.id;
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reviews, setReviews] = useState([]);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);

  // Modal states
  const [notification, setNotification] = useState({ show: false, message: "", type: "success" });
  const [confirmModal, setConfirmModal] = useState({ show: false, reviewId: null });

  // ====================== FETCH PRODUCT ======================
  useEffect(() => {
    if (!productId) {
      setError('productId không được tìm thấy trong route.');
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/products/${productId}`);
        setProduct(res.data);
      } catch (err) {
        console.error('Error fetching product:', err);
        setError(err.response?.data?.message || 'Lỗi khi tải sản phẩm.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // ====================== FETCH USER INFO ======================
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (token) {
          const res = await axios.get(`${API_BASE_URL}/users/myInfo`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setCurrentUserId(res.data.id);
        }
      } catch (err) {
        console.error('Error fetching user info:', err);
      }
    };
    fetchCurrentUser();
  }, []);

  // ====================== FETCH REVIEWS ======================
  const fetchReviews = async () => {
    if (!productId) {
      console.warn('⚠️ fetchReviews: productId is missing');
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      console.log('🔄 Fetching reviews for product:', productId);

      const res = await axios.get(`${API_BASE_URL}/reviews/product/${productId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      console.log('✅ Reviews fetched:', res.data);
      setReviews(res.data);
    } catch (err) {
      console.error('❌ Error fetching reviews:', err);
      console.error('Response:', err.response?.data);
    }
  };

  useEffect(() => {
    if (productId) fetchReviews();
  }, [productId]);

  // ====================== HANDLE REVIEW SUBMIT ======================
  const handleReviewSubmit = async () => {
    if (rating === 0 || reviewText.trim().length < 10) {
      setNotification({
        show: true,
        message: 'Vui lòng chọn số sao và nhập bình luận (tối thiểu 10 ký tự).',
        type: 'error'
      });
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      console.log('📝 Submitting review for productId:', productId);

      if (editingReviewId) {
        // UPDATE existing review
        console.log('✏️ Updating review:', editingReviewId);
        const res = await axios.put(
          `${API_BASE_URL}/reviews/${editingReviewId}`,
          { rating, comment: reviewText },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✅ Update response:', res.data);
        setNotification({
          show: true,
          message: 'Đã cập nhật đánh giá thành công!',
          type: 'success'
        });
      } else {
        // CREATE new review
        const variantId = selectedVariant?.id || product?.productVariants?.[0]?.id;
        console.log('➕ Creating new review with variantId:', variantId);
        const res = await axios.post(
          `${API_BASE_URL}/reviews`,
          {
            rating,
            comment: reviewText,
            productVariantId: variantId,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✅ Create response:', res.data);
        setNotification({
          show: true,
          message: 'Đã gửi đánh giá thành công!',
          type: 'success'
        });
      }

      // Refresh reviews list
      console.log('🔄 Refreshing reviews...');
      await fetchReviews();
      console.log('✅ Reviews refreshed, current reviews count:', reviews.length);

      setReviewText('');
      setRating(0);
      setShowReviewForm(false);
      setEditingReviewId(null);
    } catch (err) {
      console.error('❌ Error submitting review:', err);
      console.error('Response:', err.response?.data);
      setNotification({
        show: true,
        message: err.response?.data?.message || 'Không thể gửi đánh giá.',
        type: 'error'
      });
    }
  };

  // ====================== HANDLE REVIEW DELETE ======================
  const handleDeleteReviewClick = (reviewId) => {
    setConfirmModal({ show: true, reviewId });
  };

  const handleConfirmDelete = async () => {
    const reviewId = confirmModal.reviewId;
    setConfirmModal({ show: false, reviewId: null });

    try {
      const token = localStorage.getItem('accessToken');
      await axios.delete(`${API_BASE_URL}/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotification({
        show: true,
        message: 'Đã xóa đánh giá thành công!',
        type: 'success'
      });
      await fetchReviews();
    } catch (err) {
      console.error('Error deleting review:', err);
      setNotification({
        show: true,
        message: err.response?.data?.message || 'Không thể xóa đánh giá.',
        type: 'error'
      });
    }
  };

  // ====================== HANDLE REVIEW EDIT ======================
  const handleEditReview = (review) => {
    setEditingReviewId(review.id);
    setRating(review.rating);
    setReviewText(review.comment);
    setShowReviewForm(true);
  };

  const handleCancelEdit = () => {
    setEditingReviewId(null);
    setRating(0);
    setReviewText('');
    setShowReviewForm(false);
  };

  // ====================== CART ======================
  const handleAddToCart = async () => {
    if (!selectedVariant) {
      setNotification({
        show: true,
        message: 'Vui lòng chọn màu và size!',
        type: 'error'
      });
      return;
    }
    // Check if selected variant is out of stock
    if ((selectedVariant.stock?.quantity ?? 0) === 0) {
      setNotification({
        show: true,
        message: 'Sản phẩm này đã hết hàng!',
        type: 'error'
      });
      return;
    }
    // Check if quantity exceeds stock
    if (quantity > (selectedVariant.stock?.quantity ?? 0)) {
      setNotification({
        show: true,
        message: `Chỉ còn ${selectedVariant.stock?.quantity} sản phẩm trong kho!`,
        type: 'error'
      });
      return;
    }
    try {
      await axios.post(
        `${API_BASE_URL}/carts/add`,
        {
          productVariantId: selectedVariant.id,
          quantity,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
          withCredentials: true,
        }
      );
      setNotification({
        show: true,
        message: 'Đã thêm vào giỏ hàng!',
        type: 'success'
      });

      // Dispatch event to update cart count in Header
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      console.error('Add to cart error:', err);
      setNotification({
        show: true,
        message: `Không thể thêm vào giỏ: ${err.response?.data?.message || err.message}`,
        type: 'error'
      });
    }
  };

  const handleBuyNow = async () => {
    if (!selectedVariant) {
      setNotification({
        show: true,
        message: 'Vui lòng chọn màu và size!',
        type: 'error'
      });
      return;
    }
    // Check if selected variant is out of stock
    if ((selectedVariant.stock?.quantity ?? 0) === 0) {
      setNotification({
        show: true,
        message: 'Sản phẩm này đã hết hàng!',
        type: 'error'
      });
      return;
    }
    // Check if quantity exceeds stock
    if (quantity > (selectedVariant.stock?.quantity ?? 0)) {
      setNotification({
        show: true,
        message: `Chỉ còn ${selectedVariant.stock?.quantity} sản phẩm trong kho!`,
        type: 'error'
      });
      return;
    }
    try {
      await axios.post(
        `${API_BASE_URL}/carts/add`,
        {
          productVariantId: selectedVariant.id,
          quantity,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
          withCredentials: true,
        }
      );

      // Dispatch event to update cart count in Header
      window.dispatchEvent(new Event('cartUpdated'));

      navigate('/checkout');
    } catch (err) {
      console.error('Buy now error:', err);
      setNotification({
        show: true,
        message: `Không thể mua: ${err.response?.data?.message || err.message}`,
        type: 'error'
      });
    }
  };

  // ====================== UI STATE ======================
  if (loading) return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="flex flex-col items-center justify-center py-32">
        <div className="w-1 h-12 bg-black animate-pulse mb-4"></div>
        <p className="text-xs tracking-wider text-gray-500 uppercase">Đang tải...</p>
      </div>
    </div>
  );
  if (error) return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="flex items-center justify-center py-32">
        <p className="text-sm text-red-600">{error}</p>
      </div>
    </div>
  );
  if (!product) return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="flex items-center justify-center py-32">
        <p className="text-sm text-gray-500">Không tìm thấy sản phẩm.</p>
      </div>
    </div>
  );

  const {
    name = '',
    stockKeepingUnit = '',
    price,
    urls = [],
    productVariants = [],
    description = '',
    categoryName = '',
  } = product;

  const uniqueColors = [...new Map(productVariants.map(v => [v.color?.id ?? v.color, v.color])).values()];

  // Check if a color is out of stock (all variants of that color have quantity = 0)
  const isColorOutOfStock = (color) => {
    const variantsOfColor = productVariants.filter(
      v => (v.color?.id ?? v.color) === (color?.id ?? color)
    );
    return variantsOfColor.length > 0 && variantsOfColor.every(v => (v.stock?.quantity ?? 0) === 0);
  };

  const availableSizes = selectedColor
    ? productVariants.filter(v => (v.color?.id ?? v.color) === (selectedColor?.id ?? selectedColor))
    : [];

  // Check if a specific size of the selected color is out of stock
  const isSizeOutOfStock = (size) => {
    const variant = productVariants.find(
      v => (v.color?.id ?? v.color) === (selectedColor?.id ?? selectedColor) && v.size === size
    );
    return variant && (variant.stock?.quantity ?? 0) === 0;
  };

  const handleSelectColor = (color) => {
    // Don't allow selecting out of stock colors
    if (isColorOutOfStock(color)) {
      return;
    }
    setSelectedColor(color);
    setSelectedSize(null);
    setSelectedVariant(null);
  };

  const handleSelectSize = (size) => {
    // Don't allow selecting out of stock sizes
    if (isSizeOutOfStock(size)) {
      return;
    }
    setSelectedSize(size);
    const variant = productVariants.find(
      v => (v.color?.id ?? v.color) === (selectedColor?.id ?? selectedColor) && v.size === size
    );
    setSelectedVariant(variant || null);
  };

  // ====================== RENDER ======================
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-24 pb-20">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
          {/* Breadcrumb */}
          <div className="mb-8">
            <Link to="/" className="text-xs text-gray-500 hover:text-black transition-colors uppercase tracking-wider">
              Trang chủ
            </Link>
            {categoryName && (
              <>
                <span className="text-gray-300 mx-2">/</span>
                <span className="text-xs text-gray-500 uppercase tracking-wider">{categoryName}</span>
              </>
            )}
            <span className="text-gray-300 mx-2">/</span>
            <span className="text-xs text-black uppercase tracking-wider">{name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            {/* Left: Images Grid */}
            <div className="grid grid-cols-2 gap-4">
              {urls.length > 0 ? (
                urls.map((url, index) => (
                  <div key={index} className="aspect-[3/4] overflow-hidden bg-gray-100">
                    <img
                      src={url.startsWith('http') ? url : `${API_BASE_URL}${url}`}
                      alt={`${name} ${index + 1}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                ))
              ) : (
                <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center col-span-2">
                  <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>

            {/* Right: Product Info */}
            <div className="flex flex-col space-y-8">
              {/* Title & Price */}
              <div>
                <h1 className="text-3xl md:text-4xl font-light tracking-tight mb-3">{name}</h1>
                <p className="text-2xl font-light mb-2">{price?.toLocaleString('vi-VN')}₫</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider">SKU: {stockKeepingUnit}</p>
              </div>

              {/* Color Selection */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-xs font-light uppercase tracking-wider mb-4">Màu sắc</h3>
                <div className="flex flex-wrap gap-3">
                  {uniqueColors.length > 0 ? uniqueColors.map((color, i) => {
                    const outOfStock = isColorOutOfStock(color);
                    return (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <button
                          onClick={() => handleSelectColor(color)}
                          disabled={outOfStock}
                          className={`w-10 h-10 border transition-all relative ${
                            outOfStock
                              ? 'opacity-40 cursor-not-allowed border-gray-300'
                              : (selectedColor?.id ?? selectedColor) === (color?.id ?? color)
                              ? 'border-black scale-110'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                          style={{ backgroundColor: color.hexCode ?? color }}
                          title={outOfStock ? 'Hết hàng' : (color.name ?? color)}
                          aria-label={`Select color ${color.name ?? color}`}
                        >
                          {outOfStock && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-full h-px bg-gray-600 rotate-45"></div>
                            </div>
                          )}
                        </button>
                        {outOfStock && (
                          <span className="text-[10px] text-red-600 font-light text-center whitespace-nowrap">
                            Hết hàng
                          </span>
                        )}
                      </div>
                    );
                  }) : <span className="text-sm text-gray-500 font-light">Không có màu</span>}
                </div>
                {selectedColor && isColorOutOfStock(selectedColor) && (
                  <p className="mt-3 text-xs text-red-600 font-light">
                    Hết hàng, vui lòng chọn màu khác
                  </p>
                )}
              </div>

              {/* Size Selection */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-xs font-light uppercase tracking-wider mb-4">Kích thước</h3>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.length > 0 ? availableSizes.map((variant, i) => {
                    const size = variant.size;
                    const outOfStock = isSizeOutOfStock(size);
                    return (
                      <button
                        key={i}
                        onClick={() => handleSelectSize(size)}
                        disabled={outOfStock}
                        className={`min-w-[3rem] h-12 px-4 border text-xs font-light uppercase tracking-wider transition-colors relative ${
                          outOfStock
                            ? 'opacity-40 cursor-not-allowed border-gray-300 text-gray-400'
                            : selectedSize === size
                            ? 'bg-black text-white border-black'
                            : 'border-gray-300 hover:border-black'
                        }`}
                        title={outOfStock ? 'Hết hàng' : size}
                      >
                        {size}
                        {outOfStock && (
                          <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] text-red-600 whitespace-nowrap">
                            Hết hàng
                          </span>
                        )}
                      </button>
                    );
                  }) : <span className="text-sm text-gray-500 font-light">Chọn màu để hiển thị size</span>}
                </div>
              </div>

              {/* Quantity & Add to Cart */}
              <div className="border-t border-gray-200 pt-8">
                {selectedVariant && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-600 font-light">
                      Còn lại: <span className="font-medium text-black">{selectedVariant.stock?.quantity ?? 0}</span> sản phẩm
                    </p>
                  </div>
                )}
                <div className="flex gap-4 mb-4">
                  <div className="border border-gray-300 flex items-center">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-12 h-12 flex items-center justify-center hover:bg-gray-100 transition-colors"
                    >
                      <span className="text-lg">−</span>
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={selectedVariant ? (selectedVariant.stock?.quantity ?? 999) : 999}
                      value={quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 1;
                        const maxQty = selectedVariant ? (selectedVariant.stock?.quantity ?? 999) : 999;
                        setQuantity(Math.max(1, Math.min(val, maxQty)));
                      }}
                      className="w-16 h-12 text-center border-l border-r border-gray-300 focus:outline-none text-sm font-light"
                    />
                    <button
                      onClick={() => {
                        const maxQty = selectedVariant ? (selectedVariant.stock?.quantity ?? 999) : 999;
                        setQuantity(Math.min(quantity + 1, maxQty));
                      }}
                      className="w-12 h-12 flex items-center justify-center hover:bg-gray-100 transition-colors"
                    >
                      <span className="text-lg">+</span>
                    </button>
                  </div>
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
                  >
                    Thêm vào giỏ
                  </button>
                </div>
                <button
                  onClick={handleBuyNow}
                  className="w-full h-12 border border-black text-black text-xs font-light uppercase tracking-wider hover:bg-black hover:text-white transition-colors"
                >
                  Mua ngay
                </button>
              </div>

              {/* Description */}
              {description && (
                <div className="border-t border-gray-200 pt-8">
                  <h3 className="text-xs font-light uppercase tracking-wider mb-4">Chi tiết sản phẩm</h3>
                  <p className="text-sm text-gray-600 font-light leading-relaxed whitespace-pre-line">{description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* ======= REVIEW SECTION ======= */}
      <section className="border-t border-gray-200">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-12 py-20">
          <h2 className="text-2xl font-light tracking-tight mb-12">Đánh giá sản phẩm</h2>

          {reviews.length === 0 ? (
            <p className="text-sm text-gray-500 font-light mb-8">Chưa có đánh giá nào cho sản phẩm này.</p>
          ) : (
            <div className="space-y-6 mb-12">
              {reviews.map((r, i) => (
                <article key={i} className="border-b border-gray-200 pb-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex">
                          {[...Array(5)].map((_, idx) => (
                            <span key={idx} className={`text-sm ${idx < r.rating ? 'text-black' : 'text-gray-300'}`}>★</span>
                          ))}
                        </div>
                        <span className="text-xs font-light uppercase tracking-wider">{r.userName}</span>
                      </div>
                      <span className="text-xs text-gray-500">{r.createdAt}</span>
                    </div>
                    {currentUserId === r.userId && (
                      <div className="flex gap-4">
                        <button
                          onClick={() => handleEditReview(r)}
                          className="text-xs text-gray-600 hover:text-black transition-colors uppercase tracking-wider"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDeleteReviewClick(r.id)}
                          className="text-xs text-gray-600 hover:text-black transition-colors uppercase tracking-wider"
                        >
                          Xóa
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-700 font-light leading-relaxed">{r.comment}</p>
                </article>
              ))}
            </div>
          )}

          {/* Nút mở form */}
          {!editingReviewId && (
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
              {showReviewForm ? 'Đóng' : 'Viết đánh giá'}
            </button>
          )}

          {/* Form đánh giá */}
          {showReviewForm && (
            <div className="mt-8 border border-gray-200 p-8">
              <h3 className="text-sm font-light uppercase tracking-wider mb-6">
                {editingReviewId ? 'Chỉnh sửa đánh giá' : 'Viết đánh giá mới'}
              </h3>
              <div className="flex gap-1 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`text-2xl transition-colors ${star <= rating ? 'text-black' : 'text-gray-300 hover:text-gray-400'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Nhập bình luận của bạn..."
                className="w-full border border-gray-300 p-4 mb-6 focus:outline-none focus:border-black transition-colors text-sm font-light"
                rows={6}
              />
              <div className="flex gap-4">
                <button
                  onClick={handleReviewSubmit}
                  className="px-8 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
                >
                  {editingReviewId ? 'Cập nhật' : 'Gửi đánh giá'}
                </button>
                {editingReviewId && (
                  <button
                    onClick={handleCancelEdit}
                    className="px-8 py-3 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
                  >
                    Hủy
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />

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
        onClose={() => setConfirmModal({ show: false, reviewId: null })}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xóa"
        message="Bạn có chắc muốn xóa đánh giá này?"
      />
    </div>
  );
}

export default ProductDetail;
