# Comparador Atacadista

Projeto acadêmico de plataforma web para pesquisa e comparação de preços de produtos de atacado.

## Estrutura
- `FrontEnd/`: Angular 21 — HOME, pesquisa, comparação, categorias, detalhes, login e favoritos; tema claro/escuro.
- `Backend/ComparadorAtacadistaAPI/`: ASP.NET Core Web API (.NET 10) — endpoints de pesquisa/listagem/detalhes e conexão MySQL.
- `Banco_de_Dados/comparador_atacadista.sql`: estrutura e carga inicial de categorias, fornecedores e palavras-chave.
- `Scraping/`: serviço Python configurável para coletar ofertas e gravar no MySQL.

## 1. Banco de dados
1. Abra o MySQL Workbench.
2. Execute `Banco_de_Dados/comparador_atacadista.sql`.
3. Configure a senha do MySQL em `Backend/ComparadorAtacadistaAPI/appsettings.json` ou, preferencialmente, pela variável de ambiente `ConnectionStrings__DefaultConnection`.

## 2. Backend .NET
No terminal, dentro de `Backend/ComparadorAtacadistaAPI`:
```bash
dotnet restore
dotnet run --launch-profile http
```
A API fica em `http://localhost:5000`. Teste `http://localhost:5000/api/health`.

Antes de iniciar, defina a chave de assinatura JWT (mínimo de 32 caracteres). Ela não deve ser gravada no `appsettings.json`:
```bash
# Windows PowerShell
$env:Jwt__Key = "troque-por-uma-chave-longa-e-secreta-com-32-caracteres-ou-mais"
# macOS/Linux
export Jwt__Key="troque-por-uma-chave-longa-e-secreta-com-32-caracteres-ou-mais"
```
Sem essa variável, a API não inicia.

Endpoints de autenticação e favoritos: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `GET|POST|DELETE /api/favorites`. Os dois últimos exigem o cabeçalho `Authorization: Bearer <token>`.

## 3. Frontend Angular
No terminal, dentro de `FrontEnd`:
```bash
npm install
npm start
```
Abra `http://localhost:4200`. O proxy em `proxy.conf.json` encaminha `/api` para o backend local.

## 4. Scraping Python
No terminal, dentro de `Scraping`:
```bash
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env
```
Edite `.env` com a conexão MySQL. Depois configure URLs de pesquisa e seletores CSS reais em `sources.json` e habilite somente fontes cuja política de acesso e termos permitam coleta automatizada. Execute, por exemplo:
```bash
python scraper.py macarrao --category Massas
```

## Observações importantes
- A interface tem dados demonstrativos identificados como demonstração para permitir visualizar os cards enquanto o banco ainda não recebeu coletas reais.
- Os oito fornecedores previamente definidos estão cadastrados no banco e em `sources.json`; os conectores de scraping estão desativados até que seus endereços, seletores e regras de acesso sejam verificados. Não foram inventados preços nem disponibilidade.
- A comparação agrupa ofertas pelo nome cadastrado. Para comparações comerciais rigorosas, será necessário padronizar marca, peso/volume e unidade de medida e revisar correspondências de produtos.
- A tela de detalhes é independente da comparação e apresenta os dados da oferta selecionada.
- Login e cadastro usam JWT com senhas protegidas por BCrypt. Os favoritos são salvos por usuário no MySQL. A tela de favoritos exige login.
- Os dados demonstrativos do Angular só aparecem em modo de desenvolvimento (`ng serve`) quando a API não responde, com aviso visível. Em produção, a falha é mostrada como erro.
- O backend exige .NET 10 e acesso a um MySQL local. O ambiente em que este ZIP foi preparado não tinha o SDK .NET instalado, então não foi possível executar `dotnet build` aqui.

---

# Documentação de requisitos e modelagem

> Esta seção documenta os requisitos, casos de uso e estruturas identificados para o projeto. As funcionalidades indicadas como não implementadas ou previstas não devem ser consideradas disponíveis na versão atual.

## 5. Requisitos funcionais

### 5.1 Requisitos funcionais identificados no código

