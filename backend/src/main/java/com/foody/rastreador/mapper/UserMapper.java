package com.foody.rastreador.mapper;

import com.foody.rastreador.domain.User;
import com.foody.rastreador.dto.UserResponse;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserResponse toResponse(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail());
    }
}
