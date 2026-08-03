# PROMPT PARA O CLAUDE CODE

> Como usar: crie a pasta `case-foodydelivery`, rode `claude` dentro dela e cole o
> bloco abaixo (da linha "CONTEXTO" até o final). Se preferir, salve este arquivo
> como `PROMPT.md` na raiz da pasta e diga apenas: "leia PROMPT.md e execute a FASE 0".

---

## CONTEXTO

Você vai me ajudar a construir um desafio técnico de processo seletivo. A pasta atual está vazia. Sou desenvolvedor Full Stack com base forte em React/TypeScript e experiência real, porém não sênior, em Java/Spring Boot. A empresa é a Foody Delivery, que atua com gestão de entregas e logística last-mile, então o domínio do desafio (rastreamento de pedidos de delivery) é exatamente o negócio deles.

O enunciado diz que o desafio foi dimensionado para "algumas horas de dedicação, não dias inteiros". Portanto, escopo enxuto e bem executado vale mais do que escopo grande e bagunçado. Overengineering conta contra.

Prazo de entrega: 03/08/2026.

## OBJETIVO

Construir um "Mini Rastreador de Pedidos": API REST em Java + Spring Boot com autenticação, persistência em SQLite, e frontend React que lista pedidos com status e permite criar novos pedidos.

## REQUISITOS OBRIGATÓRIOS DO ENUNCIADO

Backend:
- Autenticação: cadastro de usuário (nome, e-mail, senha), login por e-mail e senha, e acesso ao sistema restrito a usuários autenticados. Método de autenticação a meu critério.
- API REST em Java + Spring Boot com endpoints para: criar pedido (cliente, itens, endereço de entrega), atualizar status do pedido, listar todos os pedidos e buscar pedido por ID.
- Status possíveis: RECEBIDO, EM_PREPARO, SAIU_PARA_ENTREGA, ENTREGUE, CANCELADO.
- Persistência em SQLite ou similar.

Frontend:
- Aplicação React que lista os pedidos com seus status atuais e permite criar um novo pedido.

Versionamento:
- Repositório Git com histórico de commits.

## SINAIS DA VAGA QUE DEVEM APARECER NO CÓDIGO

Estes itens estão na descrição da vaga e devem ser refletidos nas escolhas técnicas, sem inflar o escopo:

- Java e Spring Boot com arquitetura em camadas bem definida (controller, service, repository, dto, mapper, domain, config, exception).
- React com Vite e MUI (Material UI), citados explicitamente como diferenciais da vaga.
- Testes unitários e cuidado com qualidade de código.
- Git com fluxo de branches feature > release > master.
- Documentação técnica.
- Uso de ferramenta de IA para coding.

## STACK OBRIGATÓRIA

Backend:
- Java 21, Spring Boot 3.3.x, Maven
- spring-boot-starter-web, spring-boot-starter-data-jpa, spring-boot-starter-security, spring-boot-starter-validation
- SQLite via `org.xerial:sqlite-jdbc` + `org.hibernate.orm:hibernate-community-dialects`
- JWT via `io.jsonwebtoken:jjwt` (api, impl, jackson)
- springdoc-openapi-starter-webmvc-ui para Swagger
- JUnit 5 + Mockito + MockMvc

Frontend:
- React 18 + TypeScript + Vite
- MUI (Material UI) v5 + @mui/icons-material
- React Router v6
- Axios com interceptor de token
- react-hook-form para o formulário de pedido

## ESTRUTURA DE PASTAS

```
case-foodydelivery/
├── README.md
├── .gitignore
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/foody/rastreador/
│       ├── config/          (SecurityConfig, CorsConfig, OpenApiConfig)
│       ├── controller/
│       ├── service/
│       ├── repository/
│       ├── domain/          (entidades + enum OrderStatus)
│       ├── dto/             (request e response separados)
│       ├── mapper/
│       ├── security/        (JwtService, JwtAuthenticationFilter)
│       └── exception/       (exceptions de domínio + GlobalExceptionHandler)
└── frontend/
    ├── package.json
    └── src/
        ├── api/
        ├── components/
        ├── contexts/        (AuthContext)
        ├── hooks/
        ├── pages/
        └── types/
```

