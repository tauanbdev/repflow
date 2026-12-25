# Roadmap do RepFlow

Estado atual: código em **1.3.1** (correções da auditoria de 25/12/2026),
Release pública com o APK **1.3.0**. Os itens abaixo vêm principalmente dos
pontos identificados na auditoria e ainda não tratados.

## Próximo

- [ ] **Rebuild do APK 1.3.1** com as correções da auditoria e nova Release,
      substituindo o build 1.3.0 como download principal.
- [ ] **Build iOS** a partir do mesmo código (bundle `com.repflow.training`)
      e, se viável, distribuição para teste.

## Robustez de dados

- [ ] **Streaming de backup/restauração** para diários grandes, sem processar
      o arquivo inteiro em memória (hoje há parse duplo; o backup em partes
      mitiga, mas não é o caminho principal).
- [ ] Ordenação defensiva do histórico importado (backup fora de ordem não
      deve quebrar streak, medalhas e comparativos).
- [ ] Comparativo "vs. período anterior" apenas entre períodos completos.
- [ ] Web: `navigator.storage.persist()` e tratamento de quota para o
      espelho de recuperação não sumir em silêncio.

## Experiência e acessibilidade

- [ ] **Varredura de acessibilidade**: labels em todos os botões, estado
      selecionado no calendário, modal de foto com `accessibilityViewIsModal`
      e tamanhos de texto maiores que o atual (×1,1).
- [ ] Performance da animação HOLO (hoje ~25 fps recalculando SVG) e
      virtualização das listas longas.
- [ ] Textos pontuais ainda não traduzidos e formatação de números conforme
      o idioma/unidade escolhidos (kg/lb) em medalhas e exportações.
- [ ] Faixas de validação para medidas do perfil (altura, braço, cintura,
      peso).

## Qualidade e distribuição

- [ ] Rodar os testes E2E (Playwright, em `tests/`) de forma reproduzível a
      partir do repositório, idealmente no CI.
- [ ] ESLint cobrindo `tests/` e `scripts/`, com
      `react-hooks/exhaustive-deps`.
- [ ] Avaliar build Android universal (hoje o APK é só arm64-v8a; aparelhos
      32-bit antigos não instalam).
- [ ] Revisar a origem/licença das fotos de exercícios do Free Exercise DB
      (atribuição e ressalva já estão em `notices/`); substituir por
      ilustrações próprias se necessário.

## Fora de escopo (por decisão)

- Conta de usuário, sincronização em nuvem e analytics: o RepFlow é
  offline-first por construção, e o Android nem pede permissão de internet.
