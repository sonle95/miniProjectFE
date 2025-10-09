import React, { useState, useEffect } from "react";
import axios from "axios";
import { User, Mail, Calendar, MapPin } from "lucide-react";

function UserDetail({ id }) {
  const [user, setUser] = useState({});
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Lấy thông tin user
  const fetchUser = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/users/${id}`, getAuthHeaders());
      setUser(response.data);
    } catch (error) {
      console.error("Lỗi khi lấy user:", error);
    } finally {
      setLoading(false);
    }
  };

  // Lấy danh sách địa chỉ của user
  const fetchAddresses = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/addresses/user/${id}`, getAuthHeaders());
      setAddresses(response.data);
    } catch (error) {
      console.error("Lỗi khi lấy địa chỉ:", error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchUser();
      fetchAddresses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-16">
        <div className="w-1 h-12 bg-black animate-pulse"></div>
        <span className="text-xs tracking-wider text-gray-500 uppercase">
          Đang tải...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* USER INFO */}
      <div className="border border-gray-200 p-6">
        <h3 className="text-xl font-light tracking-tight mb-4">
          {user.firstName} {user.lastName}
        </h3>

        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <User className="w-4 h-4 text-gray-400 mt-0.5" strokeWidth={1.5} />
            <div>
              <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                Username
              </span>
              <span className="font-light text-gray-900">{user.username}</span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-gray-400 mt-0.5" strokeWidth={1.5} />
            <div>
              <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                Email
              </span>
              <span className="font-light text-gray-900">{user.email}</span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="w-4 h-4 text-gray-400 mt-0.5" strokeWidth={1.5} />
            <div>
              <span className="text-xs font-light uppercase tracking-wider text-gray-500 block mb-1">
                DOB
              </span>
              <span className="font-light text-gray-900">{user.dob}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ADDRESSES */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <MapPin className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
          <h3 className="text-lg font-light tracking-tight">Danh sách địa chỉ</h3>
        </div>

        {addresses.length > 0 ? (
          <div className="space-y-3">
            {addresses.map((addr) => (
              <div key={addr.id} className="border border-gray-200 p-4">
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                      Họ tên
                    </span>
                    <p className="font-light text-gray-900 mt-1">
                      {addr.firstName} {addr.lastName}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                      Địa chỉ
                    </span>
                    <p className="font-light text-gray-900 mt-1">
                      {addr.street}, {addr.ward}, {addr.district}, {addr.province}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                      Điện thoại
                    </span>
                    <p className="font-light text-gray-900 mt-1">{addr.phone}</p>
                  </div>

                  <div>
                    <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                      Trạng thái
                    </span>
                    <div className="mt-1">
                      {addr.addressDefault ? (
                        <span className="inline-flex items-center px-2 py-1 border border-gray-900 text-xs font-light">
                          Mặc định
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 border border-gray-200 text-xs font-light text-gray-500">
                          Phụ
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-gray-200 p-8 text-center">
            <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-2" strokeWidth={1} />
            <p className="text-sm font-light text-gray-500">
              Người dùng này chưa có địa chỉ nào
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDetail;
