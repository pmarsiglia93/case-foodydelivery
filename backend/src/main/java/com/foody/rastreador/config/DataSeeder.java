package com.foody.rastreador.config;

import com.foody.rastreador.domain.User;
import com.foody.rastreador.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final String DEMO_EMAIL = "demo@foody.com";
    private static final String DEMO_PASSWORD = "demo123";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.existsByEmail(DEMO_EMAIL)) {
            return;
        }
        User demo = new User("Usuario Demo", DEMO_EMAIL, passwordEncoder.encode(DEMO_PASSWORD));
        userRepository.save(demo);
        log.info("Usuario demo criado: {} / {}", DEMO_EMAIL, DEMO_PASSWORD);
    }
}
