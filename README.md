# IF Project — Frontend Kanban

Gerenciador de projetos com quadros Kanban (estilo Trello), feito em React + TypeScript.
Projeto acadêmico de ADS/IFCE, entregue em 6 sprints de 7 dias. Este repositório é só o
**frontend**; o backend (Spring Boot) é feito por outras equipes.

![Quadro Kanban](docs/img/quadro.png)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Como rodar](#como-rodar)
- [Primeiro acesso](#primeiro-acesso)
- [Arquitetura](#arquitetura)
- [Decisões técnicas](#decisões-técnicas)
- [Limitações conhecidas](#limitações-conhecidas)
- [Roteiro de testes dos fluxos](#roteiro-de-testes-dos-fluxos)
- [Histórico das sprints](#histórico-das-sprints)
- [Convenções](#convenções)

## Funcionalidades

As 10 telas do protótipo (`docs/telas.png`) estão implementadas e usam a API real.

| # | Tela | O que dá para fazer |
|---|---|---|
| 1 | Login (`/login`) | Entrar pelo e-mail (login simulado, veja [Limitações](#limitações-conhecidas)) |
| 2 | Cadastro (`/cadastro`) | Criar conta com nome de usuário (3–10), e-mail e senha (4–8) |
| 3 | Dashboard (`/dashboard`) | Ver e buscar os projetos; criar, renomear, arquivar e excluir |
| 4 | Perfil (`/perfil`) | Editar nome de usuário e e-mail; trocar a senha |
| 5 | Detalhes do projeto (`/projetos/:id`) | Abas Visão geral, Membros, Quadros e Configurações |
| 6 | Membros (aba) | Listar, adicionar pelo e-mail, trocar papel e remover |
| 7 | Quadro Kanban (`/projetos/:id/quadros/:id`) | Trocar de quadro; criar, renomear, mover, arquivar e excluir colunas; arrastar cards |
| 8 | Criar/editar card (modal) | Título, descrição, prioridade, responsável e prazo, no mesmo formulário |
| 9 | Detalhes do card (modal) | Checklist (marcar, adicionar, apagar), "Mover para...", arquivar |
| 10 | Configurações (aba) | Renomear e arquivar o projeto |

Além das telas do protótipo:

- **Projetos arquivados** (`/projetos`): restaurar ou excluir de vez.
- **Quadros**: criar, duplicar (copia as colunas, não as tarefas) e excluir.
- **Indicador de checklist** no card ("2/3", verde quando tudo está concluído).
- **Prazo vencido** em vermelho no card.
- **Estados de tela**: carregamento, erro, sucesso e lista vazia em todas as telas que buscam dados.
- **Responsivo**: o menu lateral vira gaveta no celular, e o quadro rola uma coluna por vez.

| Dashboard | Membros |
|---|---|
| ![Dashboard](docs/img/dashboard.png) | ![Membros](docs/img/membros.png) |

| Modal do card | Quadro no celular |
|---|---|
| ![Modal do card](docs/img/modal-card.png) | ![Quadro no celular](docs/img/quadro-celular.png) |

## Como rodar

### Pré-requisitos

- **Node** 20.19+ ou 22.12+ (exigência do Vite 8)
- **Backend** rodando em `http://localhost:8080`, com as correções descritas em
  [`docs/api.md`](docs/api.md). Sem elas, a API recusa as escritas e não tem as rotas de cards.
- PostgreSQL, para o backend

### Passos

```bash
# 1. Backend (no repositório do backend)
DATABASE_URL=jdbc:postgresql://localhost:5432/postgres \
DATABASE_USERNAME=... DATABASE_PASSWORD=... ./gradlew bootRun

# 2. Frontend (aqui)
npm install
npm run dev        # abre em http://localhost:5173
```

O Vite repassa `/api` e `/task` para a porta 8080 (proxy em `vite.config.ts`). Assim o
navegador nunca chama o backend direto, e não há problema de CORS. A porta 5173 é fixa
(`strictPort`): se estiver ocupada, o Vite dá erro em vez de abrir em outra porta.

### Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (porta 5173) |
| `npm run build` | Confere os tipos (`tsc`) e gera o build em `dist/` |
| `npm run lint` | ESLint |
| `npm run preview` | Serve o build de `dist/` para conferir |

### Sem backend?

Cada parte do sistema pode usar dados simulados, salvos no `localStorage` do navegador.
Em `src/services/config.ts`, troque `"http"` por `"mock"` no que quiser simular:

```ts
export const dataSource = {
  users: "http", projects: "http", boards: "http",
  taskGroups: "http", tasks: "http", subtasks: "http",
};
```

Com `users` em mock, o login e o cadastro mostram o aviso "Dados simulados". Com colunas ou
cards em mock, o quadro mostra "Quadro com dados simulados".

## Primeiro acesso

1. Abra `http://localhost:5173` e clique em **Cadastre-se**.
2. Preencha nome de usuário, e-mail e senha. A conta é criada na API e você já entra.
3. Para entrar depois, digite o mesmo e-mail na tela de login.
4. Para testar membros, crie uma segunda conta e adicione-a ao projeto pelo e-mail.

## Arquitetura

### Stack

| Parte | Tecnologia |
|---|---|
| Base | Vite 8 + React 19 + TypeScript (strict) |
| Rotas | React Router (rotas internas atrás de `ProtectedRoute`) |
| HTTP | Axios, numa instância única (`src/services/api.ts`) |
| Estilo | Tailwind CSS 4 + componentes próprios em `src/components/ui` |
| Estado | Context API para a sessão; hooks locais para o resto (`useBoard` no quadro) |
| Arrastar cards | API nativa de arrastar e soltar do navegador (sem biblioteca) |
| Ícones | lucide-react |

### Pastas

```
src/
├── components/
│   ├── kanban/      # Board, Column, TaskCard, TaskModal, Checklist
│   ├── layout/      # AppLayout, AuthLayout, Sidebar
│   ├── projects/    # ProjectCard, BoardCard, BoardsSection, MembersSection, ...
│   └── ui/          # Button, Input, Select, Modal, Avatar, Badge, ActionsMenu, ...
├── contexts/        # AuthContext (sessão do login simulado)
├── hooks/           # useAuth, useBoard
├── lib/             # validação, datas, cores, tons das etiquetas
├── pages/           # uma por rota
├── routes/          # AppRoutes, ProtectedRoute, PublicOnlyRoute
├── services/
│   ├── api.ts                # axios + header X-User-Id + erros normalizados
│   ├── config.ts             # escolhe http ou mock por domínio
│   ├── <dominio>Service.ts   # interface (o que dá para fazer)
│   ├── http/                 # implementação que chama a API
│   └── mock/                 # implementação com localStorage
└── types/           # user, project, board, taskGroup, task, subtask, appError
```

### Camada de dados (a regra mais importante)

Componentes **nunca** chamam o axios direto. Cada domínio (users, projects, boards,
taskGroups, tasks, subtasks) tem três arquivos:

1. uma **interface** em `src/services/<dominio>Service.ts`, que lista as funções;
2. uma implementação **http** em `src/services/http/`, que chama a API;
3. uma implementação **mock** em `src/services/mock/`, que guarda no `localStorage` no
   mesmo formato da API.

`src/services/config.ts` escolhe qual das duas usar. Quando o backend ganha um endpoint,
basta trocar `"mock"` por `"http"`; nenhum componente muda.

```
Tela (ex.: MembersSection)
  └─► projectsService.addMember(...)      ← interface
        └─► config.ts: "http" ou "mock"
              ├─► http/projects.ts  → axios → API (porta 8080)
              └─► mock/projects.ts  → localStorage
```

### Sessão e rotas

- O cadastro chama `POST /api/v1/users` e guarda `{ id, username, email }` no
  `localStorage` (chave `ifp:session`). **A senha nunca é salva.**
- O interceptor de `api.ts` lê essa sessão e põe o header `X-User-Id` em toda requisição.
- Ao abrir o app, o `AuthContext` confere se o usuário salvo ainda existe na API. Se não
  existir (404 ou 401), a sessão é apagada e o usuário volta para o login.
- `ProtectedRoute` manda para `/login` quem não está logado; `PublicOnlyRoute` manda para
  `/dashboard` quem já está.

### Erros

A API tem formatos de erro diferentes. O interceptor de `api.ts` transforma todos em
`{ message, status?, fieldErrors? }` (`src/types/appError.ts`), com mensagens em português
por código HTTP. As telas só mostram `getErrorMessage(err)`.

### Permissões por papel

| Ação | OWNER | ADMIN | MEMBER | VIEWER |
|---|:-:|:-:|:-:|:-:|
| Renomear e arquivar projeto | ✅ | ✅ | | |
| Excluir projeto | ✅ | | | |
| Quadros e colunas (criar, editar, excluir) | ✅ | ✅ | | |
| Gerenciar membros | ✅ | ✅ | | |
| Cards e checklist (criar, editar, mover, arquivar) | ✅ | ✅ | ✅ | |
| Ver tudo | ✅ | ✅ | ✅ | ✅ |

A tela esconde o que o papel não permite (`canEdit` e `canEditTasks` em
`src/types/project.ts`). O backend só confere permissão em projetos e no DELETE de
quadro, então a regra dos cards existe só no front.

## Decisões técnicas

- **Uma fonte de verdade no quadro.** A API devolve as colunas já com os cards dentro.
  O hook `useBoard` guarda só essa lista, em vez de manter colunas e cards separados.
- **Mover card é otimista.** O card muda de lugar na hora; se a API falhar, volta para
  onde estava e aparece o erro. Depois de mover, o quadro recarrega para pegar as
  posições renumeradas pela API.
- **Arrastar nativo + "Mover para...".** Evita uma biblioteca a mais. O select no modal
  é a alternativa para quem usa teclado.
- **Adicionar membro pelo e-mail.** A API pede o id do usuário. A tela busca o usuário
  pelo e-mail (`/users/search`) e só depois adiciona.
- **Cor do projeto e do quadro pelo id.** A API não tem cor de projeto, e todo quadro
  novo vem com o mesmo cinza. A cor sai de um cálculo sobre o id, então o mesmo item
  tem sempre a mesma cor, sem salvar nada (`src/lib/colors.ts`).
- **Nomes da API traduzidos num lugar só.** As subtarefas vêm com campos em português
  (`texto`, `posicao`, `status`). Só `http/subtasks.ts` conhece esses nomes; o resto do
  código usa `text`, `position` e `done`.
- **Componentes de UI próprios e simples.** `Select` é um `<select>` nativo estilizado, e
  `ActionsMenu` (⋮) fecha com clique fora e Esc. São fáceis de explicar e acessíveis
  por padrão.

## Limitações conhecidas

### Da API

Detalhes e datas dos testes em [`docs/api.md`](docs/api.md), seção "Lacunas".

| Limitação | Efeito na tela |
|---|---|
| Não existe login | Login **simulado**: busca o e-mail; a senha não é conferida |
| Sem foto de perfil | Avatar com as iniciais; o botão "Alterar foto" fica desativado |
| Projeto sem descrição e sem contagem de tarefas | Esses campos do protótipo não aparecem |
| `PUT /task` trata `null` como "manter" | Descrição, responsável e prazo podem ser trocados, mas não apagados (o modal avisa) |
| `PATCH` de papel aceita `OWNER` | Deixaria dois donos; a tela só oferece Administrador, Membro e Visualizador |
| A listagem de colunas não traz as subtarefas | O indicador "2/3" faz uma chamada por card |
| Não existe desarquivar coluna | Coluna arquivada some do quadro de vez |
| Duplicar quadro copia também as colunas arquivadas | Elas aparecem ativas na cópia (bug do backend) |
| `PATCH`/`DELETE` de subtarefa inexistente responde 200 | O checklist recarrega da API depois de cada ação |
| Sem "esqueci a senha" | O link fica desativado |

### Do frontend

- **Sem testes automatizados.** O Vitest não está configurado; os fluxos foram testados à
  mão com o [roteiro abaixo](#roteiro-de-testes-dos-fluxos).
- **Aviso de dados simulados incompleto.** Só o login/cadastro e o quadro mostram o aviso
  quando estão em mock; Dashboard, Perfil e Membros ainda não.
- **Sem tema escuro.** As variáveis de cor existem em `index.css`, mas não há botão para
  trocar.
- **Não dá para escolher a cor do quadro**, embora a API aceite (`PATCH /boards/{id}`).
- **Não implementado, para manter simples:** transferir a posse do projeto e editar o texto
  de um item do checklist (as rotas existem).

## Roteiro de testes dos fluxos

Teste manual dos fluxos para a entrega. Precisa do backend rodando e de duas contas.

**Conta e perfil**

- [ ] Cadastro com dados inválidos mostra o erro de cada campo (usuário 3–10, senha 4–8)
- [ ] Cadastro com e-mail já usado mostra "Nome de usuário ou e-mail já cadastrado."
- [ ] Login com e-mail não cadastrado mostra "E-mail não cadastrado."
- [ ] Recarregar a página mantém o login; "Sair" volta para `/login`
- [ ] Perfil: editar nome e e-mail; trocar a senha com a senha atual errada mostra o erro

**Projetos**

- [ ] Criar projeto (nome 3–100), buscar pelo nome, renomear pelo menu ⋮
- [ ] Arquivar: some do Dashboard e aparece em Projetos; restaurar traz de volta
- [ ] "Excluir" só aparece para o dono

**Membros**

- [ ] Adicionar a segunda conta pelo e-mail; e-mail sem cadastro mostra o erro
- [ ] Trocar o papel e remover pelo menu ⋮; o dono não tem menu
- [ ] Entrar com a segunda conta como Visualizador: nenhum botão de criar ou editar aparece

**Quadros e colunas**

- [ ] Criar quadro (nome 3–30) e duplicar; excluir pede confirmação
- [ ] Criar, renomear, mover para os lados, arquivar e excluir coluna

**Cards e checklist**

- [ ] Criar card pelo "+" da coluna; título vazio ou curto e prazo no passado são recusados
- [ ] Editar o card; a mudança aparece no quadro
- [ ] Arrastar para outra coluna e reordenar na mesma coluna; recarregar mantém a ordem
- [ ] "Mover para..." no modal
- [ ] Arquivar com confirmação: o card some e o contador da coluna diminui
- [ ] Checklist: adicionar (Enter ou botão), marcar e apagar; o card mostra "2/3"

**Geral**

- [ ] Com o backend desligado, as telas mostram "Não foi possível conectar ao servidor."
- [ ] No celular (390 px): o menu lateral abre e fecha; o quadro rola coluna por coluna;
      o modal cabe na tela
- [ ] Navegar só com Tab: todo botão e link mostra o anel de foco; Esc fecha modal e menu

## Histórico das sprints

| Sprint | Foco | Principais entregas |
|---|---|---|
| 1 | Fundação | Vite + React + TS, Tailwind, rotas, layout com menu lateral, cadastro/login simulados, `ProtectedRoute` |
| 2 | Usuários e projetos | Integração de users e projects com a API, `X-User-Id`, Dashboard, Perfil, projetos arquivados, erros normalizados |
| 3 | Projeto e colunas | Tela do projeto com abas, quadros (criar, duplicar, excluir), quadro Kanban com colunas |
| 4 | Cards | Criar, editar, arquivar e mover cards (arrastar e "Mover para..."), modal único |
| 5 | Versão integrada | Listar e gerenciar membros, responsável no card, checklist com indicador, tudo em `"http"` |
| 6 | Entrega final | Visual alinhado ao protótipo, componentes de UI, responsividade, foco de teclado, este README |

Os commits seguem a mesma divisão (`git log --oneline`).

## Convenções

- **Commits** pequenos no formato `feat(kanban): ...`, `fix(api): ...`, `docs(api): ...`.
- **Idioma:** textos da interface em português; código (variáveis, funções) em inglês.
- **Componentes** funcionais, um por arquivo, nome em PascalCase, props tipadas com `type`.
- **Sem `any`.** Tipos de domínio em `src/types/`.
- **Validação no cliente** igual às regras do backend: usuário 3–10, senha 4–8,
  projeto 3–100, quadro e coluna 3–30, título do card 3–100.
- **Antes de subir:** `npm run build` e `npm run lint` sem erros.

## Documentos de referência

- [`docs/requisitos.md`](docs/requisitos.md): escopo, telas e sprints pedidos pelo professor
- [`docs/api.md`](docs/api.md): rotas da API, formatos e lacunas conhecidas
- [`docs/telas.png`](docs/telas.png): protótipo das 10 telas
