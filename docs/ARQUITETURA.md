# Arquitetura do Mini Rastreador de Pedidos

Documento de referencia tecnica do projeto. Registra as decisoes de arquitetura,
a modelagem do dominio e as convencoes adotadas. O README cobre a visao geral e
as instrucoes de execucao.

## Objetivo do sistema

Rastreamento de pedidos de delivery para a Foody Delivery, que atua com gestao de
entregas e logistica last-mile. O sistema expoe uma API REST em Java com
autenticacao, persistencia em SQLite e um frontend React que lista pedidos com o
status atual e permite criar novos pedidos.

O escopo foi dimensionado para algumas horas de trabalho. Escopo enxuto e bem
executado vale mais do que escopo grande e disperso, e overengineering conta
contra a solucao.

## Stack

### Backend

- Java 21, Spring Boot 3.3.x, Maven
- spring-boot-starter-web, spring-boot-starter-data-jpa, spring-boot-starter-security, spring-boot-starter-validation
- SQLite via `org.xerial:sqlite-jdbc` com `org.hibernate.orm:hibernate-community-dialects`
- JWT via `io.jsonwebtoken:jjwt` (api, impl, jackson)
- springdoc-openapi-starter-webmvc-ui para o Swagger
- JUnit 5, Mockito e MockMvc

### Frontend

- React 18 com TypeScript e Vite
- MUI (Material UI) v5 e @mui/icons-material
- React Router v6
- Axios com interceptor de token
- react-hook-form no formulario de pedido

## Estrutura em camadas

```
case-foodydelivery/
├── README.md
├── .gitignore
├── docs/
│   └── ARQUITETURA.md
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/foody/rastreador/
│       ├── config/          SecurityConfig, CorsConfig, OpenApiConfig, DataSeeder
│       ├── controller/
│       ├── service/
│       ├── repository/
│       ├── domain/          entidades e enum OrderStatus
│       ├── dto/             request e response separados
│       ├── mapper/
│       ├── security/        JwtService, JwtAuthenticationFilter
│       └── exception/       excecoes de dominio e GlobalExceptionHandler
└── frontend/
    ├── package.json
    └── src/
        ├── api/
        ├── components/
        ├── constants/
        ├── contexts/        AuthContext, FeedbackContext
        ├── hooks/
        ├── pages/
        ├── types/
        └── utils/
```

## Modelagem

- `User`: id, name, email (unico), passwordHash, createdAt
- `Order`: id, customerName, customerPhone, deliveryAddress (`@Embeddable` com street, number, complement, district, city, state, zipCode), status (enum), totalAmount (`BigDecimal`, calculado no backend), createdAt, updatedAt, createdBy (relacao com `User`)
- `OrderItem`: id, order (`ManyToOne`), name, quantity, unitPrice (`BigDecimal`)
- `OrderStatusHistory`: id, order (`ManyToOne`), fromStatus, toStatus, changedAt, changedBy

O historico de status e o que transforma um CRUD comum em um rastreador de
verdade, por isso e parte obrigatoria do dominio e nao um extra.

## Regra de negocio central: maquina de estados

A regra de transicao vive no proprio enum `OrderStatus`, no metodo
`canTransitionTo(OrderStatus next)`:

- `RECEBIDO` pode ir para `EM_PREPARO` ou `CANCELADO`
- `EM_PREPARO` pode ir para `SAIU_PARA_ENTREGA` ou `CANCELADO`
- `SAIU_PARA_ENTREGA` pode ir para `ENTREGUE` ou `CANCELADO`
- `ENTREGUE` e estado final e nao permite nenhuma transicao
- `CANCELADO` e estado final e nao permite nenhuma transicao

Todo pedido nasce em `RECEBIDO`. Toda mudanca de status grava um registro em
`OrderStatusHistory`. Transicao invalida lanca uma excecao de dominio, tratada
pelo `GlobalExceptionHandler`, que responde HTTP 409 com o corpo de erro
padronizado.

## Contrato da API

