# Especificação Técnica — Sorvo

**Status:** rascunho para validação  
**Versão:** 0.4  
**Nome do aplicativo:** Sorvo  
**Plataformas:** iOS e Android  
**Documento de origem:** `projeto-app-hidratacao.md`

## 1. Objetivo

Construir um aplicativo móvel offline-first para registrar o consumo de água,
acompanhar uma meta diária e emitir lembretes locais. O MVP funciona sem contas,
backend, internet ou integração com plataformas de saúde.

O produto não deve diagnosticar, tratar ou substituir orientação profissional.
A meta exibida é uma estimativa configurável pelo usuário.

## 2. Escopo

### 2.1 MVP

- onboarding com unidade de medida, peso e sexo opcionais, meta sugerida e janela ativa;
- definição e edição manual da meta diária;
- registro de água em um toque;
- volumes favoritos configuráveis;
- edição e exclusão de registros;
- progresso do dia e histórico dos últimos sete dias;
- lembretes locais dentro de uma janela configurável;
- funcionamento integral sem conta ou internet;
- configurações de privacidade e notificações.

### 2.2 Fora do MVP

- conta, backend e sincronização entre dispositivos;
- clima e geolocalização;
- widgets;
- gamificação;
- ingestão de outras bebidas;
- recomendações clínicas;
- assinatura, anúncios e pagamentos;
- leitura contínua de atividade em segundo plano;
- relatórios mensais ou avançados.
- integração com Apple Health, HealthKit ou Google Health Connect;
- importação ou exportação automática de dados de saúde.

## 3. Premissas e decisões iniciais

| Tema | Decisão inicial |
|---|---|
| Framework | Expo + React Native + TypeScript |
| Runtime | Expo Go durante desenvolvimento; development builds para validação final |
| Arquitetura RN | Nova Arquitetura |
| Persistência | `expo-sqlite` |
| Navegação | Expo Router |
| Notificações | `expo-notifications`, somente locais no MVP |
| Estado de UI | Estado local e hooks; evitar store global sem necessidade comprovada |
| Dados remotos | Nenhum no MVP |
| Fonte de dados | Banco local do aplicativo |
| Unidades internas | Mililitros e UTC/offset explícito |
| Idioma inicial | Português do Brasil, com estrutura preparada para tradução |

Integrações com plataformas de saúde não fazem parte desta versão da arquitetura.
Se forem retomadas, exigirão uma especificação e uma prova de conceito próprias.

## 4. Requisitos funcionais

### RF-01 — Primeiro acesso

O aplicativo deve solicitar apenas os dados necessários para montar a experiência
inicial:

- unidade preferida (`ml` ou `fl oz`);
- meta manual ou peso para cálculo de uma sugestão;
- sexo opcional (`mulher`, `homem` ou `prefiro não informar`);
- horário inicial e final para lembretes;
- volumes favoritos.

A permissão de notificações deve ser solicitada em contexto, depois de uma
explicação, e não automaticamente ao iniciar o aplicativo.

### RF-02 — Meta diária

- O usuário pode aceitar uma sugestão ou informar uma meta manual.
- A meta pode ser alterada a qualquer momento.
- Cada dia armazena uma cópia da meta aplicada naquele dia.
- Mudanças posteriores não alteram relatórios passados.
- A interface identifica a meta como estimativa, não prescrição.

Para o primeiro MVP, a sugestão inicial será calculada em duas etapas:

```text
meta_base_ml = peso_kg * 35

se sexo = mulher:
  meta_ajustada_ml = meta_base_ml * 0,93
senão:
  meta_ajustada_ml = meta_base_ml

meta_sugerida_ml = arredondar meta_ajustada_ml para o múltiplo de 50 ml mais próximo
```

O ajuste de 7% é aplicado somente quando a pessoa seleciona `mulher`. Para
`homem`, `prefiro não informar` ou ausência de resposta, a meta permanece igual
à base calculada pelo peso. Alterar peso ou sexo recalcula a sugestão, mas não
substitui automaticamente uma meta que o usuário tenha editado manualmente.

Restrições provisórias:

- peso aceito: 30 a 250 kg;
- meta editável: 500 a 6.000 ml;
- arredondamento da sugestão: múltiplo de 50 ml mais próximo;
- valores fora desses intervalos exigem correção;
- sem ajustes automáticos por idade, atividade ou clima até validação da regra.

