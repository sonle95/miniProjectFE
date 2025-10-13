import { BrowserRouter, Routes, Route } from "react-router-dom";
import Product from "./pages/Product";
import Category from "./pages/Category";
import EditProduct from "./pages/EditProduct";
import AddProduct from "./pages/AddProduct";
import CreateCategory from "./pages/CreateCategory";
import Stock from "./pages/Stock";
import EditCategory from "./pages/EditCategory";
import CreateStock from "./pages/CreateStock";
import EditStock from "./pages/EditStock";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Login from "./pages/Login";
import UploadImages from "./pages/UploadImages";
// import Demo from "./pages/Demo";
import Variant from "./pages/Variant";
import EditVariant from "./pages/EditVariant";
import CreateVariant from "./pages/CreateVariant";
import Dashboard from "./pages/Dashboard";
import Order from "./pages/Order";
import User from "./pages/User";
import ProductDetail from "./pages/ProductDetail";
import ProductByCategory from "./pages/ProductPage/ProductByCategory";
import MainPage from "./pages/HomePage/MainPage";
import UploadSlide from "./pages/UploadSlide";
import SlideList from "./pages/SlideList";
import Logout from "./pages/Logout";
import CartManager from "./pages/CartManager";
import Checkout from "./pages/CheckOut";
import UserDetail from "./pages/UserDetail";
import UserAddress from "./pages/UserAddress";
import Images from "./pages/Images";
import Slides from "./pages/Slides";
import Statistic from "./pages/Statistic";
import DisplayProducts from "./pages/DisplayProducts";
import DashboardHome from "./pages/DashboardHome";
import PaymentCallback from "./pages/PaymentCallback";
import MyOrder from "./pages/MyOrder";
import OrderHistory from "./pages/OrderHistory";
import RoleManagement from "./pages/RoleManagement";
import PermissionManagement from "./pages/PermissionManagement";





function App() {
  return (
    <>
      <BrowserRouter>
    
        <Routes>
        <Route path="/dashboard" element={<Dashboard />}>
          <Route index element={<DashboardHome />} />
          <Route path="products" element={<Product />} />
          <Route path="categories" element={<Category />} />
          <Route path="stocks" element={<Stock />} />
          <Route path="variants" element={<Variant />} />
          <Route path="orders" element={<Order />} />
          <Route path="users" element={<User />} />
          <Route path="roles" element={<RoleManagement />} />
          <Route path="permissions" element={<PermissionManagement />} />
          <Route path="UserAddress" element={<UserAddress />} />
          <Route path="slides" element={<Slides />} />
          <Route path="images" element={<Images />} />
        </Route>

          <Route path="/dashboard" element={<Dashboard/>}></Route>
          <Route path="/products" element={<Product/>}> </Route>
          <Route path="/categories" element={<Category/>}></Route>
          <Route path="/products/edit/:id" element={<EditProduct/>}></Route>
          <Route path="/products/add" element={<AddProduct/>}></Route>
          <Route path="/categories/create" element={<CreateCategory/>}></Route>
          <Route path="/categories/edit/:id" element={<EditCategory/>}></Route>
          <Route path="/stocks" element={<Stock/>}></Route>
          <Route path="/stocks/create" element={<CreateStock/>}></Route>
          <Route path="/stocks/edit/:id" element={<EditStock/>}></Route>
          <Route path="/register" element={<Register/>}></Route>
          <Route path="/login" element={<Login/>}></Route>
          <Route path="/" element={<Home/>}></Route>
          <Route path="/upload/images" element={<UploadImages/>}></Route>
          {/* <Route path="/" element={<Demo/>}></Route> */}
          <Route path="/variants" element={<Variant/>}></Route> 
          <Route path="/variants/edit/:id" element={<EditVariant/>}></Route>
          <Route path="/variants/create" element={<CreateVariant/>}></Route>
          <Route path="/orders" element={<Order/>}></Route>
          <Route path="/users" element={<User/>}></Route>
          <Route path="/productDetail" element={<ProductDetail/>}></Route>
          <Route path="/productByCategory" element={<ProductByCategory/>}></Route>
          <Route path="/main" element={<MainPage/>}></Route>
          <Route path="/products" element={<ProductByCategory />} />
          <Route path="/products/category/:categoryName" element={<ProductByCategory />} />
          <Route path="/products/:productId" element={<ProductDetail />} />
          <Route path="/upload/slides" element={<UploadSlide />} />
          <Route path="/slides/list" element={<SlideList />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="/cart-manager" element={<CartManager />} />
          <Route path="/checkout" element={<Checkout/>} />
          <Route path="/users/detail" element={<UserDetail/>} />
          <Route path="/userAddress" element={<UserAddress/>} />
          <Route  path="/slides" element={<Slides/>} />
          <Route  path="/images" element={<Images/>} />
          <Route  path="/statistics" element={<Statistic/>} />
          <Route  path="/display-products" element={<DisplayProducts/>} />
          <Route  path="/payment/callback" element={<PaymentCallback/>} />
          <Route  path="/my-order/:orderId" element={<MyOrder/>} />
          <Route  path="/order-history" element={<OrderHistory/>} />



        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
