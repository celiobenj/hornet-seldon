# Hornet: site de apresentação

Site estático de apresentação da prova de conceito da equipe **Hornet** (Trilha A, Inteligência Artificial, SELDON Missão 01), publicado em [https://celiobenj.github.io/hornet-seldon](https://celiobenj.github.io/hornet-seldon).

## Versão de origem do repositório

- **Repositório:** [https://github.com/celiobenj/hornet-seldon](https://github.com/celiobenj/hornet-seldon)
- **Branch lida:** `develop` (a `main` ainda contém apenas a fase 1 e não possui a tag `v2.0.0`)
- **Commit SHA lido:** `a5f08474a3b6d111b9e61c4a72fd939ccedbd6c1` (`04/12/2026`, `Merge pull request #94 from celiobenj/feature/docs-readme-final`)

## Stack e estrutura

- **Next.js** (App Router) com **TypeScript** e exportação estática (`output: 'export'`)
- CSS próprio com variáveis da paleta clara do aplicativo (`src/styles/tokens.css` e `src/styles/globals.css`)
- Fontes empacotadas localmente via `@fontsource/inter` e `@fontsource/jetbrains-mono` (sem CDN)
- Conteúdo separado dos componentes em `src/content/fatos.ts` e `src/content/sections.ts`
- Capturas reais extraídas de `develop` em `public/images/`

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
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml' };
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

Esta branch (`slide`) é órfã e contém apenas o site estático, sem alterar `develop` nem `main`. O workflow `.github/workflows/deploy-pages.yml` faz o build e o deploy automático a cada push na branch `slide`.

Configuração necessária uma única vez no repositório do GitHub:

1. Em **Settings > Pages > Build and deployment > Source**, selecione **GitHub Actions**.
2. Em **Settings > Environments > github-pages > Deployment branches and tags**, adicione a regra permitindo a branch `slide`.

## Origem dos dados exibidos

| Bloco do site | Dados principais | Arquivo de origem na branch `develop` |
|---|---|---|
| Abertura e visão geral | 4 sinais a cada 5 s, 5 estados, 7 regras | `README.md` e `docs/classificador-throttling.md` |
| Paleta de cores e estados | Fundo `#F1F5F9`, cartões `#FFFFFF`, texto `#0F172A`, vermelho `#B91C1C`, cores dos 5 estados | `app/src/main/java/dev/hornet/observability/ui/theme/Color.kt`, `Theme.kt` e `TelaMultiSinal.kt` |
| Problema, arquitetura e decisões | 3 camadas, `ADR-001`, `ADR-002`, `D-16`, `D-20`, `D-24` | `docs/arquitetura.md`, `docs/escopo.md`, `docs/decisoes/ADR-001.md` e `docs/decisoes/ADR-002.md` |
| Pesquisa e vereditos H1 a H7 | Vereditos consolidados e posicionamento frente a outras soluções | `docs/pesquisa/sintese-estado-da-arte.md` e `docs/pesquisa/README.md` |
| Sinais do Android | Bateria, `cpufreq`, plano B (`Process.getElapsedCpuTime()`) e `PowerManager` | `docs/validacao/frequencia-e-status-termico.md`, `docs/validacao/uso-cpu.md` e `docs/evidencias/telemetria-aparelho.md` |
| Métrica sintética | Semente 42, 200 leituras, 100% recall e 2,70% de falsos positivos | `docs/evidencias/metrica-sintetica.md` |
| Aplicativo e capturas | Imagens reais do APK final e sessão real de carga | `docs/evidencias/app/` |
| Testes automatizados e manuais | 227 testes (111 `core`, 116 `app`, 0 falhas em 04/12/2026), CT-42 a CT-48 | `docs/evidencias/ci-e-testes.md` e `docs/testes.md` |
| Validação V1 no aparelho | Sessão real de 27 min (324 amostras), aparelho a confirmar, limitações | `docs/validacao/avaliacao-poc.md` |
| Próximos passos (IA e bateria) | Coleta rotulada, modelo leve comparado à linha de base, SoH e RUL | `docs/pesquisa/sintese-estado-da-arte.md` e `docs/pesquisa/R5-vida-util-bateria.md` |
| Equipe e PRs | Integrantes, funções, resumos e links de PR | `README.md` |
