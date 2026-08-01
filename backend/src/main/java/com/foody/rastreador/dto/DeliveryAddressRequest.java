package com.foody.rastreador.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DeliveryAddressRequest(

        @NotBlank(message = "A rua e obrigatoria")
        String street,

        @NotBlank(message = "O numero e obrigatorio")
        String number,

        String complement,

        @NotBlank(message = "O bairro e obrigatorio")
        String district,

        @NotBlank(message = "A cidade e obrigatoria")
        String city,

        @NotBlank(message = "O estado e obrigatorio")
        @Size(min = 2, max = 2, message = "O estado deve ter 2 letras")
        String state,

        @NotBlank(message = "O CEP e obrigatorio")
        @Pattern(regexp = "\\d{5}-?\\d{3}", message = "CEP invalido")
        String zipCode
) {
}
