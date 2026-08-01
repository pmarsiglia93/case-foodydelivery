package com.foody.rastreador.mapper;

import com.foody.rastreador.domain.DeliveryAddress;
import com.foody.rastreador.domain.Order;
import com.foody.rastreador.domain.OrderItem;
import com.foody.rastreador.domain.OrderStatusHistory;
import com.foody.rastreador.dto.CreateOrderRequest;
import com.foody.rastreador.dto.DeliveryAddressRequest;
import com.foody.rastreador.dto.DeliveryAddressResponse;
import com.foody.rastreador.dto.OrderItemRequest;
import com.foody.rastreador.dto.OrderItemResponse;
import com.foody.rastreador.dto.OrderResponse;
import com.foody.rastreador.dto.OrderStatusHistoryResponse;
import com.foody.rastreador.dto.OrderSummaryResponse;
import com.foody.rastreador.domain.User;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    public Order toEntity(CreateOrderRequest request, User createdBy) {
        List<OrderItem> items = request.items().stream().map(this::toItemEntity).toList();
        return new Order(request.customerName(), request.customerPhone(),
                toAddressEntity(request.deliveryAddress()), items, createdBy);
    }

    public OrderResponse toResponse(Order order) {
        return new OrderResponse(
                order.getId(),
                order.getCustomerName(),
                order.getCustomerPhone(),
                toAddressResponse(order.getDeliveryAddress()),
                order.getStatus(),
                order.getStatus().allowedTransitions(),
                order.getTotalAmount(),
                order.getItems().stream().map(this::toItemResponse).toList(),
                order.getStatusHistory().stream().map(this::toHistoryResponse).toList(),
                order.getCreatedBy().getName(),
                order.getCreatedAt(),
                order.getUpdatedAt());
    }

    public OrderSummaryResponse toSummaryResponse(Order order) {
        return new OrderSummaryResponse(
                order.getId(),
                order.getCustomerName(),
                order.getStatus(),
                order.getStatus().allowedTransitions(),
                order.getTotalAmount(),
                order.getItems().size(),
                order.getDeliveryAddress().getCity(),
                order.getCreatedAt(),
                order.getUpdatedAt());
    }

    private OrderItem toItemEntity(OrderItemRequest request) {
        return new OrderItem(request.name(), request.quantity(), request.unitPrice());
    }

    private DeliveryAddress toAddressEntity(DeliveryAddressRequest request) {
        return new DeliveryAddress(request.street(), request.number(), request.complement(),
                request.district(), request.city(), request.state().toUpperCase(), request.zipCode());
    }

    private DeliveryAddressResponse toAddressResponse(DeliveryAddress address) {
        return new DeliveryAddressResponse(address.getStreet(), address.getNumber(),
                address.getComplement(), address.getDistrict(), address.getCity(),
                address.getState(), address.getZipCode());
    }

    private OrderItemResponse toItemResponse(OrderItem item) {
        return new OrderItemResponse(item.getId(), item.getName(), item.getQuantity(),
                item.getUnitPrice(), item.getSubtotal());
    }

    private OrderStatusHistoryResponse toHistoryResponse(OrderStatusHistory history) {
        return new OrderStatusHistoryResponse(history.getId(), history.getFromStatus(),
                history.getToStatus(), history.getChangedAt(),
                history.getChangedBy() == null ? null : history.getChangedBy().getName());
    }
}
