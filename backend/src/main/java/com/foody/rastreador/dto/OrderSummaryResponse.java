package com.foody.rastreador.dto;

import com.foody.rastreador.domain.OrderStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Versao enxuta usada na listagem, sem itens nem historico completo.
 */
public record OrderSummaryResponse(
        Long id,
        String customerName,
        OrderStatus status,
        List<OrderStatus> allowedTransitions,
        BigDecimal totalAmount,
        int itemCount,
        String city,
        Instant createdAt,
        Instant updatedAt
) {
}