| Cód. | Requisito | Onde está |
|---|---|---|
| RF01 | Pesquisar ofertas por nome, marca ou categoria (máx. 100 resultados). | `GET /api/products/search`, tela `/pesquisa` |
| RF02 | Listar as ofertas coletadas mais recentes. | `GET /api/products` |
| RF03 | Comparar preços agrupando por produto + marca + embalagem, ordenando do menor ao maior e destacando o menor preço. | `comparisonGroups`, tela `/comparacao` |
| RF04 | Navegar por 10 categorias e filtrar a pesquisa por elas. | Tela `/categorias` |
| RF05 | Ver detalhes de uma oferta (preço, embalagem, preço unitário, disponibilidade, data da coleta e fornecedor). | `GET /api/products/{id}`, `/produto/:id` |
| RF06 | Acessar a oferta no site do fornecedor. | Link `productUrl` |
| RF07 | Cadastrar usuário (nome de 2 a 160 caracteres, e-mail válido e único, senha de 8 a 72 caracteres). | `POST /api/auth/register` |
| RF08 | Autenticar (login) e encerrar sessão (logout). | `POST /api/auth/login`, `AuthService` |
| RF09 | Recuperar o usuário logado ao reabrir a página. | `GET /api/auth/me` |
| RF10 | Favoritar e desfavoritar produto (exige login; redireciona ao login se anônimo). | `POST/DELETE /api/favorites/{id}` |
| RF11 | Listar favoritos do usuário. | `GET /api/favorites`, `/favoritos` |
| RF12 | Alternar tema claro/escuro. | `Navigation` |
| RF13 | Coletar ofertas por palavra-chave e categoria nas fontes configuradas (8 fornecedores). | `scraper.py`, `sources.json` |
| RF14 | Calcular preço unitário (R$/kg ou R$/L) a partir da embalagem. | `save_offer` |
| RF15 | Manter histórico de preços: preço igual só atualiza a data; preço diferente cria nova oferta. | `save_offer` |
| RF16 | Cadastrar automaticamente produto e fornecedor novos durante a coleta. | `save_offer` |
| RF17 | Exibir dados demonstrativos sinalizados, só em desenvolvimento e se a API falhar. | `ProductService` |

### 5.2 Previsto, mas não implementado

- As tabelas `keywords` e `scrape_runs` existem no banco, mas nenhum código as usa (nem o scraper nem a API).
- Os oito conectores de scraping estão desativados (`enabled: false`), sem URL de pesquisa e sem seletores configurados.
- Não há exibição do histórico de preços, ordenação, filtros adicionais, paginação nem perfil de administrador.
- A interface do frontend possui telas de login e favoritos; a autenticação e a persistência de favoritos são descritas na seção de observações do projeto. O README do frontend foi atualizado para não indicar essas funções como pendentes.

## 6. Requisitos não funcionais

- **Segurança:** senhas com BCrypt; JWT (HS256, expira em 120 min); chave `Jwt__Key` obrigatória por variável de ambiente (mínimo de 32 bytes), caso contrário a API não inicia; CORS restrito a `localhost:4200`; SQL parametrizado; endpoints de favoritos protegidos por `[Authorize]`; mensagem de login genérica ("e-mail ou senha inválidos").
- **Legalidade e ética da coleta:** o scraper consulta o `robots.txt` e bloqueia a coleta se não conseguir verificar a permissão; usa User-Agent identificado, espera 2 segundos entre fontes e só roda em fontes habilitadas manualmente.
- **Integridade dos dados:** chaves estrangeiras, `UNIQUE` para e-mail e favorito por usuário/produto, e nenhum preço fictício no banco.
- **Confiabilidade:** erros de banco retornam HTTP 503 com mensagem tratada, e o frontend exibe mensagens de erro amigáveis.
- **Usabilidade:** tema claro/escuro, cards que viram para mostrar informações complementares e textos de apoio ("compare apenas embalagens equivalentes").
- **Desempenho:** índices em nome, marca, produto/data e fornecedor; limite de 100 registros por consulta.
- **Manutenibilidade e configurabilidade:** separação em quatro módulos (frontend, API, banco e scraper); fontes e seletores configuráveis em `sources.json`; conexões por variáveis de ambiente.
- **Tecnologia:** Angular 21 (com SSR), ASP.NET Core .NET 10, MySQL 8 e Python.
- **Testabilidade:** ponto de atenção do projeto. Há apenas um `app.spec.ts` mínimo, e o `dotnet build` não foi executado no ambiente de preparação do ZIP.

