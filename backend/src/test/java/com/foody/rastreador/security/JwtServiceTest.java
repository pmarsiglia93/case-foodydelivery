package com.foody.rastreador.security;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private static final String SECRET = "segredo-de-teste-foody-delivery-1234567890-abcdefgh";

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(SECRET, 3_600_000L);
    }

    @Test
    void deveGerarTokenEExtrairEmail() {
        String token = jwtService.generateToken("cliente@foody.com");

        assertThat(token).isNotBlank();
        assertThat(jwtService.isValid(token)).isTrue();
        assertThat(jwtService.extractEmail(token)).isEqualTo("cliente@foody.com");
    }

    @Test
    void deveRejeitarTokenAdulterado() {
        String token = jwtService.generateToken("cliente@foody.com");
        String adulterado = token.substring(0, token.length() - 2) + "xx";

        assertThat(jwtService.isValid(adulterado)).isFalse();
    }

    @Test
    void deveRejeitarTokenAssinadoComOutroSegredo() {
        JwtService outroServico = new JwtService("outro-segredo-completamente-diferente-1234567890", 3_600_000L);
        String tokenExterno = outroServico.generateToken("cliente@foody.com");

        assertThat(jwtService.isValid(tokenExterno)).isFalse();
    }
}
