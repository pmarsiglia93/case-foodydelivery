package com.foody.rastreador.controller;

import com.foody.rastreador.domain.OrderStatus;
import com.foody.rastreador.dto.CreateOrderRequest;
import com.foody.rastreador.dto.OrderResponse;
import com.foody.rastreador.dto.OrderSummaryResponse;
import com.foody.rastreador.dto.UpdateOrderStatusRequest;
import com.foody.rastreador.security.UserPrincipal;
import com.foody.rastreador.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@Tag(name = "Pedidos", description = "Criacao, consulta e rastreamento de pedidos")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cria um pedido, que nasce com status RECEBIDO")
    public OrderResponse create(@Valid @RequestBody CreateOrderRequest request,
                                @AuthenticationPrincipal UserPrincipal principal) {
        return orderService.create(request, principal.getUser());
    }

    @GetMapping
    @Operation(summary = "Lista os pedidos, com filtro opcional por status")
    public List<OrderSummaryResponse> list(@RequestParam(required = false) OrderStatus status) {
        return orderService.list(status);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca um pedido por id, com itens e historico de status")
    public OrderResponse findById(@PathVariable Long id) {
        return orderService.findById(id);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Atualiza o status do pedido respeitando a maquina de estados")
    public OrderResponse updateStatus(@PathVariable Long id,
                                      @Valid @RequestBody UpdateOrderStatusRequest request,
                                      @AuthenticationPrincipal UserPrincipal principal) {
        return orderService.changeStatus(id, request.status(), principal.getUser());
    }
}
