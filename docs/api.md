# if-project API — referência para o frontend

Contrato do backend **depois das correções** da branch local `fix/front-integration`
(25 commits sobre `ref/revision`, 2026-11-25). Conferido com curl.
⚠ Essa branch **ainda não está no remoto**: as outras equipes precisam integrá-la, ou o
frontend volta a esbarrar nos bloqueios descritos em "Histórico" no fim do arquivo.

Spring Boot 4.1.1, Java 25, PostgreSQL. Base dev: `http://localhost:8080`.
Swagger: `/swagger-ui/index.html` (sem login).

Para subir (o `schema.sql` roda sozinho e é idempotente):

```
DATABASE_URL=jdbc:postgresql://localhost:5432/postgres \
DATABASE_USERNAME=... DATABASE_PASSWORD=... ./gradlew bootRun
```

## Segurança, CORS e identidade

- Spring Security sem CSRF, sem Basic e sem sessão: tudo liberado.
- CORS liberado só para `http://localhost:5173`. Em dev usamos o **proxy do Vite** mesmo assim.
- Identidade = header `X-User-Id: <uuid>` (confiança pura, não há autenticação real).
  Obrigatório em **todas** as rotas, exceto: `POST /api/v1/users`,
  `GET /api/v1/users/search`, `/api/v1/public`, Swagger e OPTIONS.
  Header ausente ou UUID inválido → **401** `"Header X-User-Id é obrigatório"`.

## Users: `/api/v1/users`

| Método | Rota | Corpo | Resposta | Erros |
|---|---|---|---|---|
| POST | `/api/v1/users` (livre) | `{username 3–10, email, password 4–8}` | 201 `{id}` | 400, 409 duplicado |
| GET | `/api/v1/users/search?email=` ou `?username=` (livre, sem diferenciar maiúsculas) | — | 200 `{id, username, email}` | 400 sem parâmetro, 404 |
| GET | `/api/v1/users/{id}` | — | 200 `{id, username, email}` | 404 |
| PATCH | `/api/v1/users/{id}` | `{username 3–10, email}` | 200 `{id}` | 400, 404, 409 |
| PATCH | `/api/v1/users/{id}/password` | `{oldPassword, newPassword 4–8}` | 200 `{id}` | 400 (inclui "Senha atual incorreta"), 404 |
| PATCH | `/api/v1/users/{id}/active` | — | 200 `{id}` | 404 |

Não existe endpoint de login: o login continua **simulado** (busca por e-mail, a senha não
é conferida). Não existe foto de perfil.

## Projects: `/api/v1/projects`

| Método | Rota | Corpo | Resposta | Erros |
|---|---|---|---|---|
| POST | `/api/v1/projects` | `{name 3–100}` | 200 `{id}` | 400 |
| GET | `/api/v1/projects?page=&size=` | — | 200 `[{id, name, ownerId, createdAt}]` | |
| GET | `/api/v1/projects/{id}` | — | 200 `{projectId, name, ownerId, role, createdAt, archivedAt}` | 404 (não existe ou não é membro) |
| PUT | `/api/v1/projects/{id}` | `{name}` | 200 `{projectId}` | 400, 403, 404 |
| DELETE | `/api/v1/projects/{id}` | — | 200 `{id}` | 403, 404 |
| PATCH | `/api/v1/projects/{id}/archive` | — | 200 `{id, archivedAt}` | 403, 404, 409 já arquivado |
| PATCH | `/api/v1/projects/{id}/restore` | — | 200 `{id}` | 403, 404, 409 não arquivado |
| GET | `/api/v1/projects/archived?userId=&page=&size=` | — | 200 `[{id, name, archivedAt}]` | 400 sem userId |
| POST | `/api/v1/projects/{id}/members` | `{userId, role}` | 200 `{projectId, userId}` | 400 role, 403, 404, 409 |
| GET | `/api/v1/projects/{id}/members?page=&size=` | — | 200 `[{userId, username, email, role, joinedAt}]` | |
| PATCH | `/api/v1/projects/{id}/members/{userId}` | `{role}` | 200 `{projectId, userId}` | 400, 403, 404 |
| DELETE | `/api/v1/projects/{id}/members/{userId}` | — | 200 `{projectId, userId}` | 403, 404, 422 se for o dono |
| PATCH | `/api/v1/projects/{id}/transfer` | `{newOwnerId}` | 200 `{projectId, newOwnerId}` | 403, 404, 422 não-membro |

