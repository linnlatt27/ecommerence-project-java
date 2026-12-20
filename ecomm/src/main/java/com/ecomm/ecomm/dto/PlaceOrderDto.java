package com.ecomm.ecomm.dto;

import lombok.Data;

@Data
public class PlaceOrderDto {

    private Long userId;

    private String address;

    private String orderDescription;

    // Stripe PaymentIntent ID — null means Cash on Delivery
    private String paymentIntentId;
}
