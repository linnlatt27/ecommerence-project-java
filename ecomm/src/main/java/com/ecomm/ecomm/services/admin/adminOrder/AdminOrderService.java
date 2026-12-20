package com.ecomm.ecomm.services.admin.adminOrder;

import com.ecomm.ecomm.dto.AnalyticsResponse;
import com.ecomm.ecomm.dto.OrderDto;

import java.util.List;

public interface AdminOrderService {

    List<OrderDto> getAllPlaceOrders();

    OrderDto changeOrderStatus(Long orderId, String status);

    AnalyticsResponse calculateAnalytics();
}
