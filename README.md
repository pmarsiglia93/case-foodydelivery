# Foody Delivery - Mini Rastreador de Pedidos

> Desafio tecnico para a Foody Delivery. API REST em Java + Spring Boot com
> autenticacao JWT e persistencia em SQLite, e frontend React para listar e
> criar pedidos de delivery com rastreamento de status.

## Sumario

1. [Descricao](#descricao)
2. [Stack](#stack)
3. [Estrutura do projeto](#estrutura-do-projeto)
4. [Como rodar](#como-rodar)
5. [Usuario demo](#usuario-demo)
6. [Endpoints](#endpoints)
7. [Maquina de estados](#maquina-de-estados)
8. [Testes](#testes)
9. [Decisoes de arquitetura](#decisoes-de-arquitetura)
10. [O que eu faria com mais tempo](#o-que-eu-faria-com-mais-tempo)
11. [Uso de IA](#uso-de-ia)

## Descricao

Aplicacao de rastreamento de pedidos de delivery. O usuario se cadastra, faz
login e passa a acompanhar os pedidos: cria um pedido com cliente, itens e
endereco de entrega, acompanha a lista com o status atual de cada um e avanca o
status ao longo do ciclo de vida da entrega. Cada mudanca de status e validada
por uma maquina de estados no backend e registrada em um historico, de modo que
o pedido tem uma linha do tempo completa e nao apenas o estado corrente. E essa
linha do tempo que separa um CRUD de pedidos de um rastreador de verdade.

## Stack

### Backend

| Tecnologia | Por que |
| --- | --- |
| Java 21 | Versao LTS atual, com records e switch expressions que deixam DTOs e a maquina de estados mais enxutos |
| Spring Boot 3.3.5 | Pedido no enunciado, e resolve web, persistencia, seguranca e validacao com configuracao minima |
| Spring Data JPA | Elimina boilerplate de repositorio e permite ajustar o carregamento com EntityGraph quando necessario |
| SQLite via `sqlite-jdbc` e `hibernate-community-dialects` | Persistencia em arquivo, sem servico externo para o avaliador subir |
| Spring Security + JWT (jjwt) | Autenticacao stateless, que combina com uma API REST consumida por SPA |
| Bean Validation | Validacao declarativa nos DTOs de request, mantendo o controller limpo |
| springdoc-openapi | Swagger UI gerado a partir do proprio codigo, sem documentacao paralela para manter |
| JUnit 5, Mockito, MockMvc | Testes de unidade no dominio e no service, e teste de integracao no fluxo real da API |

### Frontend

| Tecnologia | Por que |
| --- | --- |
| React 18 + TypeScript | Tipagem nos contratos da API, que pega erro de integracao em tempo de compilacao |
| Vite | Citado como diferencial na vaga, e o dev server sobe em menos de um segundo |
| MUI v5 | Citado como diferencial na vaga, e entrega componentes prontos como Card, Chip e Timeline sem custo de design |
| React Router v6 | Rotas aninhadas, que expressam bem layout e rota protegida |
| Axios | Interceptors para injetar o token e reagir a 401 em um unico lugar |
| react-hook-form | Formulario de pedido com itens dinamicos sem re-render a cada tecla |

## Estrutura do projeto

```
case-foodydelivery/
├── backend/
│   └── src/main/java/com/foody/rastreador/
│       ├── config/       SecurityConfig, CorsConfig, OpenApiConfig, DataSeeder
│       ├── controller/   AuthController, OrderController
│       ├── service/      AuthService, OrderService
│       ├── repository/   UserRepository, OrderRepository
│       ├── domain/       User, Order, OrderItem, OrderStatusHistory, DeliveryAddress, OrderStatus
│       ├── dto/          requests e responses separados
│       ├── mapper/       UserMapper, OrderMapper
│       ├── security/     JwtService, JwtAuthenticationFilter, UserPrincipal
│       └── exception/    excecoes de dominio e GlobalExceptionHandler
└── frontend/
    └── src/
        ├── api/          client (axios com interceptors), auth, orders
        ├── components/   AppLayout, PrivateRoute, OrderCard, OrderStatusChip, OrderTimeline, StatusActions, PasswordField, StateFeedback
        ├── constants/    orderStatus (rotulos e cor de cada status)
        ├── contexts/     AuthContext, FeedbackContext
        ├── hooks/        useAuth, useOrders, useFeedback
        ├── pages/        Login, Register, Orders, NewOrder, OrderDetail
        ├── types/        contratos da API
        ├── utils/        format (moeda e data no padrao pt-BR)
        └── theme.ts      tema MUI da aplicacao
```

## Como rodar

O projeto tem duas partes que rodam ao mesmo tempo: o **backend** (a API) e o
**frontend** (a interface). Suba o backend primeiro e o frontend depois, cada um
no seu terminal, e acesse pelo navegador.

Requisitos: Git, Java 21, Maven 3.9 ou superior, Node 20 ou superior.

Primeiro, clone o repositorio:

```bash
git clone https://github.com/pmarsiglia93/case-foodydelivery.git
cd case-foodydelivery
```

### 1. Backend (terminal 1)

```bash
cd backend
export JWT_SECRET="um-texto-secreto-com-32-caracteres-ou-mais"
mvn spring-boot:run
```

A API sobe em http://localhost:8080. Na primeira execucao o arquivo `foody.db` e
criado na pasta `backend/` e o schema e gerado automaticamente pelo Hibernate.

O `JWT_SECRET` e obrigatorio e nao tem valor padrao no repositorio, de proposito.
Serve qualquer texto com 32 caracteres ou mais; se preferir um valor aleatorio,
use `export JWT_SECRET=$(openssl rand -base64 48)`. No Windows, com PowerShell,
troque a linha do export por
`$env:JWT_SECRET = "um-texto-secreto-com-32-caracteres-ou-mais"`.

### 2. Frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

A interface sobe em http://localhost:5173 e ja aponta para a API em
http://localhost:8080, origem que o CORS do backend libera. Para usar outra URL
de API, copie `.env.example` para `.env` e ajuste `VITE_API_URL`.

### 3. Acessar

Abra http://localhost:5173 no navegador e entre com o usuario demo
(`demo@foody.com` / `demo123`) ou crie uma conta pela tela de cadastro. A
documentacao interativa da API fica em http://localhost:8080/swagger-ui.html.

### Problemas comuns

- **A aplicacao nao sobe e reclama de `JWT_SECRET`:** a variavel de ambiente nao
  foi definida no terminal do backend. Exporte-a antes de rodar `mvn spring-boot:run`.
- **O login falha ou as telas ficam sem dados:** confirme que o backend esta no ar
  em http://localhost:8080. O frontend depende dele.
- **Porta 8080 ou 5173 ocupada:** encerre o processo que esta usando a porta antes
  de subir a parte correspondente.

## Usuario demo

Criado automaticamente na primeira subida do backend:

```
e-mail: demo@foody.com
senha:  demo123
```

Tambem e possivel criar uma conta nova pela tela de cadastro.

## Endpoints

Swagger UI: `http://localhost:8080/swagger-ui.html`
OpenAPI JSON: `http://localhost:8080/v3/api-docs`

| Metodo | Rota | Acesso | Descricao |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | publico | Cadastra usuario com nome, e-mail e senha |
| POST | `/api/auth/login` | publico | Autentica e devolve `{ token, expiresIn, user }` |
| POST | `/api/orders` | JWT | Cria pedido com cliente, itens e endereco. Nasce em `RECEBIDO` |
| GET | `/api/orders` | JWT | Lista pedidos, com filtro opcional `?status=` |
| GET | `/api/orders/{id}` | JWT | Detalhe do pedido com itens e historico de status |
| PATCH | `/api/orders/{id}/status` | JWT | Muda o status validando a maquina de estados |

Erros seguem sempre o mesmo formato:

```json
{
  "timestamp": "2026-08-01T01:47:02.173737991Z",
  "status": 409,
  "error": "INVALID_STATUS_TRANSITION",
  "message": "Nao e possivel mudar o status de RECEBIDO para ENTREGUE. Transicoes permitidas: [EM_PREPARO, CANCELADO]",
  "path": "/api/orders/1/status"
}
```

| Situacao | HTTP | `error` |
| --- | --- | --- |
| Campos invalidos, com a lista em `fields` | 400 | `VALIDATION_ERROR` |
| Enum desconhecido ou JSON malformado | 400 | `MALFORMED_REQUEST` |
| Parametro de query invalido | 400 | `INVALID_PARAMETER` |
| Sem token, token invalido ou credenciais erradas | 401 | `UNAUTHORIZED`, `INVALID_CREDENTIALS` |
| Pedido inexistente | 404 | `RESOURCE_NOT_FOUND` |
| E-mail ja cadastrado | 409 | `EMAIL_ALREADY_EXISTS` |
| Transicao proibida pela maquina de estados | 409 | `INVALID_STATUS_TRANSITION` |

## Maquina de estados

```mermaid
stateDiagram-v2
    [*] --> RECEBIDO
    RECEBIDO --> EM_PREPARO
    RECEBIDO --> CANCELADO
    EM_PREPARO --> SAIU_PARA_ENTREGA
    EM_PREPARO --> CANCELADO
    SAIU_PARA_ENTREGA --> ENTREGUE
    SAIU_PARA_ENTREGA --> CANCELADO
    ENTREGUE --> [*]
    CANCELADO --> [*]
```

Regras:

- Todo pedido nasce em `RECEBIDO`
- O fluxo avanca uma etapa por vez, sem pular estagios e sem voltar atras
- O cancelamento e possivel a qualquer momento antes da entrega
- `ENTREGUE` e `CANCELADO` sao finais e nao aceitam nenhuma transicao
- Toda mudanca gera um registro em `OrderStatusHistory`, com origem, destino, data e autor

## Testes

```bash
cd backend
mvn test
```

Sao 43 testes. A escolha foi cobrir o que importa em vez de perseguir percentual:

- `OrderStatusTest`: todas as transicoes validas e invalidas do enum, incluindo os estados finais
- `OrderServiceTest`: criacao com calculo de total, registro de historico, marcacao de `updatedAt` na transicao e recusa de transicao invalida sem persistir nada, com Mockito
- `OrderIntegrationTest`: ciclo de vida completo via MockMvc, de `RECEBIDO` ate `ENTREGUE`, mais 409 em transicao invalida, filtro por status, 404, 401 e conferencia de que o `updatedAt` devolvido no PATCH e o mesmo que fica gravado
- `AuthIntegrationTest` e `JwtServiceTest`: cadastro, login, e-mail duplicado, credenciais invalidas e rota protegida sem token

No frontend, `npm run build` roda `tsc` antes do bundle, entao um erro de contrato com a API quebra o build.

## Decisoes de arquitetura

**A maquina de estados vive no enum `OrderStatus`.** O enunciado lista os cinco
status possiveis mas nao diz quais transicoes sao validas, e essa lacuna e a
decisao mais relevante do desafio. Adotei o fluxo linear de uma operacao de
delivery real, com cancelamento permitido enquanto o pedido nao foi entregue.

Tres alternativas foram consideradas e descartadas:

- **Permitir qualquer transicao entre status.** Seria o caminho mais rapido, mas transforma o status em um campo de texto com nome bonito. Um pedido poderia sair de `RECEBIDO` direto para `ENTREGUE` sem nunca ter sido preparado, e o rastreamento perderia o sentido, porque a linha do tempo deixaria de refletir a operacao fisica.
- **Permitir retroceder status, por exemplo de `SAIU_PARA_ENTREGA` para `EM_PREPARO`.** Resolveria erro de digitacao do operador, mas confunde dois conceitos diferentes: o que aconteceu e o que foi digitado errado. Correcao de lancamento indevido e um caso de estorno, com trilha propria de auditoria, nao uma transicao normal do pedido. Como o historico e append-only, permitir a volta produziria uma linha do tempo que se contradiz.
- **Permitir cancelar um pedido ja entregue.** Cancelamento e uma decisao sobre um pedido que ainda esta em curso. Depois que a comida chegou ao cliente, o evento correto e devolucao ou reembolso, que tem regras financeiras proprias e nao pertencem a este escopo. Por isso `ENTREGUE` e final.

A regra fica em `OrderStatus.canTransitionTo`, uma unica fonte de verdade
consultada pelo service, pelos testes e exposta na API pelo campo
`allowedTransitions`. O frontend usa esse campo para decidir quais botoes exibir,
entao a regra nao aparece duplicada no React. Se amanha entrar um status novo, a
UI acompanha sem alteracao.

**O historico e uma entidade separada, nao um campo.** `Order` guarda o estado
atual e `OrderStatusHistory` guarda a linha do tempo. Foi o que permitiu entregar
a tela de rastreamento com a Timeline sem gambiarra e sem consultar log.

**A transicao acontece no dominio, nao no service.** `Order.changeStatus` valida e
grava o historico junto, entao nao existe caminho de codigo capaz de mudar o
status sem registrar a mudanca. O service coordena transacao e persistencia.

**O total e calculado no backend.** O frontend mostra uma previa enquanto o
usuario digita, mas o valor gravado vem sempre da soma feita em `Order`, com
`BigDecimal` e arredondamento explicito. Preco nunca vem do cliente.

**Trade-offs assumidos, dado o escopo de algumas horas:**

- Sem paginacao na listagem. Para um volume real seria `Pageable` no repository, mas aqui adicionaria complexidade sem demonstrar nada novo.
- Sem perfis de usuario. Todo usuario autenticado enxerga e altera qualquer pedido. `createdBy` ja esta gravado, entao restringir por dono ou por papel seria uma evolucao pequena.
- `ddl-auto=update` no lugar de migracoes versionadas. Suficiente para avaliacao local, inadequado para producao, onde entraria Flyway.
- SQLite com pool de uma conexao. O SQLite serializa escritas, entao um pool maior so traria `SQLITE_BUSY`. Em producao, PostgreSQL.
- Sem testes automatizados de frontend. Preferi investir o tempo de teste no backend, onde esta a regra de negocio avaliada, e garantir o frontend com tipagem estrita e build que falha em erro de contrato.

**As quatro vulnerabilidades do `npm audit` ficaram sem correcao, por decisao
avaliada.** Duas estao no esbuild, alcancado pelo Vite, e afetam apenas o
servidor de desenvolvimento, que nao existe em execucao real e nao entra no
bundle de producao. As outras duas estao no React Router e dependem de cenarios
que este projeto nao tem: hidratacao com renderizacao no servidor, que a
aplicacao nao usa por ser uma SPA, e navegacao com URL vinda do usuario, sendo
que aqui todos os destinos sao literais no codigo. Aplicar as correcoes exigiria
subir Vite e React Router para versoes major novas, o que reconstruiria a cadeia
de build e o roteamento inteiro as vesperas da entrega. Entre um risco concreto
de quebrar o que funciona e um risco teorico sem caminho de exploracao, mantive
as versoes atuais. Em um projeto com vida longa, a atualizacao entraria logo
depois da entrega, com tempo para regredir a aplicacao inteira.

## O que eu faria com mais tempo

- WebSocket ou SSE para o status chegar na tela sem refresh, que e o comportamento natural de um rastreador
- Integracao com Google Maps para geocodificar o endereco de entrega e estimar tempo de chegada
- MongoDB para o historico de status, que e append-only e cresce rapido, deixando o relacional so com o estado atual
- Deploy em GCP App Engine, com PostgreSQL gerenciado no lugar do SQLite
- JaCoCo e SpotBugs no pipeline, com gate de cobertura e analise estatica no CI
- Perfis de usuario, com entregador vendo apenas os pedidos atribuidos a ele
- Testes de frontend com Testing Library, cobrindo o formulario de pedido e a listagem

## Uso de IA

Usei o Claude Code como ferramenta de apoio durante o desenvolvimento, para
acelerar codigo repetitivo como DTOs, mappers e telas, e para revisar pontos do
codigo. As decisoes de arquitetura deste projeto sao minhas e foram revisadas uma
a uma: a modelagem do dominio, a escolha de colocar a maquina de estados no enum,
a separacao entre estado atual e historico, o formato do contrato de erro e o
recorte do que entra e do que fica de fora do escopo. Considero o uso de IA parte
do fluxo de trabalho atual de um desenvolvedor, desde que a responsabilidade
tecnica pelo resultado continue sendo de quem assina o codigo.
