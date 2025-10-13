import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { parseCallbackParams } from "./PaymentService";
import { CheckCircle, XCircle } from "lucide-react";

/**
 * Component xử lý callback từ VNPay
 * Route: /payment/callback
 */
function PaymentCallback() {
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Parse params từ URL
        const params = parseCallbackParams();

        // Kiểm tra response code
        const responseCode = params.vnp_ResponseCode;
        const txnRef = params.vnp_TxnRef;
        const amount = params.vnp_Amount;
        const transactionNo = params.vnp_TransactionNo;

        if (responseCode === "00") {
          // Thanh toán thành công
          // Extract orderId from txnRef (format: orderId_timestamp)
          const orderId = txnRef ? txnRef.split("_")[0] : null;

          setResult({
            status: "success",
            message: "Thanh toán thành công!",
            transactionNo,
            amount: parseInt(amount) / 100, // Convert back to VND
            txnRef,
            orderId, // Thêm orderId để redirect
          });
        } else {
          // Thanh toán thất bại
          setResult({
            status: "failed",
            message: getErrorMessage(responseCode),
            responseCode,
            txnRef,
          });
        }
      } catch (error) {
        console.error("Error processing callback:", error);
        setResult({
          status: "error",
          message: "Có lỗi xảy ra khi xử lý kết quả thanh toán",
        });
      } finally {
        setLoading(false);
      }
    };

    handleCallback();
  }, []);

  const getErrorMessage = (code) => {
    const errorMessages = {
      "07": "Giao dịch bị nghi ngờ gian lận",
      "09": "Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking",
      "10": "Xác thực thông tin thẻ/tài khoản không đúng quá 3 lần",
      "11": "Đã hết hạn chờ thanh toán",
      "12": "Thẻ/Tài khoản bị khóa",
      "13": "Sai mật khẩu xác thực giao dịch",
      "24": "Khách hàng hủy giao dịch",
      "51": "Tài khoản không đủ số dư",
      "65": "Tài khoản đã vượt quá hạn mức giao dịch trong ngày",
      "75": "Ngân hàng thanh toán đang bảo trì",
      "79": "Nhập sai mật khẩu thanh toán quá số lần quy định",
    };

    return errorMessages[code] || "Giao dịch thất bại";
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-1 h-12 bg-black animate-pulse"></div>
          <span className="text-xs tracking-wider text-gray-500 uppercase">
            Đang xử lý...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-gray-200 p-8">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          {result.status === "success" ? (
            <div className="w-20 h-20 border-2 border-black flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-black" strokeWidth={1} />
            </div>
          ) : (
            <div className="w-20 h-20 border-2 border-gray-300 flex items-center justify-center">
              <XCircle className="w-12 h-12 text-gray-600" strokeWidth={1} />
            </div>
          )}
        </div>

        {/* Title */}
        <h1 className="text-2xl font-light tracking-tight text-center mb-2">
          {result.status === "success" ? "Thanh toán thành công" : "Thanh toán thất bại"}
        </h1>
        <div className="w-16 h-px bg-black mx-auto mb-6"></div>

        {/* Message */}
        <p className="text-sm font-light text-gray-600 text-center mb-6">
          {result.message}
        </p>

        {/* Details */}
        <div className="border border-gray-200 p-4 mb-6 space-y-2 text-sm">
          {result.transactionNo && (
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                Mã giao dịch
              </span>
              <span className="font-light text-gray-900">{result.transactionNo}</span>
            </div>
          )}

          {result.amount && (
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                Số tiền
              </span>
              <span className="font-light text-gray-900">
                {result.amount.toLocaleString("vi-VN")}₫
              </span>
            </div>
          )}

          {result.txnRef && (
            <div className="flex justify-between py-2">
              <span className="text-xs font-light uppercase tracking-wider text-gray-500">
                Mã đơn hàng
              </span>
              <span className="font-light text-gray-900">{result.txnRef.split("_")[0]}</span>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => {
              if (result.status === "success" && result.orderId) {
                navigate(`/my-order/${result.orderId}`);
              } else {
                navigate("/order-history");
              }
            }}
            className="flex-1 h-12 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors"
          >
            Xem đơn hàng
          </button>
          <button
            onClick={() => navigate("/")}
            className="flex-1 h-12 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentCallback;
