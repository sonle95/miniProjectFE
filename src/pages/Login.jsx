import axios from "axios"
import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { API_BASE_URL } from '../config/api'


function Login(){
    const [form, setForm] = useState({
        username: "",
        password: ""
    })

    const [message, setMessage] = useState("")
    const navigate = useNavigate()

    const handlingOnchange = (e) => {
        setForm({...form, [e.target.name]: e.target.value})
    }

    const handlingSubmit = async(e) => {
      e.preventDefault();
      try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, form);


        localStorage.setItem("accessToken", response.data.token);
        localStorage.setItem("refreshToken", response.data.refreshToken);

        setMessage("Đăng nhập thành công!");
        console.log("Access Token:", response.data.token);
        console.log("Refresh Token:", response.data.refreshToken);

        navigate("/");
      } catch (error) {
        console.error("Lỗi:", error.response ? error.response.data : error.message);

        // Check for specific error codes
        if (error.response?.data?.code === 1069) {
          setMessage("Tài khoản của bạn đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên.");
        } else if (error.response?.data?.code === 1040) {
          setMessage("Mật khẩu không chính xác!");
        } else if (error.response?.data?.code === 1015) {
          setMessage("Tên đăng nhập không tồn tại!");
        } else {
          setMessage(error.response?.data?.message || "Đăng nhập thất bại!");
        }
      }
    };

    return(
      <div className="min-h-screen flex">
        {/* Left Side - Brand */}
        <div className="hidden lg:flex lg:w-1/2 bg-black flex-col justify-between p-12">
          <Link to="/" className="text-2xl font-light tracking-[0.2em] text-white">
           S Essentials
          </Link>

          <div className="text-white">
            <h1 className="text-5xl font-light tracking-tight mb-6 leading-tight">
              Chào mừng<br />trở lại
            </h1>
            <p className="text-sm font-light text-gray-400 tracking-wide">
              Đăng nhập để tiếp tục trải nghiệm mua sắm
            </p>
          </div>

          <div className="text-xs text-gray-500 font-light">
            © 2025 Men Fashion. All rights reserved.
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <Link to="/" className="lg:hidden block text-2xl font-light tracking-[0.2em] mb-12 text-center">
              MEN FASHION
            </Link>

            <div className="mb-12">
              <h2 className="text-3xl font-light tracking-tight mb-2">Đăng nhập</h2>
              <p className="text-xs text-gray-500 font-light uppercase tracking-wider">
                Nhập thông tin tài khoản của bạn
              </p>
            </div>

            <form className="space-y-6" onSubmit={handlingSubmit}>
              <div>
                <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                  Tên đăng nhập
                </label>
                <input
                  type="text"
                  name="username"
                  placeholder="Nhập tên đăng nhập"
                  value={form.username}
                  onChange={handlingOnchange}
                  required
                  className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                />
              </div>

              <div>
                <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="Nhập mật khẩu"
                  value={form.password}
                  onChange={handlingOnchange}
                  required
                  className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                />
              </div>

              <button
                type="submit"
                className="w-full h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Đăng nhập
              </button>
            </form>

            {message && (
              <div className={`mt-6 p-4 border text-center text-xs font-light ${
                message.includes("thành công")
                  ? "bg-green-50 border-green-200 text-green-800"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}>
                {message}
              </div>
            )}

            <div className="mt-8 pt-8 border-t border-gray-200 text-center">
              <p className="text-xs font-light text-gray-500">
                Chưa có tài khoản?{" "}
                <Link to="/register" className="text-black hover:opacity-70 transition-opacity uppercase tracking-wider">
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

    )
}

export default Login