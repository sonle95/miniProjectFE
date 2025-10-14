import React, { useState, useEffect } from "react";
import axios from "axios";

import { API_BASE_URL } from '../config/api';
function UserDetail({ id }) {
  const [user, setUser] = useState({});
  const [addresses, setAddresses] = useState([]);


  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }
  // Lấy thông tin user
  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/users/${id}`, getAuthHeaders());
      setUser(response.data);
    } catch (error) {
      console.error("❌ Lỗi khi lấy user:", error);
    }
  };

  // Lấy danh sách địa chỉ của user
  const fetchAddresses = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/addresses/user/${id}`, getAuthHeaders());
      setAddresses(response.data);
    } catch (error) {
      console.error("❌ Lỗi khi lấy địa chỉ:", error);
    }   
  };

  useEffect(() => {
    if (id) {
      fetchUser();
      fetchAddresses();
    }
  }, [id]);

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h1 className="text-xl font-bold mb-3 text-gray-800">
        {user.firstName} {user.lastName}
      </h1>
      <p><strong>👤 Username:</strong> {user.username}</p>
      <p><strong>📧 Email:</strong> {user.email}</p>
      <p><strong>🎂 DOB:</strong> {user.dob}</p>

      <h2 className="text-lg font-semibold mt-5 mb-2">🏠 Danh sách địa chỉ</h2>

      {addresses.length > 0 ? (
        addresses.map((addr) => (
          <div key={addr.id} className="border rounded-lg p-3 mb-3 bg-gray-50">
            <p>
              <strong>Họ tên:</strong> {addr.firstName} {addr.lastName}
            </p>
            <p>
              <strong>Địa chỉ:</strong> {addr.street}, {addr.ward}, {addr.district}, {addr.province}
            </p>
            <p>
              <strong>Điện thoại:</strong> {addr.phone}
            </p>
            <p>
              <strong>Mặc định:</strong> {addr.addressDefault ? "✅ Có" : "❌ Không"}
            </p>
          </div>
        ))
      ) : (
        <p className="text-gray-500 italic">
          Người dùng này chưa có địa chỉ nào.
        </p>
      )}
    </div>
  );
}

export default UserDetail;
