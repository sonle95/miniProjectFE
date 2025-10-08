import axios from "axios"
import { useState } from "react"
import { useNavigate } from "react-router-dom"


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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-white to-indigo-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-3xl font-bold text-center text-indigo-700 mb-6">Đăng nhập</h2>
        
        <form className="flex flex-col gap-4" onSubmit={handlingSubmit}>
          <input
            type="text"
            name="username"
            placeholder="Tên đăng nhập"
            value={form.username}
            onChange={handlingOnchange}
            required
            className="px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition"
          />
          
          <input
            type="password"
            name="password"
            placeholder="Mật khẩu"
            value={form.password}
            onChange={handlingOnchange}
            required
            className="px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition"
          />
    
          <button
            type="submit"
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-3 rounded-lg shadow-md transition duration-300"
          >
            Đăng nhập
          </button>
        </form>
    
        {message && (
          <p className="text-red-500 mt-4 text-center">{message}</p>
        )}
    
        <p className="mt-6 text-sm text-center text-gray-600">
          Chưa có tài khoản?{" "}
          <a href="/register" className="text-indigo-500 hover:underline">
            Đăng ký ngay
          </a>
        </p>
      </div>
    </div>
    
    )
}

export default Login