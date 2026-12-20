package com.ecomm.ecomm.entity;

import com.ecomm.ecomm.dto.OrderDto;
import com.ecomm.ecomm.enums.OrderStatus;
import jakarta.persistence.*;
import lombok.Data;

import java.util.Date;
import java.util.List;
import java.util.UUID;

@Data
@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)

    private Long id;

    private String orderDescription;

    private Date date;

    private Long amount;

    private String address;

    private String payment;

    private OrderStatus orderStatus;

    private Long totalAmount;

    private Long discount;

    private UUID trackingId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coupon_id")
    private Coupon coupon;

    @OneToMany(fetch = FetchType.LAZY, mappedBy = "order")
    private List<CartItems> cartItems;

    public OrderDto getOrderDto(){
        OrderDto orderDto = new OrderDto();

        orderDto.setId(id);
        orderDto.setOrderDescription(orderDescription);
        orderDto.setAddress(address);
        orderDto.setTrackingId(trackingId);
        orderDto.setAmount(amount);
        orderDto.setTotalAmount(totalAmount);
        orderDto.setDiscount(discount);
        orderDto.setDate(date);
        orderDto.setOrderStatus(orderStatus);
        // payment null ဆိုရင် old data — Cash on Delivery အဖြစ် ပြသမည်
        orderDto.setPayment(payment != null ? payment : "CASH_ON_DELIVERY");
        if (user != null) {
            orderDto.setUserName(user.getName());
        }

        if(coupon != null){
            orderDto.setCouponName(coupon.getName());
        }
        return orderDto;
    }
}
