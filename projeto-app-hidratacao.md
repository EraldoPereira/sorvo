# Projeto: Sorvo — App de Lembrete de Hidratação

## 1. Visão geral

Um app multiplataforma (iOS + Android) para lembrar a pessoa de beber água ao longo do dia, com **foco em simplicidade e privacidade** — funcionamento offline, cálculo de meta configurável e relatórios simples e legíveis.

**Público-alvo:** pessoas comuns que querem se hidratar melhor no dia a dia (não um nicho médico ou de atletas).

**Diferencial competitivo:** enquanto parte dos apps do mercado aposta em mascotes e gamificação e outros focam em relatórios densos, este app prioriza **registro rápido, privacidade local e uma interface limpa, sem conta e sem ruído visual.**

---

## 2. Nome

**Sorvo** — remete diretamente ao ato de beber água, é curto e memorável.

Antes da publicação, deve-se validar a disponibilidade do nome nas lojas, em
domínios relevantes e nos registros de marca aplicáveis.

---

## 3. Stack técnica

- **Framework:** React Native + TypeScript
- **Armazenamento:** local no dispositivo (sem backend, sem conta de usuário) — usar AsyncStorage ou, preferencialmente, **WatermelonDB** ou **SQLite** (via `expo-sqlite` ou `react-native-sqlite-storage`) para permitir queries de histórico/relatórios de forma performática
- **Notificações:** `notifee` ou `expo-notifications` para lembretes locais agendados (não precisa de push server, já que tudo é local)
- **Gráficos:** `react-native-svg` + `victory-native` ou `react-native-gifted-charts` (leves, minimalistas)

---

## 4. Cálculo da meta diária de água

Fórmula composta considerando:

1. **Base pelo peso:** ~35ml por kg de peso corporal
2. **Ajuste por sexo:** redução de 7% sobre a meta calculada pelo peso quando a pessoa seleciona `mulher`; para `homem`, `prefiro não informar` ou campo não preenchido, não aplicar ajuste
3. **Ajustes futuros:** atividade física e clima poderão ser considerados em versões posteriores, após validação das regras e da necessidade do produto

> No MVP, a fórmula usa peso e sexo opcionais, permite ajuste manual e não representa recomendação médica. A base de 35 ml/kg e o ajuste de 7% precisam de validação especializada antes do lançamento. Atividade e clima ficam para versões futuras.

---

## 5. Lógica de lembretes (adaptativa)

- O app monitora quanto já foi bebido em relação à meta e ao horário do dia
- Se o usuário está "atrasado" em relação a um ritmo linear esperado (ex: já é 14h e ele bebeu menos de 40% da meta), os lembretes ficam mais frequentes
- Se está em dia, os lembretes seguem um intervalo padrão mais espaçado
- Janela de silêncio configurável (ex: sem notificações durante o sono)
- *(Fica para v2: gatilhos por contexto, como detectar exercício em andamento ou pico de calor.)*

---

## 6. Features do MVP

**Essenciais:**
- Onboarding: unidade, peso e sexo opcionais, meta e horários de lembretes
- Cálculo automático da meta diária
- Registro rápido de consumo (botão de 1 toque com tamanhos de copo customizáveis)
- Lembretes adaptativos com notificações locais
- Tela de histórico com gráfico simples (barra ou linha) por dia/semana
- Widget de tela inicial (bônus, se o tempo permitir)

**Fora do MVP (v2+):**
- Sincronização em nuvem / multi-dispositivo
- Contas de usuário
- Contexto de exercício em tempo real
- Gamificação/mascote
- Registro de outras bebidas (café, chá, suco)
- Monetização (freemium, ads)
- Integração com Apple Health ou Google Health Connect

---

## 7. Identidade visual

- **Paleta:** tons de azul — clean, clínico, confiável (transmite a ideia de dados de saúde, não de "appzinho fofo")
- **Estilo de gráficos:** minimalista, sem poluição visual — foco em legibilidade rápida ("bati minha meta hoje ou não?")
- **Tipografia:** recomendo uma sans-serif neutra (ex: Inter ou System UI) para reforçar a sensação clínica/confiável

---

## 8. Próximos passos sugeridos

1. Wireframes das telas principais (onboarding, home/registro, histórico)
2. Definir estrutura de dados local (schema do SQLite)
3. Setup do projeto React Native + TypeScript
4. Implementar cálculo de meta e persistência local
5. Implementar registro de consumo + notificações
6. Implementar tela de histórico/gráficos
7. Testes de notificações e persistência em dispositivos reais
