import { useState } from "react";
import { createVNPayPayment } from "./PaymentService";
import { CreditCard } from "lucide-react";

/**
 * Example: Button thanh toán VNPay trong trang Order Detail hoặc Checkout
 */
function PaymentButton({ orderId }) {
  const [loading, setLoading] = useState(false);
  const [showBankSelection, setShowBankSelection] = useState(false);

  const handlePayment = async (bankCode = null) => {
    setLoading(true);
    try {
      // Tạo payment URL và redirect
      await createVNPayPayment(orderId, bankCode);
    } catch (error) {
      console.error("Payment error:", error);
      alert("Có lỗi khi tạo thanh toán. Vui lòng thử lại!");
      setLoading(false);
    }
  };

  // Danh sách ngân hàng phổ biến
  const banks = [
    { code: "VNPAYQR", name: "Thanh toán qua QR Code" },
    { code: "VNBANK", name: "Thẻ ATM/Tài khoản ngân hàng" },
    { code: "INTCARD", name: "Thẻ quốc tế (Visa, Master, JCB)" },
    { code: "NCB", name: "Ngân hàng NCB" },
    { code: "BIDV", name: "Ngân hàng BIDV" },
    { code: "VIETCOMBANK", name: "Ngân hàng Vietcombank" },
    { code: "VIETINBANK", name: "Ngân hàng VietinBank" },
    { code: "TECHCOMBANK", name: "Ngân hàng Techcombank" },
    { code: "MB", name: "Ngân hàng MB" },
    { code: "ACB", name: "Ngân hàng ACB" },
  ];

  if (!showBankSelection) {
    return (
      <button
        onClick={() => setShowBankSelection(true)}
        disabled={loading}
        className="w-full h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
      >
        <CreditCard className="w-4 h-4" />
        {loading ? "Đang xử lý..." : "Thanh toán VNPay"}
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-light tracking-tight">Chọn phương thức thanh toán</h3>
      <div className="w-16 h-px bg-black mb-4"></div>

      <div className="space-y-2">
        {banks.map((bank) => (
          <button
            key={bank.code}
            onClick={() => handlePayment(bank.code)}
            disabled={loading}
            className="w-full h-12 px-4 border border-gray-300 text-sm font-light hover:border-black transition-colors text-left flex items-center justify-between"
          >
            <span>{bank.name}</span>
            <span className="text-xs text-gray-500">{bank.code}</span>
          </button>
        ))}

        {/* Thanh toán không chọn ngân hàng (VNPay tự chọn) */}
        <button
          onClick={() => handlePayment(null)}
          disabled={loading}
          className="w-full h-12 px-4 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
        >
          {loading ? "Đang xử lý..." : "Tiếp tục không chọn ngân hàng"}
        </button>

        {/* Quay lại */}
        <button
          onClick={() => setShowBankSelection(false)}
          disabled={loading}
          className="w-full h-12 px-4 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
        >
          Quay lại
        </button>
      </div>
    </div>
  );
}

export default PaymentButton;
