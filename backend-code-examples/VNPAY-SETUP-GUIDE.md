# 🔐 VNPay Payment Integration Guide

## 📋 Tổng quan

Integration VNPay vào hệ thống e-commerce với Spring Boot backend và React frontend.

---

## 🚀 Setup Backend

### 1. Thêm dependencies vào `pom.xml`

```xml
<dependency>
    <groupId>javax.servlet</groupId>
    <artifactId>javax.servlet-api</artifactId>
    <version>4.0.1</version>
    <scope>provided</scope>
</dependency>
```

### 2. Copy các files vào project

```
src/main/java/likeUniquloWeb/
├── config/
│   └── VNPayConfig.java
├── controller/
│   └── VNPayController.java
├── service/
│   └── VNPayService.java
├── util/
│   └── VNPayUtil.java
├── dto/
│   └── request/
│       └── VNPayRequest.java
└── repository/
    └── OrderRepository.java (thêm method findByOrderNumber)
```

### 3. Config trong `application.properties`

Thêm các properties:

```properties
# VNPay Configuration
vnpay.tmn-code=YOUR_TMN_CODE
vnpay.hash-secret=YOUR_HASH_SECRET
vnpay.url=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
vnpay.return-url=http://localhost:3000/payment/callback
vnpay.version=2.1.0
vnpay.command=pay
vnpay.order-type=other
```

### 4. Đăng ký tài khoản VNPay

1. Truy cập: https://sandbox.vnpayment.vn/
2. Đăng ký tài khoản Sandbox
3. Lấy thông tin:
   - **TMN Code**: Mã merchant (VD: DEMO01)
   - **Hash Secret**: Secret key để mã hóa
4. Config Return URL trên VNPay portal

---

## 🎨 Setup Frontend

### 1. Copy các files vào project React

```
src/
├── services/
│   └── PaymentService.js
├── pages/
│   └── PaymentCallback.jsx
└── components/
    └── PaymentButton.jsx
```

### 2. Thêm route trong App.js

```javascript
import PaymentCallback from "./pages/PaymentCallback";

// Trong Routes:
<Route path="/payment/callback" element={<PaymentCallback />} />
```

### 3. Sử dụng trong trang Order Detail

```javascript
import PaymentButton from "../components/PaymentButton";

// Trong component:
<PaymentButton orderId={order.id} />
```

---

## 🔄 Flow thanh toán

```
1. User → Click "Thanh toán VNPay"
   ↓
2. Frontend → POST /api/payment/create {orderId, bankCode}
   ↓
3. Backend → Tạo payment URL với signature
   ↓
4. Frontend → Redirect user đến VNPay
   ↓
5. User → Nhập thông tin thẻ/tài khoản trên VNPay
   ↓
6. VNPay → Redirect về /payment/callback?vnp_ResponseCode=00&...
   ↓
7. Frontend → Parse params và hiển thị kết quả
   ↓
8. Backend → Đã cập nhật Order.paymentStatus = PAID
```

---

## 📝 API Endpoints

### 1. Tạo Payment URL

**POST** `/api/payment/create`

Request body:
```json
{
  "orderId": 123,
  "bankCode": "NCB",  // Optional
  "language": "vn"
}
```

Response:
```json
{
  "code": 200,
  "message": "Create payment URL successfully",
  "result": "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=..."
}
```

### 2. Payment Callback (VNPay gọi)

**GET** `/api/payment/callback?vnp_ResponseCode=00&vnp_TxnRef=...`

Response:
```json
{
  "code": 200,
  "message": "Payment callback processed",
  "result": {
    "status": "success",
    "message": "Payment successful",
    "orderId": "123",
    "orderNumber": "ORD-123456789",
    "transactionNo": "14012345",
    "amount": "5000000",
    "payDate": "20241209153045"
  }
}
```

### 3. Query Payment Status

**GET** `/api/payment/query/{orderId}`

Response:
```json
{
  "code": 200,
  "message": "Query payment status successfully",
  "result": {
    "orderId": "123",
    "orderNumber": "ORD-123456789",
    "paymentStatus": "PAID",
    "paymentMethod": "VNPAY",
    "totalAmount": "5000000"
  }
}
```

---

## 🏦 Mã ngân hàng (Bank Codes)

| Code | Tên ngân hàng |
|------|---------------|
| `VNPAYQR` | QR Code VNPay |
| `VNBANK` | Thẻ ATM/Tài khoản nội địa |
| `INTCARD` | Thẻ quốc tế (Visa, Master, JCB) |
| `NCB` | NCB |
| `BIDV` | BIDV |
| `VIETCOMBANK` | Vietcombank |
| `VIETINBANK` | VietinBank |
| `TECHCOMBANK` | Techcombank |
| `MB` | MB Bank |
| `ACB` | ACB |

---

## 🧪 Test với Sandbox

VNPay cung cấp thông tin test:

### Thẻ ATM nội địa
- **Số thẻ**: 9704198526191432198
- **Tên chủ thẻ**: NGUYEN VAN A
- **Ngày phát hành**: 07/15
- **Mật khẩu OTP**: 123456

### Response Codes

| Code | Ý nghĩa |
|------|---------|
| `00` | Giao dịch thành công |
| `07` | Trừ tiền thành công, ghi nhận giao dịch sau |
| `09` | Thẻ chưa đăng ký Internet Banking |
| `10` | Xác thực thông tin không đúng quá 3 lần |
| `11` | Hết hạn chờ thanh toán |
| `12` | Thẻ bị khóa |
| `24` | Hủy giao dịch |
| `51` | Tài khoản không đủ số dư |
| `65` | Vượt hạn mức giao dịch |

---

## 🔐 Security Notes

1. **NEVER** commit `vnpay.hash-secret` vào Git
2. Sử dụng environment variables cho production:
   ```bash
   VNPAY_TMN_CODE=xxx
   VNPAY_HASH_SECRET=xxx
   ```
3. Verify signature trong callback
4. Check amount trước khi cập nhật order
5. Sử dụng HTTPS cho production
6. Config Return URL chính xác trên VNPay portal

---

## 📚 Tài liệu tham khảo

- VNPay Sandbox: https://sandbox.vnpayment.vn/
- VNPay Documentation: https://sandbox.vnpayment.vn/apis/docs/
- Support: support@vnpay.vn

---

## ✅ Checklist triển khai

- [ ] Copy tất cả backend files
- [ ] Thêm dependencies vào pom.xml
- [ ] Config application.properties
- [ ] Thêm method `findByOrderNumber` vào OrderRepository
- [ ] Copy frontend files
- [ ] Thêm route `/payment/callback`
- [ ] Đăng ký VNPay Sandbox account
- [ ] Config Return URL trên VNPay portal
- [ ] Test thanh toán với thẻ test
- [ ] Verify callback xử lý đúng
- [ ] Check Order.paymentStatus được update

---

## 🐛 Troubleshooting

### Error: Invalid signature
- Check `vnpay.hash-secret` đúng chưa
- Verify params sort theo alphabet
- Check encoding UTF-8

### Error: Cannot find order
- Verify `OrderRepository.findByOrderNumber()` đã implement
- Check `txnRef` format: `{orderNumber}_{timestamp}`

### Callback không được gọi
- Check Return URL config trên VNPay portal
- Verify frontend route `/payment/callback` exists
- Check network/firewall

---

**🎉 Happy Coding!**
