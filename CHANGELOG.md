# Changelog

Todas as mudanças relevantes do RepFlow. O formato segue, de forma simplificada,
o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o
[versionamento semântico](https://semver.org/lang/pt-BR/).

## [1.3.1] — 2026-12-25

Correções da auditoria completa feita antes da publicação do repositório
(código-fonte, APK e HTML revisados). O APK da Release continua sendo o build
1.3.0; o rebuild com estas correções está no [ROADMAP](ROADMAP.md).

### Corrigido

- Excluir foto, treino ou todos os dados agora apaga fisicamente os arquivos
  de foto do aparelho (antes só a referência era removida); fotos órfãs são
  limpas a cada salvamento e após restauração/recuperação.
- Backup importado com validação endurecida: rejeição de campos extras nos
  objetos principais, tetos para strings e arrays, e validação de favoritos,
  seleção e campos de exercícios personalizados.
- A escrita no armazenamento valida o estado antes de gravar (mobile e web),
  para um estado inválido não travar a abertura seguinte.
- Tela de treino sem sessão ativa mostra mensagem bilíngue e botão de voltar,
  em vez de ficar em branco.
- Data personalizada rejeita dias inexistentes (ex.: 31/02); período inválido
  no progresso não calcula estatísticas sem sentido.
- Filtro de pasta não esvazia mais a lista de fichas silenciosamente;
  "adicionar à ficha" não lista fichas arquivadas.
- Meta por série é validada ao salvar a ficha; campo de carga respeita a
  unidade escolhida (kg/lb).
- Lembretes de treino não cancelam mais o alarme de fim de descanso.
- Arquivo de backup/exportação é apagado do cache após compartilhar; foto do
  diário é gravada de forma atômica no caminho nativo.
- Calculadora de anilhas usa barra padrão de 20 kg / 45 lb conforme a unidade.
- Tabela legada do SQLite é limpa após a migração.

### Adicionado

- `eas.json` para builds reproduzíveis com EAS.
- CI no GitHub Actions (typecheck, lint e testes a cada push).
- Notices completos de terceiros em `notices/`, incluindo atribuição e
  ressalva sobre as imagens do Free Exercise DB.
- 7 novos testes de validação (34 no total).
- Licença MIT e documentação visual (banner, screenshots e GIF em `docs/`).

### Alterado

- Expo atualizado para `~54.0.37` (lock resolve 54.0.38).
- `.gitignore` expandido para proteger chaves de assinatura, builds
  (APK/AAB/IPA) e backups pessoais.

## [1.3.0] — 2026-12-25

Primeira publicação pública.

### Adicionado

- Repositório público com o código-fonte completo (React Native + Expo +
  TypeScript), 200 exercícios com imagens e demonstrações animadas.
- Release com o APK Android arm64 (`RepFlow-1.3.0-arm64.apk`), sem permissão
  de internet: fichas, treino guiado, diário com fotos, progresso e
  backup/restauração, tudo local em SQLite.
- Versão web do mesmo código (React Native Web), inclusive como HTML
  portátil de arquivo único.
- Interface bilíngue (pt-BR e inglês).
