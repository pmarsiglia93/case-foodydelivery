package com.foody.rastreador.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long id,
        String name,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal subtotal
) {
}