## MODELAGEM

- `User`: id, name, email (único), passwordHash, createdAt
- `Order`: id, customerName, customerPhone, deliveryAddress (@Embeddable: street, number, complement, district, city, state, zipCode), status (enum), totalAmount (BigDecimal, calculado no backend), createdAt, updatedAt, createdBy (relação com User)
- `OrderItem`: id, order (ManyToOne), name, quantity, unitPrice (BigDecimal)
- `OrderStatusHistory`: id, order (ManyToOne), fromStatus, toStatus, changedAt, changedBy

O histórico de status é o que transforma um CRUD comum em um "rastreador" de verdade. Ele é obrigatório neste projeto.

## REGRA DE NEGÓCIO CENTRAL: MÁQUINA DE ESTADOS

Este é o ponto mais avaliado do desafio. Implemente a regra de transição dentro do próprio enum `OrderStatus`, com um método `canTransitionTo(OrderStatus next)`:

- RECEBIDO pode ir para EM_PREPARO ou CANCELADO
- EM_PREPARO pode ir para SAIU_PARA_ENTREGA ou CANCELADO
- SAIU_PARA_ENTREGA pode ir para ENTREGUE ou CANCELADO
- ENTREGUE é estado final, não permite nenhuma transição
- CANCELADO é estado final, não permite nenhuma transição

Transição inválida deve lançar uma exception de domínio tratada pelo `GlobalExceptionHandler` e retornar HTTP 409 com corpo de erro padronizado. Todo pedido nasce em RECEBIDO. Toda mudança de status grava um registro em `OrderStatusHistory`.

## ENDPOINTS

```
POST   /api/auth/register     público   { name, email, password }
POST   /api/auth/login        público   { email, password } -> { token, expiresIn, user }
POST   /api/orders            protegido cria pedido (status inicial RECEBIDO)
GET    /api/orders            protegido lista pedidos, com filtro opcional ?status=
GET    /api/orders/{id}       protegido detalhe do pedido, incluindo itens e histórico
PATCH  /api/orders/{id}/status protegido { status } com validação de transição
```

Toda rota fora de `/api/auth/**`, `/swagger-ui/**` e `/v3/api-docs/**` exige JWT válido. Senhas com BCrypt. Sessão stateless. Validação de entrada com Bean Validation em todos os DTOs de request.

## TRATAMENTO DE ERROS

`@RestControllerAdvice` com resposta padronizada:

```json
{ "timestamp": "...", "status": 409, "error": "INVALID_STATUS_TRANSITION", "message": "...", "path": "/api/orders/1/status" }
```

Cobrir: recurso não encontrado (404), transição inválida (409), e-mail já cadastrado (409), credenciais inválidas (401), erros de validação com lista de campos (400).

## FRONTEND

Páginas:
1. `/login`: formulário de e-mail e senha, link para cadastro
2. `/register`: nome, e-mail, senha
3. `/orders`: rota protegida, lista de pedidos em Cards ou DataGrid do MUI, com Chip colorido por status, filtro por status, botão "Novo pedido" e ação para avançar o status direto no card
4. `/orders/:id`: detalhe do pedido com itens, endereço e timeline do histórico de status usando o componente Timeline do MUI

Regras:
- `AuthContext` guardando token e usuário, com `PrivateRoute` protegendo as rotas
- Interceptor do axios injetando `Authorization: Bearer` e redirecionando para `/login` em resposta 401
- Formulário de novo pedido com itens dinâmicos (adicionar e remover linhas) e total calculado em tela apenas como preview, sendo o valor oficial calculado no backend
- Estados de loading, erro e lista vazia tratados em todas as telas
- Feedback de ação com Snackbar do MUI
- Paleta com cor por status: RECEBIDO neutro, EM_PREPARO em amarelo, SAIU_PARA_ENTREGA em azul, ENTREGUE em verde, CANCELADO em vermelho

