package com.ecomm.ecomm.services.customer.review;

import com.ecomm.ecomm.dto.OrderedProductsResponseDto;
import com.ecomm.ecomm.dto.ReviewDto;

import java.io.IOException;

public interface ReviewService {

    OrderedProductsResponseDto getOrderedProductsDetailsByOrderId(Long orderId);

    ReviewDto giveReview(ReviewDto reviewDto) throws IOException;
}
