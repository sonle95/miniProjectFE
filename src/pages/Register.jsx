import axios from "axios"
import { useState } from "react"
import { useNavigate } from "react-router-dom"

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
        if (form.password !== form.confirmPassword) {
          setMessage ( { text:"Password not match ❌, try again", type: "error" });
          return;
        }
        try {
          const response = await axios.post("http://localhost:8080/auth/register", form)
        
          setMessage({ text: "Đăng ký thành công!", type: "success" })
          console.log("Kết quả:", response.data)
          navigate("/home")
        } catch (error) {
          setMessage({ text: "Đăng ký thất bại!", type: "error" })
          console.error("Lỗi:", error.response ? error.response.data : error.message)
        }
      }
    
    

    return(
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-indigo-100 px-4 py-12">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">
        {/* Header */}
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Create an Account
        </h2>
    
        {/* Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Grid cho name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
              type="text"
              name="firstName"
              placeholder="First Name"
              value={form.firstName}
              onChange={handleChange}
              required
            />
            <input
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
              type="text"
              name="lastName"
              placeholder="Last Name"
              value={form.lastName}
              onChange={handleChange}
              required
            />
          </div>
    
          <input
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
          />
    
          <input
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <input
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
            type="password"
            name="confirmPassword"
            placeholder="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />
    
          <input
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
    
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
              type="text"
              name="phone"
              placeholder="Phone"
              value={form.phone}
              onChange={handleChange}
              required
            />
            <input
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
              type="date"
              name="dob"
              value={form.dob}
              onChange={handleChange}
              required
            />
          </div>
{/*     
          <input
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
            type="text"
            name="roles"
            placeholder="CUSTOMER"
            value={form.roles.join(",")}
            onChange={(e) =>
              setForm({
                ...form,
                roles: e.target.value.split(",").map((r) => r.trim()),
              })
            } */}
            {/* // required */}
          {/* /> */}
    
          {/* Submit */}
          <button
            className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 shadow-md active:scale-95 transition"
            type="submit"
          >
            Sign Up
          </button>
        </form>
    
        {/* Message */}
        {message.text && (
        <p
          className={`mt-6 text-center text-sm font-medium ${
            message.type === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {message.text}
        </p>
      )}
      </div>
    </div>
    
    )
}

export default Register
