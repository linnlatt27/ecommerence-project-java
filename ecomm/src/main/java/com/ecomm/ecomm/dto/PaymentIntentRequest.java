package com.ecomm.ecomm.dto;

import lombok.Data;

@Data
public class PaymentIntentRequest {

    private Long userId;

    private Long amount; // in cents (e.g., 1000 = $10.00)
}

