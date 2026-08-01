package com.foody.rastreador.dto;

import com.foody.rastreador.domain.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateOrderStatusRequest(

        @NotNull(message = "O novo status e obrigatorio")
        OrderStatus status
) {
}
