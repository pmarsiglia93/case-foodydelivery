package com.foody.rastreador.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.foody.rastreador.domain.Order;
import com.foody.rastreador.domain.OrderItem;
import com.foody.rastreador.domain.OrderStatus;
import com.foody.rastreador.domain.DeliveryAddress;
import com.foody.rastreador.domain.User;
import com.foody.rastreador.dto.CreateOrderRequest;
import com.foody.rastreador.dto.DeliveryAddressRequest;
import com.foody.rastreador.dto.OrderItemRequest;
import com.foody.rastreador.dto.OrderResponse;
import com.foody.rastreador.exception.InvalidStatusTransitionException;
import com.foody.rastreador.exception.ResourceNotFoundException;
import com.foody.rastreador.mapper.OrderMapper;
import com.foody.rastreador.repository.OrderRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
@DisplayName("OrderService")
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Spy
    private OrderMapper orderMapper;

    @InjectMocks
    private OrderService orderService;

    private User usuario;

    @BeforeEach
    void setUp() {
        usuario = new User("Usuario Demo", "demo@foody.com", "hash");
    }

    @Test
    @DisplayName("cria o pedido em RECEBIDO, calcula o total e abre o historico")
    void deveCriarPedidoComTotalCalculadoEStatusInicial() {
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.create(novoPedido(), usuario);

        assertThat(response.status()).isEqualTo(OrderStatus.RECEBIDO);
        // 2 x 25.50 + 1 x 9.90
        assertThat(response.totalAmount()).isEqualByComparingTo(new BigDecimal("60.90"));
        assertThat(response.items()).hasSize(2);
        assertThat(response.statusHistory()).hasSize(1);
        assertThat(response.statusHistory().get(0).fromStatus()).isNull();
        assertThat(response.statusHistory().get(0).toStatus()).isEqualTo(OrderStatus.RECEBIDO);
        assertThat(response.allowedTransitions())
                .containsExactly(OrderStatus.EM_PREPARO, OrderStatus.CANCELADO);
    }

    @Test
    @DisplayName("avanca o status e registra a mudanca no historico")
    void deveAvancarStatusERegistrarHistorico() {
        Order pedido = pedidoExistente();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(pedido));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.changeStatus(1L, OrderStatus.EM_PREPARO, usuario);

        assertThat(response.status()).isEqualTo(OrderStatus.EM_PREPARO);
        assertThat(response.statusHistory()).hasSize(2);
        assertThat(response.statusHistory().get(1).fromStatus()).isEqualTo(OrderStatus.RECEBIDO);
        assertThat(response.statusHistory().get(1).toStatus()).isEqualTo(OrderStatus.EM_PREPARO);
        assertThat(response.statusHistory().get(1).changedBy()).isEqualTo("Usuario Demo");
    }

    @Test
    @DisplayName("marca updatedAt no momento da transicao, sem depender do flush do JPA")
    void deveAtualizarUpdatedAtNaRespostaDaMudancaDeStatus() {
        Order pedido = pedidoExistente();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(pedido));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.changeStatus(1L, OrderStatus.EM_PREPARO, usuario);

        assertThat(response.updatedAt()).isAfter(response.createdAt());
        assertThat(response.updatedAt()).isEqualTo(pedido.getUpdatedAt());
    }

    @Test
    @DisplayName("recusa transicao que a maquina de estados nao permite e nao persiste nada")
    void deveRecusarTransicaoInvalida() {
        Order pedido = pedidoExistente();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(pedido));

        assertThatThrownBy(() -> orderService.changeStatus(1L, OrderStatus.ENTREGUE, usuario))
                .isInstanceOf(InvalidStatusTransitionException.class)
                .hasMessageContaining("RECEBIDO")
                .hasMessageContaining("ENTREGUE");

        assertThat(pedido.getStatus()).isEqualTo(OrderStatus.RECEBIDO);
        assertThat(pedido.getStatusHistory()).hasSize(1);
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    @DisplayName("recusa nova transicao quando o pedido ja esta em estado final")
    void deveRecusarTransicaoAPartirDeEstadoFinal() {
        Order pedido = pedidoExistente();
        pedido.changeStatus(OrderStatus.CANCELADO, usuario);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(pedido));

        assertThatThrownBy(() -> orderService.changeStatus(1L, OrderStatus.EM_PREPARO, usuario))
                .isInstanceOf(InvalidStatusTransitionException.class)
                .hasMessageContaining("status final");
    }

    @Test
    @DisplayName("lanca ResourceNotFoundException quando o pedido nao existe")
    void deveFalharQuandoPedidoNaoExiste() {
        when(orderRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.findById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Pedido");
    }

    @Test
    @DisplayName("lista sem filtro usa a consulta ordenada por data de criacao")
    void deveListarTodosOsPedidosQuandoNaoHaFiltro() {
        when(orderRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(pedidoExistente()));

        assertThat(orderService.list(null)).hasSize(1);
        verify(orderRepository, never()).findByStatusOrderByCreatedAtDesc(any());
    }

    @Test
    @DisplayName("lista com filtro delega a consulta por status")
    void deveFiltrarPedidosPorStatus() {
        when(orderRepository.findByStatusOrderByCreatedAtDesc(OrderStatus.RECEBIDO))
                .thenReturn(List.of(pedidoExistente()));

        assertThat(orderService.list(OrderStatus.RECEBIDO)).hasSize(1);
        verify(orderRepository, never()).findAllByOrderByCreatedAtDesc();
    }

    private CreateOrderRequest novoPedido() {
        return new CreateOrderRequest("Maria Souza", "(11) 98888-7777",
                new DeliveryAddressRequest("Rua das Flores", "100", "Apto 42", "Centro",
                        "Sao Paulo", "SP", "01001-000"),
                List.of(new OrderItemRequest("Pizza Margherita", 2, new BigDecimal("25.50")),
                        new OrderItemRequest("Refrigerante 600ml", 1, new BigDecimal("9.90"))));
    }

    private Order pedidoExistente() {
        return new Order("Maria Souza", "(11) 98888-7777",
                new DeliveryAddress("Rua das Flores", "100", "Apto 42", "Centro",
                        "Sao Paulo", "SP", "01001-000"),
                List.of(new OrderItem("Pizza Margherita", 1, new BigDecimal("25.50"))),
                usuario);
    }
}
