package com.ecomm.ecomm.dto;

import lombok.Data;

@Data
public class PaymentIntentResponse {

    private String clientSecret;

    private String publicKey;
}

