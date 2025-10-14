import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { API_BASE_URL } from '../../config/api';
const CategorySection = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/categories`);
        setCategories(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Lỗi khi fetch categories:", err);
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleCategoryClick = (categoryId, categoryName) => {
    // Encode category name to handle special characters like "/"
    navigate(`/products/category/${encodeURIComponent(categoryName)}`, { state: { categoryId } });
  };

  if (loading) {
    return (
      <section className="py-24 bg-white">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
          <div className="flex justify-center items-center h-96">
            <div className="flex flex-col items-center gap-4">
              <div className="w-1 h-12 bg-black animate-pulse"></div>
              <p className="text-sm tracking-wider text-gray-500 uppercase">Đang tải...</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 bg-white">
      <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <header className="text-center mb-20">
          <p className="text-xs tracking-[0.3em] uppercase text-gray-500 mb-4">
            Khám phá
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight mb-6">
            Bộ Sưu Tập
          </h2>
          <div className="w-20 h-px bg-black mx-auto"></div>
        </header>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          {categories.map((category) => (
            <article
              key={category.id}
              onClick={() => handleCategoryClick(category.id, category.name)}
              className="group cursor-pointer"
            >
              {/* Category Image */}
              <div className="relative aspect-[3/4] overflow-hidden mb-6 bg-gray-100">
                {category.imageUrl ? (
                  <img
                    src={
                      category.imageUrl.startsWith("http")
                        ? category.imageUrl
                        : `${API_BASE_URL}${category.imageUrl}`
                    }
                    alt={category.name}
                    className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg
                      className="w-16 h-16 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}

                {/* Overlay on Hover */}
                <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>

                {/* Shop Now Button - appears on hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                  <div className="border border-white px-8 py-3 text-white text-sm font-light tracking-wider uppercase backdrop-blur-sm bg-black/20 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    Xem ngay
                  </div>
                </div>
              </div>

              {/* Category Info */}
              <div className="text-center">
                <h3 className="text-xl md:text-2xl font-light tracking-wide mb-2 group-hover:translate-x-1 transition-transform duration-300">
                  {category.name}
                </h3>
                {category.productCount !== undefined && (
                  <p className="text-sm text-gray-500 font-light">
                    {category.productCount} sản phẩm
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* View All Link */}
        <div className="text-center mt-16">
          <button
            onClick={() => navigate("/display-products")}
            className="group inline-flex items-center gap-3 text-sm tracking-wider uppercase border-b-2 border-black pb-2 hover:gap-5 transition-all duration-300"
          >
            <span>Xem tất cả sản phẩm</span>
            <svg
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