```
POST   /api/auth/register      publico    { name, email, password }
POST   /api/auth/login         publico    { email, password } -> { token, expiresIn, user }
POST   /api/orders             protegido  cria pedido, com status inicial RECEBIDO
GET    /api/orders             protegido  lista pedidos, com filtro opcional ?status=
GET    /api/orders/{id}        protegido  detalhe do pedido, com itens e historico
PATCH  /api/orders/{id}/status protegido  { status }, com validacao de transicao
```

Toda rota fora de `/api/auth/**`, `/swagger-ui/**` e `/v3/api-docs/**` exige JWT
valido. Senhas com BCrypt, sessao stateless e validacao de entrada com Bean
Validation em todos os DTOs de request.

## Tratamento de erros

`@RestControllerAdvice` com resposta padronizada:

```json
{ "timestamp": "...", "status": 409, "error": "INVALID_STATUS_TRANSITION", "message": "...", "path": "/api/orders/1/status" }
```

Casos cobertos: recurso nao encontrado (404), transicao invalida (409), e-mail ja
cadastrado (409), credenciais invalidas (401) e erros de validacao com a lista de
campos (400).

## Decisoes do frontend

Paginas:

1. `/login`: formulario de e-mail e senha, com link para o cadastro
2. `/register`: nome, e-mail e senha
3. `/orders`: rota protegida, lista de pedidos em Cards do MUI, com Chip colorido por status, filtro por status, botao de novo pedido e acao para avancar o status no proprio card
4. `/orders/:id`: detalhe com itens, endereco e a linha do tempo do historico no componente Timeline do MUI

Regras adotadas:

- `AuthContext` guarda token e usuario, e `PrivateRoute` protege as rotas
- O interceptor do axios injeta `Authorization: Bearer` e redireciona para `/login` em resposta 401 fora das rotas de autenticacao
- O formulario de pedido tem itens dinamicos, e o total em tela e apenas previa, porque o valor oficial e calculado no backend
- Estados de carregamento, erro e lista vazia sao tratados em todas as telas
- Feedback de acao pelo Snackbar do MUI
- Cor por status: `RECEBIDO` neutro, `EM_PREPARO` amarelo, `SAIU_PARA_ENTREGA` azul, `ENTREGUE` verde, `CANCELADO` vermelho
- O frontend consome sempre a API real, sem dado mockado

## Estrategia de testes

A meta nao e cobertura alta, e sim provar o que importa:

- Teste unitario do enum `OrderStatus`, cobrindo todas as transicoes validas e invalidas
- Teste unitario do `OrderService` com Mockito, para criacao de pedido e para tentativa de transicao invalida
- Teste de integracao com MockMvc cobrindo o fluxo de cadastro, login, criacao e listagem
- Teste garantindo que endpoint protegido sem token responde 401

## Restricoes de escopo

- Sem microsservicos, Kafka, Redis, Docker Compose com multiplos servicos, arquitetura hexagonal ou CQRS
- Sem migracoes com Flyway, porque `spring.jpa.hibernate.ddl-auto=update` basta neste contexto
- O segredo do JWT nunca fica hardcoded no codigo versionado: vem de variavel de ambiente em `application.properties`, com `application.properties.example` documentando as propriedades
- `.gitignore` cobrindo `target/`, `node_modules/`, `*.db`, `.env`, `.idea/` e `.claude/`
- Comentarios no codigo apenas onde a decisao nao e obvia

## Convencoes de versionamento

Fluxo de branches feature para release para master:

- `master` recebe apenas merges de `release`
- `release` recebe merges das branches `feature/*`
- Uma branch por bloco de trabalho, por exemplo `feature/auth`, `feature/orders` e `feature/frontend`
- Merge com `--no-ff`, para preservar o desenho do historico

Commits atomicos em portugues, no padrao Conventional Commits (`feat:`, `fix:`,
`test:`, `docs:`, `refactor:`, `chore:`), feitos ao final de cada bloco coerente
de trabalho. Nenhum texto do projeto usa travessao, incluindo codigo,
comentarios, documentacao e mensagens de commit.
