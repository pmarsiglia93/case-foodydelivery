package com.foody.rastreador.dto;

public record DeliveryAddressResponse(
        String street,
        String number,
        String complement,
        String district,
        String city,
        String state,
        String zipCode
) {
}
