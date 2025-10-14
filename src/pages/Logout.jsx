import { useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import { API_BASE_URL } from '../config/api';
function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleLogout = async () => {
      try {
        const refreshToken = localStorage.getItem("refreshToken");
        console.log("Refresh token gửi đi:", refreshToken);
  
        if (refreshToken) {
          await axios.post(`${API_BASE_URL}/auth/logout`,
            { refreshToken },
            { headers: { "Content-Type": "application/json" } }
          );
        }
  
        // Xoá sau khi gọi API
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
  
        navigate("/home"); // 👈 điều hướng về /home
      } catch (err) {
        console.error("Logout error:", err.response?.data || err.message);
  
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        navigate("/home"); // 👈 dù lỗi cũng về /home
      }
    };
  
    handleLogout();
  }, []); // 👈 chỉ chạy 1 lần khi mount
}

export default Logout;
