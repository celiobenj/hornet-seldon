# Artigo da POC em LaTeX (Modelo SBC)

Arquivos do artigo científico da Prova de Conceito (POC) do projeto Hornet, em português do Brasil, seguindo o modelo oficial da Sociedade Brasileira de Computação (SBC) para formatação e referências bibliográficas (`sbc.bst`).

## Arquivos nesta pasta

- `main.tex`: texto completo do artigo no modelo SBC, configurado com `\bibliographystyle{sbc}` e tabelas padronizadas com `booktabs` e `tabularx`.
- `referencias.bib`: base BibTeX padronizada para `sbc.bst`, com correspondência exata (1:1) em relação às citações de `main.tex` e todas as fontes verificadas por DOI ou URL oficial.
- `figuras/arquitetura.tex`: diagrama da arquitetura hexagonal leve em TikZ, incluído em `main.tex` via `\input{figuras/arquitetura.tex}`.
- `figuras/apk-final-repouso-carregando.png`: captura da versão final do aplicativo em repouso carregando.
- `figuras/apk-final-demo-confirmado.png`: captura da versão final do aplicativo em modo demonstração com throttling confirmado.

Os arquivos `sbc-template.sty` e `sbc.bst` oficiais da SBC fazem parte do template padrão da SBC no Overleaf.

## Como compilar no Overleaf

1. Crie um projeto no Overleaf a partir do template oficial de artigos da SBC (que já inclui `sbc-template.sty` e `sbc.bst`).
2. Confirme em **Menu > Compiler** que o compilador selecionado é **`pdfLaTeX`**.
3. Envie `main.tex`, `referencias.bib` e toda a pasta `figuras/` substituindo o arquivo principal do template.
4. Compile o documento. O Overleaf executará `pdfLaTeX` e `BibTeX` automaticamente com `\bibliographystyle{sbc}`.
5. Baixe o PDF compilado e, se desejado, salve-o junto aos arquivos da pasta antes do commit final.

## Como compilar localmente (caso tenha TeX Live ou MiKTeX)

```bash
pdflatex main.tex
bibtex main
pdflatex main.tex
pdflatex main.tex
```
