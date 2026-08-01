package com.foody.rastreador.exception;

import com.foody.rastreador.domain.OrderStatus;

public class InvalidStatusTransitionException extends RuntimeException {

    public InvalidStatusTransitionException(OrderStatus from, OrderStatus to) {
        super(buildMessage(from, to));
    }

    private static String buildMessage(OrderStatus from, OrderStatus to) {
        if (from.isFinal()) {
            return "O pedido esta em %s, que e um status final, e nao pode mais mudar de status"
                    .formatted(from);
        }
        return "Nao e possivel mudar o status de %s para %s. Transicoes permitidas: %s"
                .formatted(from, to, from.allowedTransitions());
    }
}
