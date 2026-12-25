# Contribuindo com o RepFlow

Obrigado pelo interesse! O RepFlow é um projeto pessoal de portfólio, mas
correções, sugestões e relatos de bug são bem-vindos via issues e pull
requests.

## Rodando localmente

Pré-requisitos: Node.js 20+ e npm.

```bash
git clone https://github.com/tauanbdev/repflow.git
cd repflow
npm install
npm start          # Expo Go / emulador
npm run web        # versão web no navegador
```

## Antes de abrir um PR

Rode as três verificações — são as mesmas do CI:

```bash
npm run check      # TypeScript (tsc --noEmit), sem erros
npm run lint       # ESLint, sem avisos
npm test           # 34 testes (test runner do Node), todos passando
```

- Mudanças de domínio/validação (`src/domain.ts`, `src/archive.ts`) devem vir
  com teste novo ou ajustado em `tests/`.
- Não commite builds (`*.apk`, `*.ipa`), chaves de assinatura, `.env` nem
  backups pessoais (`RepFlow*.json`) — o `.gitignore` já cobre isso, mas
  confira o `git status` antes de commitar.
- Textos de interface são bilíngues: toda string nova precisa de versão
  pt-BR e em inglês, no padrão já usado nas telas.
- Assets de terceiros novos precisam de notice correspondente em `notices/`.

## Convenções de commit

Mensagens curtas no estilo Conventional Commits, em inglês, como no histórico
do repositório:

```text
feat: add exercise library imagery (group 0)
fix: validate imported backup fields
docs: add MIT license
test: add RepFlow validation and regression suites
ci: run typecheck, lint and tests on push
```

Tipos usados: `feat`, `fix`, `docs`, `test`, `chore`, `ci`, `refactor`.

## Relatando bugs

Abra uma issue com: plataforma (Android/iOS/Web), versão do app, passos para
reproduzir e o que você esperava que acontecesse. Como o app é offline e sem
conta, nenhum dado pessoal é necessário para investigar — não anexe seu
backup JSON (ele contém seu histórico e fotos).
