package com.ecomm.ecomm.services.admin.coupon;

import com.ecomm.ecomm.entity.Coupon;

import java.util.List;

public interface AdminCouponService {

    Coupon createCoupon(Coupon coupon);

    List<Coupon> getAllCoupons();
}
