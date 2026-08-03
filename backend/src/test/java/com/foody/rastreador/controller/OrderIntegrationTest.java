package com.foody.rastreador.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@DisplayName("Fluxo completo de pedidos via API")
class OrderIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String token;

    @BeforeEach
    void autenticar() throws Exception {
        // O usuario demo e criado pelo DataSeeder na subida do contexto
        String resposta = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "demo@foody.com", "password", "demo123"))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        token = "Bearer " + objectMapper.readTree(resposta).get("token").asText();
    }

    @Test
    @DisplayName("cria o pedido, lista, consulta por id e avanca o status ate ENTREGUE")
    void deveExecutarCicloDeVidaCompletoDoPedido() throws Exception {
        long id = criarPedido();

        mockMvc.perform(get("/api/orders").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == %d)]".formatted(id), hasSize(1)));

        mockMvc.perform(get("/api/orders/" + id).header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerName", is("Maria Souza")))
                .andExpect(jsonPath("$.deliveryAddress.city", is("Sao Paulo")))
                .andExpect(jsonPath("$.items", hasSize(2)))
                .andExpect(jsonPath("$.totalAmount", is(60.90)))
                .andExpect(jsonPath("$.statusHistory", hasSize(1)))
                .andExpect(jsonPath("$.createdBy", is("Usuario Demo")));

        mudarStatus(id, "EM_PREPARO").andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("EM_PREPARO")));
        mudarStatus(id, "SAIU_PARA_ENTREGA").andExpect(status().isOk());
        mudarStatus(id, "ENTREGUE").andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("ENTREGUE")))
                .andExpect(jsonPath("$.allowedTransitions", hasSize(0)))
                .andExpect(jsonPath("$.statusHistory", hasSize(4)));
    }

    @Test
    @DisplayName("recusa transicao invalida com 409 e corpo de erro padronizado")
    void deveRetornar409EmTransicaoInvalida() throws Exception {
        long id = criarPedido();

        mudarStatus(id, "ENTREGUE")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error", is("INVALID_STATUS_TRANSITION")))
                .andExpect(jsonPath("$.status", is(409)))
                .andExpect(jsonPath("$.path", is("/api/orders/%d/status".formatted(id))));

        mockMvc.perform(get("/api/orders/" + id).header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(jsonPath("$.status", is("RECEBIDO")));
    }

    @Test
    @DisplayName("filtra a listagem por status")
    void deveFiltrarListagemPorStatus() throws Exception {
        long id = criarPedido();
        mudarStatus(id, "CANCELADO").andExpect(status().isOk());

        mockMvc.perform(get("/api/orders").param("status", "CANCELADO")
                        .header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == %d)]".formatted(id), hasSize(1)));

        mockMvc.perform(get("/api/orders").param("status", "EM_PREPARO")
                        .header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == %d)]".formatted(id), hasSize(0)));
    }

    @Test
    @DisplayName("devolve no PATCH o mesmo updatedAt que fica gravado no pedido")
    void deveDevolverUpdatedAtAtualizadoNaMudancaDeStatus() throws Exception {
        long id = criarPedido();

        String respostaPatch = mudarStatus(id, "EM_PREPARO")
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode patch = objectMapper.readTree(respostaPatch);
        Instant criacao = Instant.parse(patch.get("createdAt").asText());
        Instant atualizacao = Instant.parse(patch.get("updatedAt").asText());

        assertThat(atualizacao).isAfter(criacao);

        String respostaGet = mockMvc.perform(get("/api/orders/" + id).header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        Instant gravado = Instant.parse(objectMapper.readTree(respostaGet).get("updatedAt").asText());

        // O SQLite guarda o timestamp com precisao de milissegundos, entao a
        // comparacao trunca a mesma casa nos dois lados
        assertThat(atualizacao.truncatedTo(ChronoUnit.MILLIS)).isEqualTo(gravado.truncatedTo(ChronoUnit.MILLIS));
    }

    @Test
    @DisplayName("retorna 404 para pedido inexistente")
    void deveRetornar404ParaPedidoInexistente() throws Exception {
        mockMvc.perform(get("/api/orders/999999").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error", is("RESOURCE_NOT_FOUND")));
    }

    @Test
    @DisplayName("retorna 400 quando o pedido nao tem itens")
    void deveRetornar400QuandoPedidoSemItens() throws Exception {
        Map<String, Object> payload = payloadPedido();
        payload.put("items", List.of());

        mockMvc.perform(post("/api/orders")
                        .header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", is("VALIDATION_ERROR")))
                .andExpect(jsonPath("$.fields", hasSize(1)));
    }

    @Test
    @DisplayName("bloqueia criacao de pedido sem token")
    void deveRetornar401SemToken() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payloadPedido())))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error", is("UNAUTHORIZED")));
    }

    private long criarPedido() throws Exception {
        String resposta = mockMvc.perform(post("/api/orders")
                        .header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payloadPedido())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is("RECEBIDO")))
                .andReturn().getResponse().getContentAsString();
        JsonNode json = objectMapper.readTree(resposta);
        return json.get("id").asLong();
    }

    private ResultActions mudarStatus(long id, String status) throws Exception {
        return mockMvc.perform(patch("/api/orders/%d/status".formatted(id))
                .header(HttpHeaders.AUTHORIZATION, token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("status", status))));
    }

    private Map<String, Object> payloadPedido() {
        return new java.util.HashMap<>(Map.of(
                "customerName", "Maria Souza",
                "customerPhone", "(11) 98888-7777",
                "deliveryAddress", Map.of(
                        "street", "Rua das Flores",
                        "number", "100",
                        "complement", "Apto 42",
                        "district", "Centro",
                        "city", "Sao Paulo",
                        "state", "SP",
                        "zipCode", "01001-000"),
                "items", List.of(
                        Map.of("name", "Pizza Margherita", "quantity", 2, "unitPrice", 25.50),
                        Map.of("name", "Refrigerante 600ml", "quantity", 1, "unitPrice", 9.90))));
    }
}
