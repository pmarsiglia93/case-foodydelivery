package com.foody.rastreador.service;

import com.foody.rastreador.domain.User;
import com.foody.rastreador.dto.AuthResponse;
import com.foody.rastreador.dto.LoginRequest;
import com.foody.rastreador.dto.RegisterRequest;
import com.foody.rastreador.dto.UserResponse;
import com.foody.rastreador.exception.EmailAlreadyExistsException;
import com.foody.rastreador.mapper.UserMapper;
import com.foody.rastreador.repository.UserRepository;
import com.foody.rastreador.security.JwtService;
import com.foody.rastreador.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserMapper userMapper;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager, JwtService jwtService,
                       UserMapper userMapper) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userMapper = userMapper;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new EmailAlreadyExistsException(request.email());
        }
        User user = new User(request.name(), request.email(), passwordEncoder.encode(request.password()));
        return userMapper.toResponse(userRepository.save(user));
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtService.generateToken(principal.getUsername());
        return new AuthResponse(token, jwtService.getExpirationMs(), userMapper.toResponse(principal.getUser()));
    }
}
