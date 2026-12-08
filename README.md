# Observabilidade Térmica e Classificação Determinística de Thermal Throttling em Android sem Root

Site estático de apresentação do artigo técnico **v2.1** (UEA, Residência Tecnológica SELDON, Trilha A, Inteligência Artificial), publicado em [https://celiobenj.github.io/hornet-seldon](https://celiobenj.github.io/hornet-seldon).

## Versão de origem

- **Repositório:** [https://github.com/celiobenj/hornet-seldon](https://github.com/celiobenj/hornet-seldon)
- **Versão do artigo:** `v2.1` (`docs/artigo/main.tex` e `docs/artigo/referencias.bib`)
- **Branch lida:** `feature/docs-artigo`
- **Commit SHA lido:** `794a686f8253cc4f60dc569111423c41aa54c3cc`
- **PDF compilado no site:** `public/v2.1_Observabilidade_Termica.pdf` (copiado de `docs/artigo/v2.1_Observabilidade_Termica.pdf`)

## Stack e estrutura

- **Next.js** (App Router) com **TypeScript** e exportação estática (`output: 'export'`)
- CSS próprio com variáveis da paleta clara (`src/styles/tokens.css` e `src/styles/globals.css`)
- Fontes empacotadas localmente via `@fontsource/inter` e `@fontsource/jetbrains-mono` (sem CDN)
- Conteúdo separado dos componentes em `src/content/sections.ts`, `src/content/referencias.ts`, `src/content/artigo.ts`, `src/content/fatos.ts`, `src/content/serieSintetica.ts` e `src/content/sessaoReal.ts`
- PDF e capturas reais/demonstração em `public/`:
  - `public/v2.1_Observabilidade_Termica.pdf`
  - `public/images/apk-final-repouso-na-bateria.png` (captura real da interface final no Samsung Galaxy S25 Ultra, repouso sem carregador)
  - `public/images/apk-final-carga-confirmado-real.png` (captura real da interface final no Samsung Galaxy S25 Ultra, carga sem carregador)
  - `public/images/apk-final-demo-aquecendo.png` (modo demonstração, simulação do estado Aquecendo)
  - `public/images/apk-final-demo-provavel.png` (modo demonstração, simulação do estado Throttling provável)
  - `public/images/apk-final-demo-graficos.png` (modo demonstração, simulação de gráficos e controles)

## Como instalar e rodar localmente

Pré-requisitos: Node.js 22+ e npm.

```bash
npm install
npm run dev
```

Em desenvolvimento local, o site abre na raiz (`http://localhost:3000`).

## Como gerar o build estático para GitHub Pages

```bash
npm run typecheck
npm run build:pages
```

O script `scripts/build-pages.mjs` ativa `GITHUB_PAGES=true` e `NEXT_PUBLIC_BASE_PATH=/hornet-seldon`, gera os arquivos estáticos em `out/` com `basePath` e `assetPrefix` configurados para `/hornet-seldon` e garante a presença de `out/.nojekyll`.

Para testar localmente a pasta `out/` exatamente sob o subcaminho `/hornet-seldon`:

```bash
node -e "
const http = require('http');
const fs = require('fs');
const path = require('path');
const outDir = path.resolve('out');
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (!urlPath.startsWith('/hornet-seldon')) { res.writeHead(404); res.end('Fora do basePath'); return; }
  const rel = urlPath.slice('/hornet-seldon'.length) || '/';
  let filePath = path.join(outDir, rel);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
  if (!fs.existsSync(filePath)) { res.writeHead(404); res.end('Nao encontrado'); return; }
  res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}).listen(4173, () => console.log('Teste em http://localhost:4173/hornet-seldon/'));
"
```

## Publicação no GitHub Pages (branch `slide`)

Esta branch (`slide`) é órfã e contém apenas o site estático, sem alterar `develop`, `main` nem `feature/docs-artigo`. O workflow `.github/workflows/deploy-pages.yml` faz o build e o deploy automático a cada push na branch `slide`.

Configuração necessária uma única vez no repositório do GitHub:

1. Em **Settings > Pages > Build and deployment > Source**, selecione **GitHub Actions**.
2. Em **Settings > Environments > github-pages > Deployment branches and tags**, adicione a regra permitindo a branch `slide`.

## Origem dos dados exibidos (12 seções)

| Seção do site | Conteúdo principal | Origem na branch `feature/docs-artigo` |
|---|---|---|
| 1. Início (`abertura`) | Título do artigo v2.1, autores, afiliação UEA/SELDON, resumo, download do PDF, destaques e capturas | `docs/artigo/main.tex` (Cabeçalho e Resumo) e `docs/artigo/figuras/` |
| 2. Introdução (`introducao`) | Problema térmico, lacuna de ferramentas, questão de pesquisa, hipóteses H1 a H5 e 3 contribuições | `docs/artigo/main.tex` (Seção 1) |
| 3. Trabalhos relacionados (`relacionados`) | 4 abordagens acadêmicas, panorama complementar e Tabela 1 cruzada | `docs/artigo/main.tex` (Seção 2, Tabela 1) |
| 4. Solução (`solucao`) | Arquitetura hexagonal (`app` e `core`), detector `z-score`, Tabela 2 (7 regras) e sinais ausentes | `docs/artigo/main.tex` (Seção 3, Figura 1, Equação 1, Tabela 2) |
| 5. Método de avaliação (`metodo`) | Tabela 3 (4 etapas), Referências A, B e C, detectores comparativos e nota de circularidade | `docs/artigo/main.tex` (Seção 4, Tabela 3) |
| 6. Implementação (`implementacao`) | Stack Kotlin/Compose/JUnit 4/Java 17, fontes Android, capturas da Figura 2, Tabela 4 e 227 testes | `docs/artigo/main.tex` (Seção 5, Figura 2, Tabela 4) |
| 7. Resultados (`resultados`) | Análise por hipótese (H1 a H5), Tabela 5, sessão de 27 min (S24 FE), Tabela 6 (7 linhas) e Tabela 7 | `docs/artigo/main.tex` (Seção 6.1 a 6.4, Tabelas 5, 6 e 7) |
| 8. Limitações (`validade`) | 4 dimensões de ameaças à validade (amostragem, referência, condições/parâmetros e bibliografia) | `docs/artigo/main.tex` (Seção 6.5) |
| 9. Conclusão (`conclusao`) | Resposta por hipótese (H1 a H5) e 4 frentes de trabalhos futuros | `docs/artigo/main.tex` (Seção 7) |
| 10. Uso de IA (`uso-de-ia`) | Declaração de uso de modelos de linguagem e ausência de ML embarcado no aplicativo | `docs/artigo/main.tex` (Declaração de Uso de IA) |
| 11. Equipe (`equipe`) | 5 autores na ordem oficial do artigo, afiliação UEA/SELDON, papéis e PRs | `docs/artigo/main.tex` (Autores) e histórico de PRs |
| 12. Referências (`referencias`) | 35 referências bibliográficas com links DOI/URL verificados e ressalvas | `docs/artigo/referencias.bib` |
