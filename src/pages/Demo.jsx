// import { useState, useEffect } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";

// // Component ImageSlider để hiển thị từng ảnh một
// function ImageSlider({ urls, productName }) {
//   const [currentIndex, setCurrentIndex] = useState(0);

//   if (!urls || urls.length === 0) {
//     return (
//       <div className="h-40 w-full bg-gray-200 rounded-md mb-3 flex items-center justify-center">
//         <span className="text-gray-400 italic">No image</span>
//       </div>
//     );
//   }

//   const nextImage = () => {
//     setCurrentIndex((prev) => (prev + 1) % urls.length);
//   };

//   const prevImage = () => {
//     setCurrentIndex((prev) => (prev - 1 + urls.length) % urls.length);
//   };

//   return (
//     <div className="relative h-40 w-full mb-3 group">
//       {/* Main Image */}
//       <img
//         src={`http://localhost:8080${urls[currentIndex]}`}
//         alt={`${productName}-${currentIndex}`}
//         className="h-full w-full object-cover rounded-md"
//       />

//       {/* Navigation Buttons - chỉ hiển thị khi có nhiều hơn 1 ảnh */}
//       {urls.length > 1 && (
//         <>
//           {/* Previous Button */}
//           <button
//             onClick={prevImage}
//             className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full w-8 h-8 flex items-center justify-center transition-all duration-200 opacity-0 group-hover:opacity-100"
//           >
//             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
//             </svg>
//           </button>

//           {/* Next Button */}
//           <button
//             onClick={nextImage}
//             className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full w-8 h-8 flex items-center justify-center transition-all duration-200 opacity-0 group-hover:opacity-100"
//           >
//             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//             </svg>
//           </button>

//         </>
//       )}

//       {/* Dot Indicators - chỉ hiển thị khi hover */}
//       {urls.length > 1 && (
//         <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
//           {urls.map((_, index) => (
//             <button
//               key={index}
//               onClick={() => setCurrentIndex(index)}
//               className={`w-2 h-2 rounded-full transition-all duration-200 ${
//                 index === currentIndex 
//                   ? "bg-white" 
//                   : "bg-white bg-opacity-50 hover:bg-opacity-75"
//               }`}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// function Demo() {
//   const [categories, setCategories] = useState([]);
//   const [products, setProducts] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const navigate = useNavigate()

//   const handleProductClick = (id) => {
//     navigate(`/productDetail/${id}`);
//   };

//   useEffect(() => {
//     const fetchCategories = async () => {
//       try {
//         const res = await axios.get("http://localhost:8080/categories");
//         setCategories(res.data);
//       } catch (err) {
//         console.error("Error fetching categories:", err);
//       }
//     };
//     fetchCategories();
//   }, []);

//   // Lấy tất cả sản phẩm khi vào trang
//   useEffect(() => {
//     fetchAllProducts();
//   }, []);

//   const fetchAllProducts = async () => {
//     try {
//       const res = await axios.get("http://localhost:8080/products");
//       setProducts(res.data);
//       setSelectedCategory(null); // reset selection
//     } catch (err) {
//       console.error("Error fetching all products:", err);
//     }
//   };

//   // Lấy sản phẩm theo category
//   const fetchProductsByCategory = async (cat) => {
//     try {
//       const res = await axios.get(
//         `http://localhost:8080/products/category/${cat.name}`
//       );
//       setProducts(res.data);
//       setSelectedCategory(cat.id); // set lại selectedCategory theo id
//     } catch (err) {
//       console.error("Error fetching products:", err);
//     }
//   };

//   return (
//     <div className="flex min-h-screen bg-gray-100" >
//       {/* Sidebar */}
//       <aside className="w-64 bg-white shadow-md p-4">
//         <h2 className="text-xl font-bold mb-4">Categories</h2>
//         <ul className="space-y-2">
//           {/* Nút All products */}
//           <li>
//             <button
//               onClick={fetchAllProducts}
//               className={`w-full text-left p-2 rounded-lg ${
//                 selectedCategory === null
//                   ? "bg-blue-500 text-white"
//                   : "bg-gray-100 hover:bg-gray-200"
//               }`}
//             >
//               All Products
//             </button>
//           </li>

//           {/* Các category */}
//           {categories.map((cat) => (
//             <li key={cat.id}>
//               <button
//                 onClick={() => fetchProductsByCategory(cat)}
//                 className={`w-full text-left p-2 rounded-lg ${
//                   selectedCategory === cat.id
//                     ? "bg-blue-500 text-white"
//                     : "bg-gray-100 hover:bg-gray-200"
//                 }`}
//               >
//                 {cat.name}
//               </button>
//             </li>
//           ))}
//         </ul>
//       </aside>

//       {/* Product list */}
//       <main className="flex-1 p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
//         {products.map((p) => (
//           <div 
//             onClick={() => handleProductClick(p.id)} 
//             key={p.id}
//             className="bg-white shadow-md rounded-lg p-4 flex flex-col"
//           >
//             {/* Thay thế Swiper bằng ImageSlider custom */}
//             <ImageSlider urls={p.urls} productName={p.name} />
            
//             <h3 className="font-semibold text-lg">{p.name}</h3>
//             <p className="text-gray-600 text-sm flex-1">{p.description}</p>
//             <p className="text-red-500 font-bold mt-2">${p.price}</p>
//           </div>
//         ))}
//       </main>
//     </div>
//   );
// }

// export default Demo;