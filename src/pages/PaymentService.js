// Frontend service để gọi VNPay API
import axios from "axios";

import { API_BASE_URL } from '../config/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem("accessToken");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

/**
 * Tạo payment URL và redirect đến VNPay
 * @param {number} orderId - ID của đơn hàng
 * @param {string} bankCode - Mã ngân hàng (optional)
 */
export const createVNPayPayment = async (orderId, bankCode = null) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/payment/create`,
      {
        orderId,
        bankCode,
        language: "vn",
      },
      getAuthHeaders()
    );

    // Backend trả về String URL trực tiếp
    const paymentUrl = response.data;

    // Log để debug
    console.log("VNPay payment URL:", paymentUrl);

    // Redirect đến VNPay
    window.location.href = paymentUrl;

    return paymentUrl;
  } catch (error) {
    console.error("Error creating VNPay payment:", error);
    throw error;
  }
};

/**
 * Query payment status
 * @param {number} orderId
 */
export const queryPaymentStatus = async (orderId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/payment/query/${orderId}`,
      getAuthHeaders()
    );
    // Backend trả về Map trực tiếp
    return response.data;
  } catch (error) {
    console.error("Error querying payment status:", error);
    throw error;
  }
};

/**
 * Parse callback params từ URL
 */
export const parseCallbackParams = () => {
  const params = new URLSearchParams(window.location.search);
  const result = {};

  for (const [key, value] of params.entries()) {
    result[key] = value;
  }

  return result;
};
