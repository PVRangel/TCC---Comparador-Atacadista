# API — Comparador Atacadista

ASP.NET Core Web API (.NET 10) com MySQL Connector/NET.

Endpoints:
- `GET /api/health`
- `GET /api/products` — últimas ofertas coletadas
- `GET /api/products/search?q=leite` — pesquisa por nome, marca ou categoria
- `GET /api/products/{id}` — detalhes de uma oferta

Configure `ConnectionStrings:DefaultConnection` em `appsettings.json` ou use a variável de ambiente `ConnectionStrings__DefaultConnection`. Não compartilhe sua senha do MySQL.
