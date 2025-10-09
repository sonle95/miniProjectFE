package likeUniquloWeb.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class VNPayRequest {
    Long orderId;           // ID đơn hàng cần thanh toán
    String bankCode;        // Mã ngân hàng (optional, VD: "NCB", "BIDV", "VIETCOMBANK"...)
    String language;        // "vn" hoặc "en"
}