- A lista só traz projetos **não arquivados** dos quais o usuário é membro.
- `/archived` só traz projetos em que o usuário é **dono**.
- Arquivar vale em cascata para quadros, colunas e tarefas; restaurar só desarquiva o
  que foi arquivado junto com o projeto.
- Papéis: `OWNER | ADMIN | MEMBER | VIEWER`. OWNER e ADMIN editam e arquivam; só OWNER
  exclui e transfere. Na transferência o novo dono vira OWNER e o antigo, ADMIN.
- ⚠ O projeto **não tem descrição** nem contagem de tarefas (o protótipo mostra os dois).

## Boards: `/api/v1/boards`

| Método | Rota | Corpo | Resposta | Erros |
|---|---|---|---|---|
| POST | `/api/v1/boards` | `{name 3–30, projectId}` | 200 `{id}` | 400 |
| GET | `/api/v1/boards/{id}` | — | 200 `{name, projectId, hexColor, isArchived}` (sem id) | 404 |
| PATCH | `/api/v1/boards/{id}` | `{name?, color?}` (`#rrggbb`) | 200 `{id}` | 400, 404 |
| GET | `/api/v1/boards/project/{projectId}` | — | 200 `{boards: [{id, name, colorHex, isArchived}]}` (ativos) | |
| GET | `/api/v1/boards/project/{projectId}/archived` | — | 200 `{boards: [...]}` (arquivados) | |
| PATCH | `/api/v1/boards/{id}/archive` | — | 200 `{id, name, isArchived: true}` | 404 |
| PATCH | `/api/v1/boards/{id}/restore` | — | 200 `{id, name, isArchived: false}` | 404 |
| DELETE | `/api/v1/boards/{id}` | — | 204 | 403 (não é OWNER/ADMIN), 404 |
| POST | `/api/v1/boards/{id}/duplicate` | `{newBoardName}` | 201 `{newBoardId}` (copia colunas, não tarefas) | 400, 404 |

⚠ O campo de cor muda de nome: `hexColor` (GET), `colorHex` (lista), `color` (PATCH).

## Task groups (colunas): `/api/v1/task_group`

| Método | Rota | Corpo | Resposta | Erros |
|---|---|---|---|---|
| GET | `/api/v1/task_group/board/{boardId}` | — | 200 `[{id, name, position, boardId, tasks: [Task]}]` | 404 quadro |
| POST | `/api/v1/task_group` | `{name 3–30, position, boardId}` | 200 `{id}` | 400 |
| PATCH | `/api/v1/task_group/{id}/rename` | `{name 3–30}` | 200 `{id}` | 400 |
| PATCH | `/api/v1/task_group/{id}/move` | `{newPosition, boardId}` | 200 `{id}` (reindexa) | 400, 404 |
| PATCH | `/api/v1/task_group/{id}/archive` | — | 200 `{id}` | 404 |
| DELETE | `/api/v1/task_group/{id}` | — | 200 `{id}` (apaga tarefas) | |

Criar coluna **não** reindexa as outras: o front manda `position` = maior posição + 1.
Mover funciona como "ir para a posição X": a API empurra as colunas entre a posição
antiga e a nova. Para mover uma casa, o front manda a `position` da coluna vizinha.
As posições podem ficar com buracos (ex.: 0, 2), por isso o front ordena por `position`.
⚠ Colunas arquivadas continuam ocupando posição e **não há rota para desarquivar coluna**.

## Tasks (cards): `/task` (sem /api/v1)

`Task` = `{id, taskGroupId, creatorId, assigneeId, title, description, priority, position, dueDate, isArchived}`

| Método | Rota | Corpo | Resposta | Erros |
|---|---|---|---|---|
| POST | `/task` | `{taskGroupId, creatorId, assigneeId, title, description, priority, position, dueDate}` | 201 `{id}` | 400 |
| GET | `/task/{id}` | — | 200 `Task + {createdAt, subtasks: [...]}` | 404 |
| PUT | `/task/{id}` | `{title?, description?, priority?, assigneeId?, dueDate?}` (null mantém) | 200 `{id, title, description, isAchived (sic), priority, assigneeId, dueDate}` | 400, 404 |
| PATCH | `/task/{id}/move` | `{taskGroupId, newPosition}` | 200 `{id, taskGroupId, position}` | 400, 404 |
| PATCH | `/task/{id}/archived` | — | 204 | 404 |
| PATCH | `/task/{id}/activate` | — | 204 | 404 |

