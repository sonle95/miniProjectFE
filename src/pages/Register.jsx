import axios from "axios"
import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { API_BASE_URL } from '../config/api'

function Register(){
    const [form, setForm] = useState({
        username: "",
        password: "",
        confirmPassword: "",
        email: "",
        firstName: "",
        lastName: "",
        phone:"",
        dob: "",
        roles:[]
    })

    const [message, setMessage] = useState({ text: "", type: "" })
    const navigate = useNavigate()

    const handleChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value})
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Frontend validation
        if (form.username.length < 3) {
          setMessage({ text: "Tên đăng nhập phải có ít nhất 3 ký tự!", type: "error" });
          return;
        }

        if (form.password.length < 8) {
          setMessage({ text: "Mật khẩu phải có ít nhất 8 ký tự!", type: "error" });
          return;
        }

        if (form.password !== form.confirmPassword) {
          setMessage({ text: "Mật khẩu không khớp. Vui lòng thử lại", type: "error" });
          return;
        }

        try {
          const response = await axios.post(`${API_BASE_URL}/auth/register`, form)

          setMessage({ text: "Đăng ký thành công! Đang chuyển đến trang đăng nhập...", type: "success" })
          console.log("Kết quả:", response.data)
          setTimeout(() => navigate("/login"), 1500)
        } catch (error) {
          console.error("Lỗi:", error.response ? error.response.data : error.message)

          // Handle specific error codes
          const errorCode = error.response?.data?.code;
          const errorMessage = error.response?.data?.message;

          if (errorCode === 1001) {
            setMessage({ text: "Tên đăng nhập đã tồn tại! Vui lòng chọn tên khác.", type: "error" });
          } else if (errorCode === 1039) {
            setMessage({ text: "Email đã được sử dụng! Vui lòng dùng email khác.", type: "error" });
          } else if (errorCode === 1004) {
            setMessage({ text: "Mật khẩu phải có ít nhất 8 ký tự!", type: "error" });
          } else if (errorCode === 1049) {
            setMessage({ text: "Mật khẩu và xác nhận mật khẩu không khớp!", type: "error" });
          } else if (errorCode === 1003) {
            setMessage({ text: "Tên đăng nhập phải có ít nhất 8 ký tự!", type: "error" });
          } else {
            setMessage({
              text: errorMessage || "Đăng ký thất bại! Vui lòng kiểm tra lại thông tin.",
              type: "error"
            });
          }
        }
      }



    return(
      <div className="min-h-screen flex">
        {/* Left Side - Brand */}
        <div className="hidden lg:flex lg:w-1/2 bg-black flex-col justify-between p-12">
          <Link to="/" className="text-2xl font-light tracking-[0.2em] text-white">
            S Essentials
          </Link>

          <div className="text-white">
            <h1 className="text-5xl font-light tracking-tight mb-6 leading-tight">
              Bắt đầu<br />hành trình của bạn
            </h1>
            <p className="text-sm font-light text-gray-400 tracking-wide">
              Tạo tài khoản để trải nghiệm mua sắm đẳng cấp
            </p>
          </div>

          <div className="text-xs text-gray-500 font-light">
            © 2025 Men Fashion. All rights reserved.
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto">
          <div className="w-full max-w-lg py-8">
            {/* Mobile Logo */}
            <Link to="/" className="lg:hidden block text-2xl font-light tracking-[0.2em] mb-12 text-center">
              MEN FASHION
            </Link>

            <div className="mb-12">
              <h2 className="text-3xl font-light tracking-tight mb-2">Đăng ký</h2>
              <p className="text-xs text-gray-500 font-light uppercase tracking-wider">
                Tạo tài khoản mới
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                    Tên
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    placeholder="Nhập tên"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                    className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                  />
                </div>
                <div>
                  <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                    Họ
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Nhập họ"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                    className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                  />
                </div>
              </div>

              {/* Username */}
              <div>
                <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                  Tên đăng nhập
                </label>
                <input
                  type="text"
                  name="username"
                  placeholder="Chọn tên đăng nhập"
                  value={form.username}
                  onChange={handleChange}
                  required
                  className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                />
              </div>

              {/* Password Fields */}
              <div>
                <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="Tạo mật khẩu"
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                />
                <p className="mt-1 text-xs font-light text-gray-400">
                  Mật khẩu phải có ít nhất 8 ký tự
                </p>
              </div>

              <div>
                <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                  Xác nhận mật khẩu
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Nhập lại mật khẩu"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                />
              </div>

              {/* Phone & DOB */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                    Số điện thoại
                  </label>
                  <input
                    type="text"
                    name="phone"
                    placeholder="0123456789"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                  />
                </div>
                <div>
                  <label className="block text-xs font-light uppercase tracking-wider text-gray-500 mb-2">
                    Ngày sinh
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={form.dob}
                    onChange={handleChange}
                    required
                    className="w-full h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Đăng ký
              </button>
            </form>

            {/* Message */}
            {message.text && (
              <div className={`mt-6 p-4 border text-center text-xs font-light ${
                message.type === "success"
                  ? "bg-green-50 border-green-200 text-green-800"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}>
                {message.text}
              </div>
            )}

            <div className="mt-8 pt-8 border-t border-gray-200 text-center">
              <p className="text-xs font-light text-gray-500">
                Đã có tài khoản?{" "}
                <Link to="/login" className="text-black hover:opacity-70 transition-opacity uppercase tracking-wider">
                  Đăng nhập ngay
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

    )
}

export default Register
