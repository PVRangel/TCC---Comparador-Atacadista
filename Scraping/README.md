# Serviço de scraping — Comparador Atacadista

O serviço consulta fontes configuradas em `sources.json`, valida o acesso pelo `robots.txt`, extrai os campos configurados por seletores CSS e grava ofertas no MySQL.

## Preparação
1. Crie um ambiente virtual Python.
2. Instale `pip install -r requirements.txt`.
3. Copie `.env.example` para `.env` e informe os dados do MySQL.
4. Configure em `sources.json` a URL de pesquisa com `{query}` e os seletores CSS reais de cada site.
5. Antes de habilitar cada fonte, confira os termos de uso, regras de acesso automatizado e `robots.txt`. Algumas lojas podem usar páginas dinâmicas ou bloquear automação; nesse caso será necessário um adaptador específico.

## Execução
`python scraper.py macarrao --category Massas`

As oito fontes já identificadas estão cadastradas, mas desativadas até que URLs e seletores sejam verificados. O projeto não inventa endereços, seletores, preços ou disponibilidade. A API Angular/.NET consulta as ofertas armazenadas em `product_offers`.
