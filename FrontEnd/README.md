# FrontEnd — Comparador Atacadista

Aplicação Angular 21.

## Executar no Windows (PowerShell)
```powershell
npm.cmd install
npm.cmd start
```
Se o comando `npm` for bloqueado pela política de execução do PowerShell, use `npm.cmd` como acima.

A aplicação abre em `http://localhost:4200` e usa `proxy.conf.json` para encaminhar `/api` a `http://localhost:5000`.

## Rotas
- `/` — HOME aprovada
- `/pesquisa` — busca por palavras-chave e cards 3D
- `/comparacao` — ofertas agrupadas por produto e fornecedor
- `/categorias` — categorias de produtos
- `/produto/:id` — detalhes de uma oferta
- `/login` — cadastro e autenticação de usuários
- `/favoritos` — favoritos persistidos por usuário (requer autenticação)

O tema pode ser alternado no cabeçalho. Os dois lados do flip card usam o mesmo fundo; somente o conteúdo complementar aparece no verso.
