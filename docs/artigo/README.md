# Artigo da POC em LaTeX (Modelo SBC)

Arquivos do artigo científico da Prova de Conceito (POC) do projeto Hornet, em português do Brasil, seguindo o modelo oficial da Sociedade Brasileira de Computação (SBC) para formatação e referências bibliográficas (`sbc.bst`).

## Arquivos nesta pasta

- `main.tex`: texto completo do artigo no modelo SBC, configurado com `\bibliographystyle{sbc}` e tabelas padronizadas com `booktabs` e `tabularx`.
- `referencias.bib`: base BibTeX padronizada para `sbc.bst`, com correspondência exata (1:1) em relação às citações de `main.tex` e todas as fontes verificadas por DOI ou URL oficial.
- `figuras/arquitetura.tex`: diagrama da arquitetura hexagonal leve em TikZ, incluído em `main.tex` via `\input{figuras/arquitetura.tex}`.
- `figuras/apk-final-repouso-na-bateria.png`: captura da versão final do aplicativo em repouso, sem carregador.
- `figuras/apk-final-carga-confirmado-real.png`: captura da versão final do aplicativo sob carga, com throttling confirmado pelo status térmico.

- `v2.1_Observabilidade_Termica.pdf`: PDF compilado no Overleaf a partir de `main.tex`, anexado como versão de referência do artigo.

- `sbc-template.sty` e `sbc.bst`: arquivos oficiais do modelo da SBC, incluídos para que a pasta compile sem depender de um template externo.

## Como compilar no Overleaf

1. Crie um projeto vazio no Overleaf.
2. Confirme em **Menu > Compiler** que o compilador selecionado é **`pdfLaTeX`**.
3. Envie `main.tex`, `referencias.bib`, `sbc-template.sty`, `sbc.bst` e toda a pasta `figuras/`.
4. Compile o documento. O Overleaf executará `pdfLaTeX` e `BibTeX` automaticamente com `\bibliographystyle{sbc}`.
5. Baixe o PDF compilado e, se desejado, salve-o junto aos arquivos da pasta antes do commit final.

## Como compilar localmente (caso tenha TeX Live ou MiKTeX)

```bash
pdflatex main.tex
bibtex main
pdflatex main.tex
pdflatex main.tex
```
