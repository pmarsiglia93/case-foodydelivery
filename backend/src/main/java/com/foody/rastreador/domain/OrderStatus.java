package com.foody.rastreador.domain;

import java.util.List;

/**
 * Status do pedido e as transicoes permitidas entre eles.
 * A regra fica no proprio enum para que exista uma unica fonte de verdade,
 * consultada pelo service, pelos testes e exposta ao frontend.
 */
public enum OrderStatus {

    RECEBIDO,
    EM_PREPARO,
    SAIU_PARA_ENTREGA,
    ENTREGUE,
    CANCELADO;

    /**
     * Estados alcancaveis a partir deste. ENTREGUE e CANCELADO sao finais.
     */
    public List<OrderStatus> allowedTransitions() {
        return switch (this) {
            case RECEBIDO -> List.of(EM_PREPARO, CANCELADO);
            case EM_PREPARO -> List.of(SAIU_PARA_ENTREGA, CANCELADO);
            case SAIU_PARA_ENTREGA -> List.of(ENTREGUE, CANCELADO);
            case ENTREGUE, CANCELADO -> List.of();
        };
    }

    public boolean canTransitionTo(OrderStatus next) {
        return next != null && allowedTransitions().contains(next);
    }

    public boolean isFinal() {
        return allowedTransitions().isEmpty();
    }
}
