package likeUniquloWeb.controller;

import likeUniquloWeb.dto.request.VNPayRequest;
import likeUniquloWeb.dto.response.ApiResponse;
import likeUniquloWeb.service.VNPayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@Slf4j
public class VNPayController {

    private final VNPayService vnPayService;

    /**
     * Tạo URL thanh toán VNPay
     * POST /api/payment/create
     */
    @PostMapping("/create")
    public ResponseEntity<ApiResponse<String>> createPayment(
            @RequestBody VNPayRequest request,
            HttpServletRequest httpRequest) {

        log.info("Creating VNPay payment for order: {}", request.getOrderId());

        String paymentUrl = vnPayService.createPaymentUrl(request, httpRequest);

        return ResponseEntity.ok(ApiResponse.<String>builder()
                .code(200)
                .message("Create payment URL successfully")
                .result(paymentUrl)
                .build());
    }

    /**
     * Callback từ VNPay sau khi thanh toán
     * GET /api/payment/callback
     */
    @GetMapping("/callback")
    public ResponseEntity<ApiResponse<Map<String, String>>> paymentCallback(
            @RequestParam Map<String, String> params) {

        log.info("VNPay callback received with params: {}", params);

        Map<String, String> result = vnPayService.handleCallback(params);

        // Redirect về frontend với kết quả
        // Frontend sẽ xử lý hiển thị success/failed
        return ResponseEntity.ok(ApiResponse.<Map<String, String>>builder()
                .code(200)
                .message("Payment callback processed")
                .result(result)
                .build());
    }

    /**
     * Query payment status từ VNPay
     * GET /api/payment/query/{orderId}
     */
    @GetMapping("/query/{orderId}")
    public ResponseEntity<ApiResponse<Map<String, String>>> queryPayment(
            @PathVariable Long orderId) {

        log.info("Querying payment status for order: {}", orderId);

        Map<String, String> result = vnPayService.queryPaymentStatus(orderId);

        return ResponseEntity.ok(ApiResponse.<Map<String, String>>builder()
                .code(200)
                .message("Query payment status successfully")
                .result(result)
                .build());
    }
}
