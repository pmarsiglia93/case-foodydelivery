package com.foody.rastreador.exception;

public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String resource, Object id) {
        super("%s de id %s nao encontrado".formatted(resource, id));
    }
}
