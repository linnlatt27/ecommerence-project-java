package com.ecomm.ecomm.repository;

import com.ecomm.ecomm.entity.FAQ;
import com.ecomm.ecomm.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review,Long> {
    List<Review> findAllByProductId(Long productId);
}
