package com.ecomm.ecomm.services.customer.wishlist;

import com.ecomm.ecomm.dto.WishlistDto;
import com.ecomm.ecomm.entity.Product;
import com.ecomm.ecomm.entity.User;
import com.ecomm.ecomm.entity.Wishlist;
import com.ecomm.ecomm.repository.ProductRepository;
import com.ecomm.ecomm.repository.UserRepository;
import com.ecomm.ecomm.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WishlistServiceImpl implements WishlistService{

    private final UserRepository userRepository;

    private final ProductRepository productRepository;

    private final WishlistRepository wishlistRepository;

    public WishlistDto addProductToWishlist(WishlistDto wishlistDto){
        Optional<Product> optionalProduct = productRepository.findById(wishlistDto.getProductId());
        Optional<User> optionalUser = userRepository.findById(wishlistDto.getUserId());

        if(optionalProduct.isPresent() && optionalUser.isPresent()){
            Wishlist wishlist = new Wishlist();
            wishlist.setProduct(optionalProduct.get());
            wishlist.setUser(optionalUser.get());

            return wishlistRepository.save(wishlist).getWishlistDto();
        }
        return null;
    }

    @Override
    public List<WishlistDto> getWishlistByUserId(Long userId) {
        return wishlistRepository.findAllByUserId(userId)
                .stream()
                .map(Wishlist::getWishlistDto)
                .collect(Collectors.toList());
    }
}
