package com.foody.rastreador.service;

import com.foody.rastreador.domain.Order;
import com.foody.rastreador.domain.OrderStatus;
import com.foody.rastreador.domain.User;
import com.foody.rastreador.dto.CreateOrderRequest;
import com.foody.rastreador.dto.OrderResponse;
import com.foody.rastreador.dto.OrderSummaryResponse;
import com.foody.rastreador.exception.ResourceNotFoundException;
import com.foody.rastreador.mapper.OrderMapper;
import com.foody.rastreador.repository.OrderRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;

    public OrderService(OrderRepository orderRepository, OrderMapper orderMapper) {
        this.orderRepository = orderRepository;
        this.orderMapper = orderMapper;
    }

    @Transactional
    public OrderResponse create(CreateOrderRequest request, User createdBy) {
        Order order = orderMapper.toEntity(request, createdBy);
        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderSummaryResponse> list(OrderStatus status) {
        List<Order> orders = status == null
                ? orderRepository.findAllByOrderByCreatedAtDesc()
                : orderRepository.findByStatusOrderByCreatedAtDesc(status);
        return orders.stream().map(orderMapper::toSummaryResponse).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse findById(Long id) {
        return orderMapper.toResponse(findOrderOrFail(id));
    }

    @Transactional
    public OrderResponse changeStatus(Long id, OrderStatus newStatus, User changedBy) {
        Order order = findOrderOrFail(id);
        order.changeStatus(newStatus, changedBy);
        return orderMapper.toResponse(orderRepository.save(order));
    }

    private Order findOrderOrFail(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido", id));
    }
}
