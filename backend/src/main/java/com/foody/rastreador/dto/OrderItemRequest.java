package com.foody.rastreador.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record OrderItemRequest(

        @NotBlank(message = "O nome do item e obrigatorio")
        String name,

        @Min(value = 1, message = "A quantidade deve ser no minimo 1")
        int quantity,

        @NotNull(message = "O preco unitario e obrigatorio")
        @DecimalMin(value = "0.01", message = "O preco unitario deve ser maior que zero")
        @Digits(integer = 8, fraction = 2, message = "Preco unitario invalido")
        BigDecimal unitPrice
) {
}
