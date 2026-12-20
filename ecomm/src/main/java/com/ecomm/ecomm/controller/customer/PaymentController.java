package com.ecomm.ecomm.controller.customer;

import com.ecomm.ecomm.dto.PaymentIntentRequest;
import com.ecomm.ecomm.dto.PaymentIntentResponse;
import com.ecomm.ecomm.services.payment.StripeService;
import com.stripe.exception.StripeException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customer/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final StripeService stripeService;

    /**
     * Frontend calls this first to get a clientSecret from Stripe.
     * POST /api/customer/payment/create-intent
     * Body: { userId, amount } — amount in cents
     */
    @PostMapping("/create-intent")
    public ResponseEntity<?> createPaymentIntent(@RequestBody PaymentIntentRequest request) {
        try {
            PaymentIntentResponse response = stripeService.createPaymentIntent(request.getAmount());
            return ResponseEntity.ok(response);
        } catch (StripeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Stripe error: " + e.getMessage());
        }
    }
}

