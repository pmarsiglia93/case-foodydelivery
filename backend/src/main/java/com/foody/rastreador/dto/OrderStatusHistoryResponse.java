package com.foody.rastreador.dto;

import com.foody.rastreador.domain.OrderStatus;
import java.time.Instant;

public record OrderStatusHistoryResponse(
        Long id,
        OrderStatus fromStatus,
        OrderStatus toStatus,
        Instant changedAt,
        String changedBy
) {
}
