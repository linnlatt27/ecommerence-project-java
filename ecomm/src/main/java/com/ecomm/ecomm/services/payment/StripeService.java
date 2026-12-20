package com.ecomm.ecomm.services.payment;

import com.ecomm.ecomm.dto.PaymentIntentResponse;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class StripeService {

    @Value("${stripe.secret.key}")
    private String secretKey;

    @Value("${stripe.public.key}")
    private String publicKey;

    /**
     * Create a Stripe PaymentIntent and return clientSecret + publicKey to frontend.
     * Amount must be in cents (e.g., 1000 = $10.00)
     */
    public PaymentIntentResponse createPaymentIntent(Long amount) throws StripeException {
        Stripe.apiKey = secretKey;

        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setAmount(amount)
                .setCurrency("usd")
                .setAutomaticPaymentMethods(
                        PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                                .setEnabled(true)
                                .build()
                )
                .build();

        PaymentIntent intent = PaymentIntent.create(params);

        PaymentIntentResponse response = new PaymentIntentResponse();
        response.setClientSecret(intent.getClientSecret());
        response.setPublicKey(publicKey);
        return response;
    }

    /**
     * Verify that a PaymentIntent has status "succeeded" before placing order.
     */
    public boolean verifyPaymentIntent(String paymentIntentId) throws StripeException {
        Stripe.apiKey = secretKey;
        PaymentIntent intent = PaymentIntent.retrieve(paymentIntentId);
        return "succeeded".equals(intent.getStatus());
    }
}