O percentual e os limites são heurísticas de produto que precisam de validação
especializada antes do lançamento. Eles não representam recomendações médicas.

### RF-03 — Registro de consumo

- Registrar um volume favorito com um toque.
- Permitir volume personalizado.
- Usar o instante atual por padrão.
- Permitir informar um horário anterior.
- Permitir editar e excluir um registro.
- Impedir volume menor ou igual a zero.
- Confirmar volumes acima de 2.000 ml em um único registro.
- Atualizar imediatamente progresso, histórico e plano de lembretes.

### RF-04 — Progresso diário

O aplicativo deve exibir:

- total consumido;
- meta do dia;
- percentual, sem limitar internamente a 100%;
- quantidade restante, nunca negativa na interface;
- lista cronológica dos registros;
- estado de meta atingida.

O dia é delimitado pela meia-noite no fuso local vigente. Registros guardam o
instante em UTC e o offset observado para preservar o contexto em viagens e
mudanças de horário.

### RF-05 — Histórico

- Mostrar sete dias, incluindo o dia atual.
- Exibir consumido e meta de cada dia.
- Representar dias sem registros como dias sem consumo registrado.
- Permitir abrir os registros de um dia.

### RF-06 — Lembretes

- O usuário define início, fim e habilitação.
- O aplicativo não agenda alertas fora da janela ativa.
- Ao registrar, editar ou excluir consumo, os lembretes futuros são recalculados.
- Ao abrir o aplicativo em um novo dia, o plano é recalculado.
- Lembretes são cancelados quando a meta é atingida.
- O usuário pode pausar lembretes até o próximo dia.

Algoritmo inicial:

1. Dividir a meta proporcionalmente pelo tempo já transcorrido na janela ativa.
2. Calcular `defasagem = esperado_ate_agora - consumido_ate_agora`.
3. Se a defasagem for menor ou igual a zero, usar intervalo padrão de 120 minutos.
4. Se a defasagem for positiva e menor que 20% da meta, usar 90 minutos.
5. Se for igual ou maior que 20%, usar 60 minutos.
6. Nunca agendar com intervalo inferior a 60 minutos no MVP.
7. Agendar novamente apenas os próximos eventos necessários, respeitando os
   limites do sistema operacional.

O algoritmo não depende de execução contínua em segundo plano. A precisão dos
alertas está sujeita às políticas de bateria e notificação do sistema operacional.

## 5. Requisitos não funcionais

### RNF-01 — Privacidade

- Dados permanecem no aparelho no MVP.
- Não incluir SDK de anúncios ou analytics antes de decisão explícita.
- Não registrar peso, consumo ou estado de permissão em logs de produção.
- Coletar somente permissões usadas por uma funcionalidade visível.
- Disponibilizar política de privacidade antes da publicação.
- Oferecer exclusão de todos os dados locais.

### RNF-02 — Segurança

- Usar consultas parametrizadas no SQLite.
- Não armazenar segredos de API no bundle.
- Não persistir dados sensíveis em AsyncStorage sem justificativa.
- Avaliar SQLCipher antes do lançamento, considerando impacto operacional e
  modelo de ameaça.

### RNF-03 — Acessibilidade

- Compatibilidade com VoiceOver e TalkBack.
- Alvos de toque de no mínimo 44 × 44 pontos lógicos.
- Texto compatível com escala de fonte do sistema.
- Informação nunca comunicada apenas por cor.
- Contraste conforme WCAG AA sempre que aplicável.

### RNF-04 — Desempenho

- Registro local refletido na UI em até 200 ms em aparelho de referência.
- Home interativa em até 2 segundos após inicialização quente.
- Consultas da semana sem carregar todo o histórico em memória.

### RNF-05 — Confiabilidade

- Migrações de banco transacionais.
- Registro de consumo não depende de rede ou serviço externo.
- Falha ao agendar notificações deve ser comunicada sem perder dados.

## 6. Arquitetura

```text
Apresentação
  ├── Rotas e telas
  ├── Componentes
  └── View models/hooks
          │
Aplicação │
  ├── Registrar consumo
  ├── Calcular progresso
  └── Planejar lembretes
          │
Domínio   │
  ├── Entidades e tipos
  ├── Regras de meta
  └── Políticas de lembrete
          │
Infraestrutura
  ├── SQLite
  └── Notificações
```