## 7. Casos de uso

### 7.1 Atores

- **Visitante (anônimo):** pessoa que acessa a plataforma sem autenticação.
- **Usuário cadastrado:** usuário autenticado, que herda os casos de uso do visitante.
- **Operador da coleta:** pessoa que executa o script de coleta (ator inferido pelo funcionamento do sistema).
- **Site do fornecedor:** sistema externo consultado pelo scraper.

### 7.2 Casos de uso identificados

| Cód. | Caso de uso | Ator |
|---|---|---|
| UC01 | Pesquisar produtos. | Visitante |
| UC02 | Comparar preços entre fornecedores. | Visitante |
| UC03 | Navegar por categorias. | Visitante |
| UC04 | Consultar detalhes da oferta (inclui acessar o site do fornecedor). | Visitante |
| UC05 | Alternar tema. | Visitante |
| UC06 | Cadastrar-se. | Visitante |
| UC07 | Entrar / sair. | Visitante, Usuário |
| UC08 | Favoritar / remover favorito. | Usuário |
| UC09 | Consultar favoritos. | Usuário |
| UC10 | Coletar ofertas (inclui verificar `robots.txt`, extrair dados, calcular preço unitário e gravar a oferta). | Operador, Site do fornecedor |

**Relações entre casos de uso:**
- UC08 e UC09 exigem UC07 (autenticação).
- UC04 pode ser iniciado a partir de UC01 e UC02.

## 8. Modelo de classes

### 8.1 Domínio (derivado do banco de dados)

- **`Category`** (`id`, `name`): uma categoria relaciona-se a N `Product` e N `Keyword`.
- **`Supplier`** (`id`, `name`, `websiteUrl`, `active`): um fornecedor relaciona-se a N `ProductOffer` e N `ScrapeRun`.
- **`Product`** (`id`, `name`, `brand`, `imageUrl`, `normalizedName`, `createdAt`): pertence a uma `Category` e possui N `ProductOffer`.
- **`ProductOffer`** (`id`, `price`, `packageQuantity`, `unitPrice`, `availability`, `productUrl`, `collectedAt`, `sourceReference`): relaciona um `Product` a um `Supplier`.
- **`Keyword`** (`id`, `keyword`, `active`): pode pertencer a zero ou uma `Category`.
- **`ScrapeRun`** (`id`, `startedAt`, `finishedAt`, `status`, `productsFound`, `message`): pertence a um `Supplier`.
- **`User`** (`id`, `name`, `email`, `passwordHash`, `createdAt`): um usuário possui N `Favorite`.
- **`Favorite`** (`id`, `createdAt`): classe associativa entre `User` e `Product`, única por par usuário/produto.

### 8.2 Backend (.NET)

- **Controllers:** `AuthController`, `ProductsController`, `FavoritesController`.
- **Serviços:** `TokenService` e utilitário `CurrentUser`.
- **DTOs:** `ProductOffer` (achatado: produto + fornecedor + categoria), `RegisterRequest`, `LoginRequest`, `UserDto`, `AuthResponse`, `FavoriteDto`.
- **Acesso a dados:** não há camada de repositório nem entidades mapeadas; os controllers acessam o MySQL diretamente com SQL.

### 8.3 Frontend (Angular)

- **Serviços:** `AuthService`, `ProductService`, `FavoriteService`, `authInterceptor`.
- **Componentes:** `StorePage` (concentra seis telas), `Intro`, `Navigation`.
- **Interfaces:** `ProductOffer`, `AuthUser`, `FavoriteItem`.

> **Observação importante sobre favoritos:** os favoritos são associados a `Product`, enquanto a pesquisa e a tela de detalhes trabalham com `ProductOffer`. Uma oferta representa a ocorrência comercial de um produto em determinado fornecedor; o favorito referencia o produto do catálogo.

