package com.ecomm.ecomm.services.customer.cart;

import com.ecomm.ecomm.dto.AddProductInCartDto;
import com.ecomm.ecomm.dto.CartItemsDto;
import com.ecomm.ecomm.dto.OrderDto;
import com.ecomm.ecomm.dto.PlaceOrderDto;
import com.ecomm.ecomm.entity.*;
import com.ecomm.ecomm.enums.OrderStatus;
import com.ecomm.ecomm.exceptions.ValidationException;
import com.ecomm.ecomm.repository.*;
import com.ecomm.ecomm.services.payment.StripeService;
import com.stripe.exception.StripeException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CartItemsRepository cartItemsRepository;

    @Autowired
    private CouponRepository couponRepository;

    @Autowired
    private StripeService stripeService;

    public ResponseEntity<?> addProductToCart(AddProductInCartDto addProductInCartDto) {

        Order activeOrder = orderRepository.findByUserIdAndOrderStatus(
                addProductInCartDto.getUserId(),
                OrderStatus.Pending
        );

        if (activeOrder == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Active order not found");
        }

        Optional<CartItems> optionalCartItems =
                cartItemsRepository.findByProductIdAndOrderIdAndUserId(
                        addProductInCartDto.getProductId(),
                        activeOrder.getId(),
                        addProductInCartDto.getUserId()
                );

        if (optionalCartItems.isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Product already exists in cart");
        }

        Optional<Product> optionalProduct =
                productRepository.findById(addProductInCartDto.getProductId());

        Optional<User> optionalUser =
                userRepository.findById(addProductInCartDto.getUserId());

        if (optionalProduct.isPresent() && optionalUser.isPresent()) {

            CartItems cart = new CartItems();

            cart.setProduct(optionalProduct.get());
            cart.setPrice(optionalProduct.get().getPrice());
            cart.setQuantity(1L);
            cart.setUser(optionalUser.get());
            cart.setOrder(activeOrder);

            CartItems updatedCart = cartItemsRepository.save(cart);

            activeOrder.setTotalAmount(
                    activeOrder.getTotalAmount() + cart.getPrice()
            );

            activeOrder.setAmount(
                    activeOrder.getAmount() + cart.getPrice()
            );

            activeOrder.getCartItems().add(updatedCart);

            orderRepository.save(activeOrder);

            // Return DTO instead of Entity
            CartItemsDto cartItemsDto = updatedCart.getCartDto();

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(cartItemsDto);

        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("User or product not found");
        }
    }


    public OrderDto getCartByUserId(Long userId) {
        Order activeOrder = orderRepository.findByUserIdAndOrderStatus(userId, OrderStatus.Pending);
        OrderDto orderDto = activeOrder.getOrderDto();
        List<CartItemsDto> cartItemsDtoList = activeOrder.getCartItems().stream().map(CartItems::getCartDto).collect(Collectors.toList());

        orderDto.setCartItems(cartItemsDtoList);
        return orderDto;
    }

    public OrderDto applyCoupon(Long userId, String code) {
        Order activeOrder = orderRepository.findByUserIdAndOrderStatus(userId, OrderStatus.Pending);
        Coupon coupon = couponRepository.findByCode(code).orElseThrow(() -> new ValidationException("Coupon not found"));

        if (couponIsExpired(coupon)) {
            throw new ValidationException("Coupon has Expired");
        }

        double discountAmount = ((coupon.getDiscount() / 100.0) * activeOrder.getTotalAmount());
        double netAmount = activeOrder.getTotalAmount() - discountAmount;

        activeOrder.setAmount((long) netAmount);
        activeOrder.setDiscount((long) discountAmount);
        activeOrder.setCoupon(coupon);

        orderRepository.save(activeOrder);
        return activeOrder.getOrderDto();
    }

    private boolean couponIsExpired(Coupon coupon) {
        Date currentDate = new Date();
        Date expirationDate = coupon.getExpirationDate();

        return expirationDate != null && currentDate.after(expirationDate);
    }

    public OrderDto increaseProductQuantity(AddProductInCartDto addProductInCartDto) {
        Order activeOrder = orderRepository.findByUserIdAndOrderStatus(addProductInCartDto.getUserId(), OrderStatus.Pending);
        Optional<Product> optionalProduct = productRepository.findById(addProductInCartDto.getProductId());

        Optional<CartItems> optionalCartItem = cartItemsRepository.findByProductIdAndOrderIdAndUserId(
                addProductInCartDto.getProductId(), activeOrder.getId(), addProductInCartDto.getUserId()
        );

        if (optionalProduct.isPresent() && optionalCartItem.isPresent()) {
            CartItems cartItem = optionalCartItem.get();
            Product product = optionalProduct.get();

            activeOrder.setAmount(activeOrder.getAmount() + product.getPrice());
            activeOrder.setTotalAmount(activeOrder.getTotalAmount() + product.getPrice());

            cartItem.setQuantity(cartItem.getQuantity() + 1);

            if (activeOrder.getCoupon() != null) {
                double discountAmount = ((activeOrder.getCoupon().getDiscount() / 100.0) * activeOrder.getTotalAmount());
                double netAmount = activeOrder.getTotalAmount() - discountAmount;

                activeOrder.setAmount((long) netAmount);
                activeOrder.setDiscount((long) discountAmount);
            }

            cartItemsRepository.save(cartItem);
            orderRepository.save(activeOrder);
            return activeOrder.getOrderDto();
        }
        return null;
    }

    public OrderDto decreaseProductQuantity(AddProductInCartDto addProductInCartDto) {
        Order activeOrder = orderRepository.findByUserIdAndOrderStatus(addProductInCartDto.getUserId(), OrderStatus.Pending);
        Optional<Product> optionalProduct = productRepository.findById(addProductInCartDto.getProductId());

        Optional<CartItems> optionalCartItem = cartItemsRepository.findByProductIdAndOrderIdAndUserId(
                addProductInCartDto.getProductId(), activeOrder.getId(), addProductInCartDto.getUserId()
        );

        if (optionalProduct.isPresent() && optionalCartItem.isPresent()) {
            CartItems cartItem = optionalCartItem.get();
            Product product = optionalProduct.get();

            activeOrder.setAmount(activeOrder.getAmount() - product.getPrice());
            activeOrder.setTotalAmount(activeOrder.getTotalAmount() - product.getPrice());

            cartItem.setQuantity(cartItem.getQuantity() - 1);

            if (activeOrder.getCoupon() != null) {
                double discountAmount = ((activeOrder.getCoupon().getDiscount() / 100.0) * activeOrder.getTotalAmount());
                double netAmount = activeOrder.getTotalAmount() - discountAmount;

                activeOrder.setAmount((long) netAmount);
                activeOrder.setDiscount((long) discountAmount);
            }

            cartItemsRepository.save(cartItem);
            orderRepository.save(activeOrder);
            return activeOrder.getOrderDto();
        }
        return null;
    }

    @Transactional
    public OrderDto placeOrder(PlaceOrderDto placeOrderDto) {

        // === Stripe payment verification ===
        String paymentIntentId = placeOrderDto.getPaymentIntentId();
        if (paymentIntentId != null && !paymentIntentId.isEmpty()) {
            try {
                boolean paid = stripeService.verifyPaymentIntent(paymentIntentId);
                if (!paid) {
                    throw new ValidationException("Stripe payment not completed. Please try again.");
                }
            } catch (StripeException e) {
                throw new ValidationException("Stripe verification failed: " + e.getMessage());
            }
        }

        Order activeOrder = orderRepository.findByUserIdAndOrderStatus(
                placeOrderDto.getUserId(),
                OrderStatus.Pending
        );

        if (activeOrder == null) {
            throw new ValidationException("Active order not found");
        }

        Optional<User> optionalUser =
                userRepository.findById(placeOrderDto.getUserId());

        if (!optionalUser.isPresent()) {
            throw new ValidationException("User not found");
        }

        // Update current pending order
        activeOrder.setOrderDescription(placeOrderDto.getOrderDescription());
        activeOrder.setAddress(placeOrderDto.getAddress());
        activeOrder.setDate(new Date());
        activeOrder.setOrderStatus(OrderStatus.Placed);
        activeOrder.setTrackingId(UUID.randomUUID());

        // Set payment method: STRIPE or CASH_ON_DELIVERY
        if (paymentIntentId != null && !paymentIntentId.isEmpty()) {
            activeOrder.setPayment("STRIPE");
        } else {
            activeOrder.setPayment("CASH_ON_DELIVERY");
        }

        // Save placed order
        Order placedOrder = orderRepository.save(activeOrder);

        // Create a new pending order for the next purchase
        Order newOrder = new Order();
        newOrder.setAmount(0L);
        newOrder.setTotalAmount(0L);
        newOrder.setDiscount(0L);
        newOrder.setUser(optionalUser.get());
        newOrder.setOrderStatus(OrderStatus.Pending);

        orderRepository.save(newOrder);

        // Return placed order DTO
        return placedOrder.getOrderDto();
    }

    public List<OrderDto> getMyPlacedOrders(Long userId) {
        return orderRepository.findByUserIdAndOrderStatusIn(
                        userId,
                        List.of(OrderStatus.Placed, OrderStatus.Shipped, OrderStatus.Delivered)
                ).stream()
                .map(Order::getOrderDto)
                .collect(Collectors.toList());
    }

    public OrderDto searchOrderByTrackingId(UUID trackingId){
        Optional<Order> optionalOrder = orderRepository.findByTrackingId(trackingId);
        if(optionalOrder.isPresent()){
            return optionalOrder.get().getOrderDto();
        }
        return null;
    }

    @Transactional
    public OrderDto removeProductFromCart(Long userId, Long productId) {
        Order activeOrder = orderRepository.findByUserIdAndOrderStatus(userId, OrderStatus.Pending);
        if (activeOrder == null) {
            throw new ValidationException("Active order not found");
        }

        Optional<CartItems> optionalCartItem = cartItemsRepository.findByProductIdAndOrderIdAndUserId(
                productId,
                activeOrder.getId(),
                userId
        );

        if (optionalCartItem.isEmpty()) {
            throw new ValidationException("Product not found in cart");
        }

        CartItems cartItem = optionalCartItem.get();

        activeOrder.getCartItems().removeIf(item -> item.getId().equals(cartItem.getId()));
        cartItemsRepository.delete(cartItem);

        long itemTotal = cartItem.getPrice() * cartItem.getQuantity();
        long updatedTotal = Math.max(0L, activeOrder.getTotalAmount() - itemTotal);
        activeOrder.setTotalAmount(updatedTotal);

        if (activeOrder.getCoupon() != null && updatedTotal > 0) {
            double discountAmount = (activeOrder.getCoupon().getDiscount() / 100.0) * updatedTotal;
            activeOrder.setDiscount((long) discountAmount);
            activeOrder.setAmount((long) (updatedTotal - discountAmount));
        } else {
            activeOrder.setCoupon(null);
            activeOrder.setDiscount(0L);
            activeOrder.setAmount(updatedTotal);
        }

        orderRepository.save(activeOrder);
        OrderDto orderDto = activeOrder.getOrderDto();
        List<CartItemsDto> cartItemsDtoList = activeOrder.getCartItems()
                .stream()
                .map(CartItems::getCartDto)
                .collect(Collectors.toList());
        orderDto.setCartItems(cartItemsDtoList);
        return orderDto;
    }

}