Dependências apontam para dentro: domínio não importa Expo, React Native, SQLite
ou APIs nativas. Integrações implementam contratos definidos pela aplicação.

Estrutura sugerida:

```text
src/
  app/
  components/
  features/
    onboarding/
    hydration/
    history/
    reminders/
    settings/
  domain/
  infrastructure/
    database/
    notifications/
  shared/
tests/
```

## 7. Modelo de dados

### `settings`

| Campo | Tipo | Observação |
|---|---|---|
| `id` | INTEGER | sempre 1 |
| `locale` | TEXT | ex.: `pt-BR` |
| `unit` | TEXT | `ml` ou `fl_oz` |
| `weight_kg` | REAL NULL | dado opcional |
| `sex` | TEXT NULL | `woman`, `man` ou `prefer_not_to_say` |
| `default_goal_ml` | INTEGER | meta padrão |
| `onboarding_completed_at` | TEXT NULL | ISO 8601 |
| `created_at` | TEXT | ISO 8601 UTC |
| `updated_at` | TEXT | ISO 8601 UTC |

### `hydration_entries`

| Campo | Tipo | Observação |
|---|---|---|
| `id` | TEXT | UUID |
| `volume_ml` | INTEGER | maior que zero |
| `consumed_at` | TEXT | ISO 8601 UTC |
| `timezone_offset_minutes` | INTEGER | offset no registro |
| `created_at` | TEXT | ISO 8601 UTC |
| `updated_at` | TEXT | ISO 8601 UTC |

Índice: `consumed_at`.

### `daily_goals`

| Campo | Tipo | Observação |
|---|---|---|
| `local_date` | TEXT | chave `YYYY-MM-DD` |
| `goal_ml` | INTEGER | snapshot do dia |
| `calculation_method` | TEXT | `manual` ou `weight_v1` |
| `calculation_input` | TEXT NULL | JSON versionado, sem necessidade de consulta |
| `created_at` | TEXT | ISO 8601 UTC |
| `updated_at` | TEXT | ISO 8601 UTC |

### `favorite_volumes`

| Campo | Tipo | Observação |
|---|---|---|
| `id` | TEXT | UUID |
| `volume_ml` | INTEGER | maior que zero |
| `position` | INTEGER | ordem na home |

### `reminder_settings`

| Campo | Tipo | Observação |
|---|---|---|
| `id` | INTEGER | sempre 1 |
| `enabled` | INTEGER | booleano SQLite |
| `start_minute` | INTEGER | minutos desde 00:00 |
| `end_minute` | INTEGER | minutos desde 00:00 |
| `paused_until` | TEXT NULL | ISO 8601 |
| `last_scheduled_at` | TEXT NULL | ISO 8601 UTC |

### `scheduled_notifications`

| Campo | Tipo | Observação |
|---|---|---|
| `id` | TEXT | UUID local |
| `platform_id` | TEXT | ID retornado pelo SO |
| `scheduled_for` | TEXT | ISO 8601 UTC |
| `status` | TEXT | `scheduled`, `cancelled`, `delivered_unknown` |

## 8. Contratos principais

```ts
type HydrationEntry = {
  id: string;
  volumeMl: number;
  consumedAt: string;
  timezoneOffsetMinutes: number;
};

interface HydrationRepository {
  create(entry: HydrationEntry): Promise<void>;
  update(entry: HydrationEntry): Promise<void>;
  remove(id: string): Promise<void>;
  listByLocalDate(localDate: string): Promise<HydrationEntry[]>;
  sumByDateRange(from: string, to: string): Promise<Array<{
    localDate: string;
    totalMl: number;
  }>>;
}

interface NotificationScheduler {
  requestPermission(): Promise<boolean>;
  replaceSchedule(instants: string[]): Promise<void>;
  cancelAll(): Promise<void>;
}
```

## 9. Fluxos críticos

### Registro de água

```text
Toque no volume
  → validar volume
  → gravar no SQLite
  → atualizar progresso
  → recalcular notificações
```

### Inicialização

```text
Abrir banco
  → executar migrações
  → carregar configurações
  → criar snapshot da meta se for um novo dia
  → reconciliar notificações
  → abrir onboarding ou home
```

### Alteração ou exclusão

