package com.ecomm.ecomm.services.auth;

import com.ecomm.ecomm.dto.SignupRequest;
import com.ecomm.ecomm.dto.UserDto;

public interface AuthService {

    UserDto createUser(SignupRequest signupRequest);

    Boolean hasUserWithEmail(String email);
}
