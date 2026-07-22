# Sorvo

Aplicativo móvel offline-first para registrar consumo de água, acompanhar uma
meta diária e receber lembretes locais. Não requer conta, backend ou internet.

## Requisitos

- Node.js 20.19 ou mais recente;
- Bun 1.3 ou mais recente;
- Expo Go compatível ou um emulador/dispositivo configurado.

## Executar

```sh
bun install
bun run start
```

O projeto usa o Expo SDK 54 para permanecer compatível com a versão pública do
Expo Go durante a transição para os SDKs mais recentes.

Use `a` para Android ou leia o QR code em um dispositivo compatível. Para iOS,
é necessário macOS/Xcode ou um dispositivo conectado ao ecossistema Expo.

## Verificações

```sh
bun run typecheck
bun test
```

## Estrutura

- `app/`: rotas e telas com Expo Router;
- `src/domain/`: regras puras de meta, progresso, unidades e horários;
- `src/infrastructure/`: SQLite e notificações locais;
- `src/context/`: estado e casos de uso da aplicação;
- `src/components/`: componentes compartilhados.

## Estado atual

O primeiro corte funcional inclui onboarding, cálculo de meta com ajuste de 7%
para a opção `mulher`, registro rápido, exclusão, progresso diário, histórico de
sete dias, configurações e lembretes locais adaptativos.