```text
Alterar ou excluir registro local
  → persistir a operação no SQLite
  → atualizar progresso e alertas
```

## 10. Tratamento de erros

- Erros esperados devem usar códigos de domínio, não textos das bibliotecas.
- Erro de notificação mantém as configurações e oferece tentativa posterior.
- Corrupção ou falha de migração bloqueia escrita e apresenta recuperação segura.
- Mensagens ao usuário devem explicar a ação possível, sem detalhes internos.

Categorias iniciais:

```text
VALIDATION_ERROR
DATABASE_ERROR
NOTIFICATION_PERMISSION_DENIED
NOTIFICATION_SCHEDULE_FAILED
```

## 11. Testes

### Unitários

- cálculo, ajuste por sexo, arredondamento e limites da meta;
- conversão entre `ml` e `fl oz`;
- delimitação do dia por fuso;
- percentual e quantidade restante;
- política de lembretes;
- validação dos registros;

### Integração

- migrations e consultas SQLite;
- criação, edição e exclusão de registros;
- snapshots de metas;
- substituição do agendamento de notificações.

### End-to-end

- completar onboarding;
- registrar e desfazer consumo;
- mudar meta;
- consultar histórico;
- negar a permissão de notificações e continuar usando o aplicativo;
- restaurar o app após reinício.

### Dispositivos reais

- notificações com app em primeiro plano, segundo plano e encerrado;
- mudança de fuso e virada do dia;
- revogação de permissões nas configurações do sistema.

## 12. Observabilidade

No MVP, logs são locais e removidos ou reduzidos em builds de produção. Se
analytics ou crash reporting forem introduzidos, devem passar por revisão de
privacidade e nunca incluir:

- peso;
- volumes ou horários individuais;
- localização;
- conteúdo de permissões associado a uma identidade.

Eventos de produto futuramente aceitáveis, de forma agregada e consentida:

- onboarding concluído;
- registro criado;
- lembrete habilitado;
- retorno diário.

## 13. Critérios de aceite do MVP

O MVP estará tecnicamente pronto quando:

- todos os fluxos essenciais funcionarem offline;
- fechar e reabrir o app não perder registros;
- registros puderem ser editados e excluídos;
- histórico respeitar meta e fuso de cada dia;
- lembretes respeitarem janela, pausa e meta atingida;
- negar a permissão de notificações não impedir o registro e o histórico;
- testes unitários das regras de domínio estiverem passando;
- política de privacidade e declarações das lojas estiverem preparadas;
- acessibilidade básica tiver sido verificada com leitores de tela.

## 14. Plano de implementação

1. Fixar versões do Expo, React Native e bibliotecas compatíveis.
2. Criar projeto, lint, formatação, testes e pipeline de verificação.
3. Implementar schema, migrações e repositórios SQLite.
4. Implementar domínio de meta, progresso e lembretes.
5. Construir onboarding e home com registro rápido.
6. Construir histórico e configurações.
7. Implementar notificações locais.
8. Executar testes em dispositivos, acessibilidade e preparação das lojas.

## 15. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Fórmula interpretada como prescrição | Alto | linguagem de estimativa, edição manual e validação especializada |
| Alertas bloqueados pelo SO | Médio | explicar permissão e recalcular quando o app abrir |
| Mudança de fuso altera o histórico | Médio | UTC, offset original e testes específicos |
| Escopo excessivo | Alto | retirar clima, widget e atividade adaptativa do MVP |

## 16. Decisões pendentes

As seguintes decisões precisam de validação do responsável pelo produto:

1. País e idioma do primeiro lançamento.
2. Versões mínimas de iOS e Android.
3. Se a fórmula de 35 ml/kg e o ajuste de 7% serão mantidos após revisão especializada.
4. Se peso será solicitado no onboarding ou somente quando o usuário pedir sugestão.
5. Necessidade de criptografia do banco local.
6. Métrica principal de sucesso e duração do beta.

## 17. Entregáveis anteriores ao desenvolvimento completo

- respostas às decisões pendentes;
- wireframes dos fluxos essenciais;
- matriz da permissão de notificações por plataforma;
- registro de decisões de arquitetura;
- backlog dividido em histórias com critérios de aceite.
- validação de disponibilidade de `Sorvo` nas lojas, domínios e registros de marca aplicáveis.
