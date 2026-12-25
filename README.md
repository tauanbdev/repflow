<p align="center">
  <img src="assets/icon.png" width="112" alt="RepFlow icon" />
</p>

<h1 align="center">RepFlow</h1>

<p align="center">
  Aplicativo de treino offline-first para Android, iOS e Web — fichas, séries, carga,
  descanso, diário com fotos e progresso, sem conta e sem nuvem.
</p>

<p align="center">
  <em>Offline-first workout tracker for Android, iOS and Web — plans, sets, load,
  rest timer, photo journal and progress, with no account and no cloud.</em>
</p>

## Sobre o projeto

O RepFlow é um projeto pessoal de portfólio, na versão **1.3.1**, construído com
React Native + Expo e TypeScript. Todos os dados ficam no aparelho: no mobile em
SQLite local e na Web em `localStorage`. A versão Android nem pede permissão de
internet.

## Funcionalidades

- **Biblioteca de exercícios** — 200 exercícios organizados por grupo muscular e
  equipamento, com imagens de execução, mapa anatômico dos músculos trabalhados,
  nível de dificuldade e dicas de execução.
- **Fichas de treino** — criação e edição de planos, reordenação de exercícios,
  importação/exportação de fichas e sugestão de carga.
- **Treino guiado** — registro de séries, repetições e carga, cronômetro de
  descanso, pausa/retomada e recuperação de treino em andamento.
- **Calendário e diário** — histórico de sessões, fotos do treino e anotações.
- **Progresso** — volume semanal e total, recordes, metas semanais, sequências
  (streaks) e comparativos com períodos anteriores, com exportação em PNG.
- **Perfil e backup** — exportação/importação de backup em JSON (inclusive em
  partes, para diários grandes) e exportação em CSV.
- **Bilíngue** — interface em português (pt-BR) e inglês.
- **Notificações locais** de lembrete de treino.

## Tecnologias

- React Native 0.81 + React 19
- Expo SDK 54 (Expo SQLite, Notifications, Image Picker, File System, Sharing)
- TypeScript (modo estrito)
- React Native Web (versão web / HTML portátil)
- Testes automatizados com o test runner do Node

## Como rodar

Pré-requisitos: Node.js 20+ e npm.

```bash
npm install
npm start          # Expo Go / emulador
npm run android    # build nativo Android
npm run ios        # build nativo iOS (requer macOS + Xcode)
npm run web        # versão web
```

Verificações:

```bash
npm run check      # TypeScript (tsc --noEmit)
npm run lint       # ESLint
npm test           # testes automatizados
```

Versão web em um único arquivo HTML:

```bash
npm run portable
```

## Downloads

O APK Android da versão 1.3.0 fica disponível na aba **Releases** deste
repositório. A versão iOS é gerada a partir deste mesmo código-fonte com Expo
(bundle `com.repflow.training`).

## Estrutura

```text
App.tsx          # navegação e estado global
src/             # telas (Home, Train, Plans, Library, Journal, Progress, Profile)
src/catalog.ts   # catálogo de exercícios
src/domain.ts    # regras de domínio (sessões, estatísticas, metas)
storage.ts       # persistência SQLite (mobile)
storage.web.ts   # persistência localStorage (web)
assets/          # imagens dos exercícios e identidade visual
tests/           # testes automatizados
scripts/         # utilitários de build/marca
```

## Autor

**Tauan Barbosa** — [GitHub](https://github.com/tauanbdev) ·
[LinkedIn](https://www.linkedin.com/in/tauan-barbosa-ires-2b8149346/) ·
[Behance](https://www.behance.net/TauanBarbosa)

Projeto pessoal de portfólio. Licenças de terceiros estão em `notices/`.