`priority`: `LOW | MEDIUM | HIGH`. `dueDate`: `2026-11-10T23:59:00`, sem fuso.

## Subtasks: `/api/v1/subtasks`

| Método | Rota | Corpo | Resposta | Obs. |
|---|---|---|---|---|
| POST | `/api/v1/subtasks` | `{taskID (ou taskId), texto, posicao}` | 201 sem corpo | |
| GET | `/api/v1/subtasks/task/{taskId}` | — | 200 `[{id, taskId, texto, posicao, status, data}]` | alias antigo: `/task-groups/{taskId}` |
| PATCH | `/api/v1/subtasks/{id}/toggle` | — | 200 `{id, isCompleted}` | 404 |
| PATCH | `/api/v1/subtasks/{id}/texto?texto=` | query | 200 vazio | inexistente também dá 200 |
| PATCH | `/api/v1/subtasks/{id}/status?status=` | query | 200 vazio | idem |
| DELETE | `/api/v1/subtasks/{id}` | — | 200 vazio | idem |
| POST | `/api/v1/subtasks/conversion` | `{subtaskId, title, newDescription, priority, dueDate}` | 200 vazio | `dueDate` **com fuso** (`...Z`); 400, 404 |

## Paginação e datas

`page` começa em 0, `size` padrão 20. A resposta é um **array simples**, sem total.
Datas são `LocalDateTime` sem fuso, no fuso da JVM (−03:00): `"2026-11-25T16:18:34.642899"`.

## Erros (formato único)

```json
{"status":400,"error":"Bad Request","message":"Validation failed",
 "validationErrors":{"name":"size must be between 3 and 100"},"timestamp":"..."}
```

`validationErrors` só aparece em erros de validação. Mensagens padrão do Spring vêm em
inglês (`size must be between...`), as personalizadas em português. 500 devolve
`"Erro interno no servidor"`. `api.ts` normaliza tudo para
`{ message, fieldErrors? }` e usa mensagens próprias em português quando a do backend
está em inglês ou falta.

## Lacunas que continuam

1. **Login real**: não existe; login simulado por e-mail, senha não conferida.
2. **Foto de perfil** e **descrição do projeto**: não existem na API.
3. **Contagem de tarefas por projeto** (card do dashboard): só calculando quadro a quadro.
4. **Permissão por papel** só existe em projects e no DELETE de quadro; o resto aceita
   qualquer X-User-Id válido.
5. PATCH/DELETE de subtarefa inexistente responde 200.
6. **Duplicar quadro copia também as colunas arquivadas**, e elas aparecem ativas na cópia (bug do backend).
7. **Desarquivar coluna** não existe: coluna arquivada some do quadro de vez.
8. **PUT de tarefa não apaga campos**: `null` significa "manter". Depois de preenchidos,
   descrição, responsável e prazo só podem ser trocados, não removidos (conferido com curl, 2026-12-02).
9. **Arquivar tarefa não renumera** as outras (ficam buracos, ex.: 1, 2). Mover renumera as
   colunas de origem e destino para 0..n-1, então o front ordena sempre por `position`.
10. **PATCH de papel aceita `OWNER`** e deixa o projeto com dois donos (bug do backend). O
    front só oferece ADMIN, MEMBER e VIEWER; trocar de dono seria pelo `/transfer`.
11. **A listagem de colunas não traz as subtarefas**: para o indicador "2/5" do card, o front
    chama `GET /api/v1/subtasks/task/{id}` para cada card (conferido com curl, 2026-12-02).

## Histórico (branch `ref/revision`, sem as correções)

CSRF ligado (toda escrita → 401), Basic Auth com usuários fixos, sem CORS, sem GET de
colunas/tarefas, sem mover card, POST de tarefa sem id, listagem de subtarefas vazia,
PATCH de users com Long, sem arquivar quadro e 5 formatos de erro diferentes.
