![RepFlow — Offline-first workout tracker: plans, guided sessions, photo journal and progress](docs/banner.png)

# RepFlow — Offline-First Workout Tracker

![React Native](https://img.shields.io/badge/React_Native-0.81-20232A?logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo_SDK-54-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-local-003B57?logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)
![Version](https://img.shields.io/badge/version-1.3.1-blue)
[![CI](https://github.com/tauanbdev/repflow/actions/workflows/ci.yml/badge.svg)](https://github.com/tauanbdev/repflow/actions/workflows/ci.yml)

**[Release APK (Android)](https://github.com/tauanbdev/repflow/releases/tag/v1.3.0)** ·
[Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md)

> Aplicativo de treino offline-first para Android, iOS e Web — fichas, treino
> guiado com séries, carga e descanso, diário com fotos e progresso, sem conta
> e sem nuvem. Todos os dados ficam no aparelho.

*Offline-first workout tracker for Android, iOS and Web — workout plans, guided
sessions with sets, load and rest timer, photo journal and progress, with no
account and no cloud. Everything is stored on the device: SQLite on mobile,
`localStorage` on the web. The Android build does not even request internet
permission.*

Projeto pessoal de portfólio, na versão **1.3.1**, construído com React Native +
Expo e TypeScript. Interface bilíngue (pt-BR e inglês).

## O que ele resolve

- **Quem treina:** monta fichas (ou usa as fichas A, B e C sugeridas), segue o
  treino guiado registrando séries, repetições e carga com cronômetro de
  descanso, consulta a biblioteca de 200 exercícios com imagens de execução e
  mapa anatômico, e acompanha volume, recordes e metas semanais — tudo
  offline, sem cadastro.
- **Quem quer os próprios dados:** histórico, fotos do diário e medidas ficam
  só no aparelho, com backup/restauração em JSON (inclusive em partes, para
  diários grandes), exportação em CSV e exclusão física das fotos ao apagar
  registros.
- **Recrutadores:** um produto completo e instalável (APK na aba Releases),
  com domínio testado, validação estrita de dados importados, CI verde e uma
  auditoria de código documentada antes da publicação — dá para clonar, rodar
  os checks e ler as decisões abaixo sem nenhuma credencial ou serviço
  externo.

## Demonstração visual

Capturas reais da versão web (mesma interface do mobile), com dados de
demonstração. *Real captures from the web build, with demo data.*

| Início · Home | Treino guiado · Guided workout | Biblioteca · Library |
| --- | --- | --- |
| ![Tela inicial com próximo treino](docs/screenshots/home.png) | ![Treino guiado com demonstração HOLO](docs/screenshots/train.png) | ![Biblioteca com 200 exercícios](docs/screenshots/library.png) |
| Próximo treino e meta semanal | Demonstração animada e séries | 200 exercícios com filtros |

| Fichas · Plans | Progresso · Progress | Diário · Journal |
| --- | --- | --- |
| ![Fichas A, B e C](docs/screenshots/plans.png) | ![Evolução com volume semanal](docs/screenshots/progress.png) | ![Diário de treinos](docs/screenshots/journal.png) |
| Planos A, B e C editáveis | Volume, conquistas e distribuição | Histórico por data |

![Workflow demo: início, fichas, treino guiado, descanso, progresso e diário](docs/workflow.gif)

## Funcionalidades

- **Biblioteca de exercícios** — 200 exercícios organizados por grupo muscular
  e equipamento, com imagens de execução, mapa anatômico dos músculos
  trabalhados, nível de dificuldade e dicas de execução.
- **Fichas de treino** — criação e edição de planos, reordenação de
  exercícios, importação/exportação de fichas e sugestão de carga.
- **Treino guiado** — registro de séries, repetições e carga, cronômetro de
  descanso, pausa/retomada e recuperação de treino em andamento.
- **Calendário e diário** — histórico de sessões, fotos do treino e
  anotações.
- **Progresso** — volume semanal e total, recordes, metas semanais,
  sequências (streaks) e comparativos com períodos anteriores, com
  exportação em PNG.
- **Perfil e backup** — exportação/importação de backup em JSON (inclusive em
  partes, para diários grandes) e exportação em CSV.
- **Bilíngue** — interface em português (pt-BR) e inglês.
- **Notificações locais** de lembrete de treino.

## Arquitetura

```mermaid
flowchart LR
  UI[Telas React Native / Web<br/>Home · Train · Plans · Library<br/>Journal · Progress · Profile] --> D[Domínio e validação<br/>src/domain.ts · src/archive.ts]
  D --> A{Adapter de persistência}
  A -->|Mobile| S[(SQLite local<br/>storage.ts)]
  A -->|Web| L[(localStorage<br/>storage.web.ts)]
  D --> B[Backup / restauração JSON<br/>validação estrita na importação]
  UI --> N[Notificações locais<br/>lembretes e fim de descanso]
  C[Catálogo de 200 exercícios<br/>src/catalog.ts + assets/] --> UI
```

O mesmo domínio (sessões, estatísticas, metas, validação de backup) roda nas
três plataformas; só a persistência muda de adapter. Não há backend: o app
não faz chamadas de rede e o Android nem declara a permissão de internet.

## Escolhas de tecnologia

| Camada | Tecnologia | Justificativa |
| --- | --- | --- |
| App | React Native 0.81 + React 19 | Uma base de código para Android, iOS e Web |
| Plataforma | Expo SDK 54 | Build reproduzível (`eas.json`), SQLite, notificações, file system e sharing sem código nativo próprio |
| Linguagem | TypeScript (modo estrito) | Domínio e estado tipados de ponta a ponta |
| Persistência | SQLite (mobile) / `localStorage` (web) | Offline-first de verdade: sem conta, sem nuvem, sem permissão de internet |
| Web | React Native Web + HTML portátil | A versão web roda até como um único arquivo HTML, sem servidor |
| Qualidade | Test runner do Node, ESLint, GitHub Actions | 34 testes de domínio/validação, typecheck e lint no CI a cada push |

## Como rodar

Pré-requisitos: Node.js 20+ e npm.

```bash
git clone https://github.com/tauanbdev/repflow.git
cd repflow
npm install
npm start          # Expo Go / emulador
npm run android    # build nativo Android
npm run ios        # build nativo iOS (requer macOS + Xcode)
npm run web        # versão web
```

Versão web em um único arquivo HTML:

```bash
npm run portable
```

O APK Android da versão 1.3.0 fica disponível na aba
[**Releases**](https://github.com/tauanbdev/repflow/releases/tag/v1.3.0). A
versão iOS é gerada a partir deste mesmo código-fonte com Expo (bundle
`com.repflow.training`); ainda não há IPA publicado.

### Comandos de desenvolvimento

```bash
npm run check      # TypeScript (tsc --noEmit)
npm run lint       # ESLint
npm test           # 34 testes automatizados (test runner do Node)
```

## Verificação

- **Auditoria completa antes de publicar** (25/12/2026): código-fonte inteiro,
  APK e HTML revisados; os bloqueantes e bugs altos encontrados foram
  corrigidos na versão 1.3.1 (ver [CHANGELOG](CHANGELOG.md)).
- **Testes:** 34/34 passando (`npm test`), incluindo validação de backup
  importado, catálogo e regressões de domínio.
- **Typecheck e lint:** `tsc --noEmit` sem erros e ESLint sem avisos.
- **CI verde** no GitHub Actions rodando check, lint e testes a cada push.
- **Catálogo íntegro:** 200 exercícios com IDs únicos, todos com imagem, sem
  arquivo faltando ou órfão.
- **APK verificado:** íntegro e assinado, sem permissão `INTERNET` — apenas
  arm64-v8a (aparelhos Android 32-bit antigos não instalam).

## Estrutura do repositório

```text
App.tsx            # navegação e estado global
src/               # telas (Home, Train, Plans, Library, Journal, Progress, Profile)
src/catalog.ts     # catálogo de 200 exercícios
src/domain.ts      # regras de domínio e validação (sessões, estatísticas, backup)
src/archive.ts     # backup/restauração em partes
storage.ts         # persistência SQLite (mobile)
storage.web.ts     # persistência localStorage (web)
assets/            # imagens dos exercícios e identidade visual
docs/              # banner, screenshots e GIF de demonstração
tests/             # testes automatizados
scripts/           # utilitários de build/marca
notices/           # licenças e atribuições de terceiros
.github/workflows/ # CI (typecheck, lint e testes)
```

## Decisões de engenharia e trade-offs

- **Offline-first sem permissão de internet:** privacidade por construção —
  não há analytics, conta ou sincronização. O custo é não ter backup
  automático na nuvem: o backup é um arquivo JSON que o próprio usuário
  guarda, e o app avisa que ele é texto aberto.
- **SQLite local com recuperação:** escrita transacional e boot que não
  destrói dados — estado inválido cai numa tela de recuperação com
  confirmação explícita, em vez de ser apagado em silêncio.
- **Validação estrita de backup importado:** campos extras, strings gigantes
  e valores fora de faixa são rejeitados, e a escrita valida o estado antes
  de gravar (a leitura estrita não vira armadilha no próximo boot).
- **Excluir apaga de verdade:** remover foto, treino ou todos os dados apaga
  também os arquivos de foto do aparelho, não só a referência.
- **Fotos dos exercícios:** parte das imagens vem do Free Exercise DB, com
  atribuição e ressalva registradas em
  [`notices/free-exercise-db.txt`](notices/free-exercise-db.txt) — os dados do
  projeto são domínio público, mas as imagens não devem ser presumidas como
  tal. As demonstrações animadas (HOLO) são próprias do app.
- **APK 1.3.0 × código 1.3.1:** a Release atual é o build 1.3.0, anterior às
  correções da auditoria; o código já está em 1.3.1 e o rebuild do APK está
  no [roadmap](ROADMAP.md). A Release identifica isso explicitamente.
- **Backup grande em memória:** backup/restauração de diários muito grandes
  ainda processa o arquivo inteiro em RAM (o backup em partes mitiga);
  streaming é item de roadmap.

## Roadmap

Próximos passos — rebuild do APK 1.3.1, streaming de backup grande,
acessibilidade e build iOS — estão detalhados no [ROADMAP.md](ROADMAP.md).

## Licença

MIT para o código original do RepFlow — ver [LICENSE](LICENSE). Licenças e
atribuições de terceiros (Expo, React Native, ícones, fonte, imagens de
exercícios) estão em [`notices/`](notices/).

## Autor

**Tauan Barbosa** — [GitHub](https://github.com/tauanbdev) ·
[LinkedIn](https://www.linkedin.com/in/tauan-barbosa-ires-2b8149346/) ·
[Behance](https://www.behance.net/TauanBarbosa)

Projeto pessoal de portfólio.
