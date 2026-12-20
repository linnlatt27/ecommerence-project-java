package com.ecomm.ecomm.services.customer;

import com.ecomm.ecomm.dto.ProductDetailDto;
import com.ecomm.ecomm.dto.ProductDto;

import java.util.List;

public interface CustomerProductService {

    List<ProductDto> searchProductByTitle(String title);

    List<ProductDto> getAllProducts();

    ProductDetailDto getProductDetailById(Long productId);
}
