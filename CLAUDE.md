# app-dentista — Atlas da face

Contexto do produto: ver [PRODUCT.md](PRODUCT.md).

## Estrutura
- Raiz: versão web original (Three.js) — `index.html`, `app.js`, `anatomy.js`, `data.js`, `home.js`, `notes.js`, `styles.css`.
  Servidor local: configuração `atlas` em `.claude/launch.json` (porta 5173).
- Branch `app-expo`: app em Expo (React Native) na pasta `mobile/`, com o motor 3D portado para expo-gl.

## Graphify (MCP via HTTP)
O servidor Graphify está configurado em `.mcp.json` com transporte HTTP
(`https://api.graphify.com/mcp?repo=DiogoBruno06/app-dentista`). Na primeira vez é preciso autorizar (OAuth) pelo `/mcp`.

Fluxo de trabalho — use o Graphify **antes** de editar código:
1. `recall` com os arquivos/símbolos que vai mexer, para pegar decisões já tomadas.
2. Para entender o código: `graphify_find` (onde está definido), `query_graph` (como algo funciona),
   `graphify_callers` / `graphify_node` (quem chama), `graphify_file_neighbors` (dependências de um arquivo).
3. Antes de mudar algo: `graphify_impact` (com `include_risk=true`) e `graphify_tests_for`.
4. Compare o `commitSha` do resultado com `git rev-parse HEAD`; se for diferente, leia os arquivos alterados desde então.
5. Decisões duráveis (regras, armadilhas, convenções) vão para a memória com `remember`.

Use busca de texto (grep) só para strings literais, valores de configuração e arquivos não indexados.

## Convenções
- Idioma: pt-BR em textos, commits e comentários.
- Animações mínimas (filosofia Emil Kowalski) — ver skills em `.claude/skills/`.
