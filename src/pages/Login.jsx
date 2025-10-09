import axios from "axios"
import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"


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
        const response = await axios.post("http://localhost:8080/auth/login", form);


        localStorage.setItem("accessToken", response.data.token);
        localStorage.setItem("refreshToken", response.data.refreshToken);

        setMessage("Đăng nhập thành công!");
        console.log("Access Token:", response.data.token);
        console.log("Refresh Token:", response.data.refreshToken);

        navigate("/");
      } catch (error) {
        setMessage("Đăng nhập thất bại!");
        console.error("Lỗi:", error.response ? error.response.data : error.message);
      }
    };

    return(
      <div className="min-h-screen flex">
        {/* Left Side - Brand */}
        <div className="hidden lg:flex lg:w-1/2 bg-black flex-col justify-between p-12">
          <Link to="/" className="text-2xl font-light tracking-[0.2em] text-white">
            MEN FASHION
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
              <p className={`mt-6 text-center text-xs font-light ${
                message.includes("thành công") ? "text-black" : "text-gray-600"
              }`}>
                {message}
              </p>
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