## TESTES

Não busque cobertura alta. Busque testes que provem que eu sei testar:
- Teste unitário do enum `OrderStatus` cobrindo todas as transições válidas e inválidas
- Teste unitário do `OrderService` com Mockito para criação de pedido e para tentativa de transição inválida
- Um teste de integração com MockMvc cobrindo o fluxo: register, login, criar pedido, listar
- Um teste garantindo que endpoint protegido sem token retorna 401

## GIT

Inicialize o repositório na FASE 0 e siga o fluxo de branches feature > release > master, porque a vaga pede exatamente isso:

- `master` recebe apenas merges de `release`
- `release` recebe merges das branches `feature/*`
- Uma branch por fase, por exemplo `feature/auth`, `feature/orders`, `feature/frontend`
- Merge com `--no-ff` para preservar o desenho do histórico

Commits atômicos em português no padrão Conventional Commits: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`. Nada de "wip", "ajustes" ou "initial commit" com o projeto inteiro. Faça commit ao final de cada bloco coerente de trabalho, não ao final de cada fase.

## README

O README é parte da avaliação. Deve conter:
1. Descrição do projeto em um parágrafo
2. Stack utilizada com justificativa curta de cada escolha
3. Como rodar backend e frontend, passo a passo, incluindo versões de Java e Node
4. Credenciais do usuário demo já seedado
5. Tabela de endpoints e link para o Swagger
6. Diagrama em Mermaid da máquina de estados dos status
7. Decisões de arquitetura e trade-offs assumidos, incluindo por que o enunciado não define as regras de transição e qual regra eu escolhi
8. Seção "O que eu faria com mais tempo" (WebSocket para atualização de status em tempo real, integração com Google Maps para geocodificar o endereço de entrega, MongoDB para o histórico, deploy em GCP App Engine, JaCoCo e SpotBugs no pipeline)
9. Nota transparente informando que usei Claude Code como ferramenta de apoio, com revisão pessoal de todas as decisões de arquitetura

## RESTRIÇÕES

- Não use travessões em nenhum texto gerado, nem em código, comentários, README ou mensagens de commit
- Não crie microsserviços, Kafka, Redis, Docker Compose com múltiplos serviços, arquitetura hexagonal ou CQRS. O enunciado pede algumas horas de trabalho
- Não coloque o segredo do JWT hardcoded no código versionado. Use `application.properties` com variável de ambiente e `application.properties.example`
- Não gere migrações com Flyway. `spring.jpa.hibernate.ddl-auto=update` basta aqui
- Não faça o frontend consumir dado mockado. Tudo deve vir da API real
- `.gitignore` cobrindo `target/`, `node_modules/`, `*.db`, `.env` e `.idea/`
- Comentários no código apenas onde a decisão não é óbvia. Nada de comentar o óbvio

## EXECUÇÃO EM FASES

Trabalhe em fases e pare ao final de cada uma para eu revisar antes de seguir. Não avance sozinho.

- **FASE 0**: git init, estrutura de pastas, `.gitignore`, README esqueleto, `pom.xml` completo e `application.properties`. Suba o Spring Boot com SQLite conectando de verdade e confirme que a conexão funciona antes de qualquer outra coisa. Este é o maior risco técnico do projeto, então resolva primeiro. Se o dialeto SQLite der problema com o Hibernate, me avise imediatamente e proponha H2 em modo arquivo como alternativa, já que o enunciado aceita "SQLite ou similar".
- **FASE 1**: entidades, repositories, autenticação completa com JWT, seed do usuário demo, testes de autenticação.
- **FASE 2**: pedidos, itens, máquina de estados, histórico, handler global de erros, Swagger, testes.
- **FASE 3**: frontend completo.
- **FASE 4**: README final, revisão geral, conferência do histórico de commits e do fluxo de branches.

Antes de começar, faça um resumo curto do plano da FASE 0 e do que você entendeu do escopo. Se algum ponto acima estiver ambíguo ou conflitante, pergunte em vez de assumir.
