// src/components/MainPage.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Header from './Header';


import { API_BASE_URL } from '../../config/api';
function MainPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const navigate = useNavigate();

  const handleProductClick = (id) => {
    navigate(`/productDetail/${id}`);
  };


  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/categories`);
        setCategories(res.data);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const fetchProductsByCategory = async (categoryName) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/products/category/${categoryName}`);
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  return (
    <div className="font-sans">
      <Header
        categories={categories}
        onCategoryClick={fetchProductsByCategory}
        onMenuClick={fetchAllProducts}
      />
      <div className="container mx-auto p-4">
        {products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-2">
            {products.map((product) => (
              <div 
                key={product.id} 
                className="relative aspect-square overflow-hidden group"
                onClick={() => handleProductClick(product.id)}
              >
                <img
                  src={product.imageUrl}
                  alt={`Product ${product.id}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 text-lg py-20">
            Không có sản phẩm nào để hiển thị.
          </div>
        )}
      </div>

    </div>
  );
}

export default MainPage;