package com.foody.rastreador.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.EnumSet;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;

@DisplayName("Maquina de estados do pedido")
class OrderStatusTest {

    @Nested
    @DisplayName("Transicoes validas")
    class TransicoesValidas {

        @ParameterizedTest(name = "{0} pode ir para {1}")
        @CsvSource({
                "RECEBIDO, EM_PREPARO",
                "RECEBIDO, CANCELADO",
                "EM_PREPARO, SAIU_PARA_ENTREGA",
                "EM_PREPARO, CANCELADO",
                "SAIU_PARA_ENTREGA, ENTREGUE",
                "SAIU_PARA_ENTREGA, CANCELADO"
        })
        void devePermitirTransicao(OrderStatus from, OrderStatus to) {
            assertThat(from.canTransitionTo(to)).isTrue();
        }
    }

    @Nested
    @DisplayName("Transicoes invalidas")
    class TransicoesInvalidas {

        @ParameterizedTest(name = "{0} nao pode ir para {1}")
        @CsvSource({
                "RECEBIDO, SAIU_PARA_ENTREGA",
                "RECEBIDO, ENTREGUE",
                "RECEBIDO, RECEBIDO",
                "EM_PREPARO, RECEBIDO",
                "EM_PREPARO, ENTREGUE",
                "EM_PREPARO, EM_PREPARO",
                "SAIU_PARA_ENTREGA, RECEBIDO",
                "SAIU_PARA_ENTREGA, EM_PREPARO",
                "SAIU_PARA_ENTREGA, SAIU_PARA_ENTREGA"
        })
        void deveBloquearTransicao(OrderStatus from, OrderStatus to) {
            assertThat(from.canTransitionTo(to)).isFalse();
        }

        @ParameterizedTest(name = "{0} e final e nao aceita nenhuma transicao")
        @EnumSource(value = OrderStatus.class, names = {"ENTREGUE", "CANCELADO"})
        void estadosFinaisNaoAceitamTransicao(OrderStatus finalStatus) {
            assertThat(finalStatus.isFinal()).isTrue();
            assertThat(finalStatus.allowedTransitions()).isEmpty();
            for (OrderStatus target : OrderStatus.values()) {
                assertThat(finalStatus.canTransitionTo(target)).isFalse();
            }
        }

        @Test
        void deveBloquearTransicaoNula() {
            assertThat(OrderStatus.RECEBIDO.canTransitionTo(null)).isFalse();
        }
    }

    @Test
    @DisplayName("Cancelamento e possivel em todos os estados nao finais")
    void deveSemprePermitirCancelamentoAntesDaEntrega() {
        Set<OrderStatus> naoFinais = EnumSet.of(OrderStatus.RECEBIDO, OrderStatus.EM_PREPARO,
                OrderStatus.SAIU_PARA_ENTREGA);
        assertThat(naoFinais).allMatch(status -> status.canTransitionTo(OrderStatus.CANCELADO));
    }

    @Test
    void deveExporTransicoesPermitidasDeCadaEstado() {
        assertThat(OrderStatus.RECEBIDO.allowedTransitions())
                .containsExactly(OrderStatus.EM_PREPARO, OrderStatus.CANCELADO);
        assertThat(OrderStatus.EM_PREPARO.allowedTransitions())
                .containsExactly(OrderStatus.SAIU_PARA_ENTREGA, OrderStatus.CANCELADO);
        assertThat(OrderStatus.SAIU_PARA_ENTREGA.allowedTransitions())
                .containsExactly(OrderStatus.ENTREGUE, OrderStatus.CANCELADO);
    }
}
