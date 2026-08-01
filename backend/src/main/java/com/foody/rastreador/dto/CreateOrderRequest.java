package com.foody.rastreador.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.util.List;

public record CreateOrderRequest(

        @NotBlank(message = "O nome do cliente e obrigatorio")
        String customerName,

        @NotBlank(message = "O telefone do cliente e obrigatorio")
        @Pattern(regexp = "\\(?\\d{2}\\)?\\s?\\d{4,5}-?\\d{4}", message = "Telefone invalido")
        String customerPhone,

        @NotNull(message = "O endereco de entrega e obrigatorio")
        @Valid
        DeliveryAddressRequest deliveryAddress,

        @NotEmpty(message = "O pedido deve ter ao menos um item")
        @Valid
        List<OrderItemRequest> items
) {
}
