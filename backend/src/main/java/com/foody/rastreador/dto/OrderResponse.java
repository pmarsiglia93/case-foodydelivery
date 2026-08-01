package com.foody.rastreador.dto;

import com.foody.rastreador.domain.OrderStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        String customerName,
        String customerPhone,
        DeliveryAddressResponse deliveryAddress,
        OrderStatus status,
        List<OrderStatus> allowedTransitions,
        BigDecimal totalAmount,
        List<OrderItemResponse> items,
        List<OrderStatusHistoryResponse> statusHistory,
        String createdBy,
        Instant createdAt,
        Instant updatedAt
) {
}
