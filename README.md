# 📦 HardwareCatalog

Aplicativo mobile e web de **catálogo de hardware** com cálculo dinâmico de preços em BRL, built with **Expo**, **React Native**, **Supabase** e **TanStack Query**. Ideal para lojas de informática que importam produtos e precisam de precificação automática baseada na cotação do dólar, margem de entrega e margem de lucro.

---

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Tech Stack](#tech-stack)
- [Arquitetura do Projeto](#arquitetura-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Configuração](#instalação-e-configuração)
- [Configuração do Supabase](#configuração-do-supabase)
- [Scripts Disponíveis](#scripts-disponíveis)
- [Fórmula de Precificação](#fórmula-de-precificação)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Componentes Principais](#componentes-principais)
- [Hooks Customizados](#hooks-customizados)
- [Tipagem (TypeScript)](#tipagem-typescript)
- [Modo Offline](#modo-offline)
- [Build e Deploy](#build-e-deploy)
- [Licença](#licença)

---

## Visão Geral

O **HardwareCatalog** é um app cross-platform (Android, iOS e Web) que permite:

- Visualizar um catálogo de peças de hardware (processadores, placas de vídeo, memórias, etc.)
- Calcular automaticamente o preço final em **Reais (BRL)** a partir do preço base em **Dólares (USD)**
- Ajustar a cotação do dólar em tempo real diretamente no app
- Funcionar **offline** com dados em cache persistente

---

## Funcionalidades

| Funcionalidade                | Descrição                                                                  |
| ----------------------------- | -------------------------------------------------------------------------- |
| **Catálogo de Produtos**      | Lista de produtos com nome, categoria, status de estoque e preço calculado |
| **Cálculo Dinâmico de Preço** | Conversão USD → BRL com margens de entrega e lucro configuráveis           |
| **Editor de Cotação**         | Atualização rápida da cotação do dólar com optimistic update               |
| **Busca Local**               | Filtro de produtos por nome ou categoria                                   |
| **Pull-to-Refresh**           | Atualização dos dados com gesto de arrastar para baixo                     |
| **Modo Offline**              | Cache local via AsyncStorage com indicador visual de offline               |
| **Dark Mode**                 | Suporte automático a tema claro/escuro                                     |
| **Tela de Configurações**     | Visualização das margens ativas e exemplo de cálculo                       |

---

## Tech Stack

| Tecnologia                                                                  | Papel                                               |
| --------------------------------------------------------------------------- | --------------------------------------------------- |
| [Expo SDK 54](https://expo.dev)                                             | Framework e toolchain React Native                  |
| [Expo Router v6](https://docs.expo.dev/router/introduction/)                | Roteamento baseado em arquivos (file-based routing) |
| [React Native 0.81](https://reactnative.dev)                                | UI nativa cross-platform                            |
| [TypeScript 5.9](https://www.typescriptlang.org)                            | Tipagem estática                                    |
| [Supabase](https://supabase.com)                                            | Backend-as-a-Service (PostgreSQL + API REST)        |
| [TanStack Query v5](https://tanstack.com/query)                             | Gerenciamento de estado do servidor + cache         |
| [NativeWind v4](https://www.nativewind.dev)                                 | Tailwind CSS para React Native                      |
| [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | Persistência local (cache offline)                  |

---

## Arquitetura do Projeto

```
┌─────────────┐     REST API      ┌──────────────┐
│  Expo App   │ ◄──────────────►  │   Supabase   │
│ (RN + Web)  │                   │ (PostgreSQL)  │
└──────┬──────┘                   └──────────────┘
       │
       │  TanStack Query
       │  + AsyncStorage Persister
       │
┌──────▼──────┐
│ Cache Local │  ◄── Offline First
│(AsyncStorage)│
└─────────────┘
```

O fluxo de dados segue a estratégia **Offline First**:

1. O app faz fetch dos dados do Supabase via TanStack Query
2. Os dados são armazenados em cache no AsyncStorage (persiste entre sessões)
3. Se offline, os dados do cache são exibidos com um banner informativo
4. Ao reconectar, o app faz refetch automático

---

## Pré-requisitos

- **Node.js** ≥ 18
- **npm** ou **yarn**
- **Expo CLI** (`npx expo`)
- Conta no [Supabase](https://supabase.com) (plano gratuito é suficiente)
- (Opcional) **Android Studio** ou **Xcode** para emuladores nativos

---

## Instalação e Configuração

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/hardware-catalog.git
cd hardware-catalog/my-app
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Copie o arquivo de exemplo e preencha com suas credenciais do Supabase:

```bash
cp .env.example .env
```

Edite o `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://SEU_PROJECT_ID.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=SUA_ANON_KEY_AQUI
```

> As credenciais estão em **Supabase Dashboard → Settings → API**.

### 4. Configure o banco de dados

Execute o schema SQL no Supabase (ver seção abaixo).

### 5. Inicie o app

```bash
npx expo start
```

---

## Configuração do Supabase

### Criando as tabelas

Acesse o **SQL Editor** no painel do Supabase e execute o conteúdo do arquivo [`supabase-schema.sql`](supabase-schema.sql). Ele irá criar:

| Tabela            | Descrição                                                      |
| ----------------- | -------------------------------------------------------------- |
| `global_settings` | Linha única com `usd_rate`, `delivery_margin`, `profit_margin` |
| `categories`      | Categorias de hardware (Processador, Placa de Vídeo, etc.)     |
| `products`        | Produtos com `base_price_usd` e referência à categoria         |

### Row Level Security (RLS)

O schema já configura RLS com:

- **Leitura pública** em todas as tabelas
- **Escrita** em `global_settings` (para atualizar a cotação do dólar)

> ⚠️ Em produção, restrinja as policies de escrita para usuários autenticados/admin.

### Dados de exemplo

O schema inclui dados iniciais:

- 8 categorias de hardware
- 4 produtos de exemplo (Ryzen 7 5800X, RTX 4060 Ti, Kingston Fury 32GB, Fonte Corsair 750W)

---

## Scripts Disponíveis

| Comando           | Descrição                                 |
| ----------------- | ----------------------------------------- |
| `npm start`       | Inicia o servidor de desenvolvimento Expo |
| `npm run android` | Abre no emulador/dispositivo Android      |
| `npm run ios`     | Abre no simulador/dispositivo iOS         |
| `npm run web`     | Abre no navegador                         |

---

## Fórmula de Precificação

O cálculo de preço final segue a fórmula:

```
Custo BRL       = base_price_usd × usd_rate
Com Entrega BRL = Custo BRL × (1 + delivery_margin)
Preço Final BRL = Com Entrega BRL × (1 + profit_margin)
```

### Exemplo

Para um produto de **$100.00 USD** com:

- `usd_rate` = 5.42
- `delivery_margin` = 20%
- `profit_margin` = 20%

| Etapa                 | Valor         |
| --------------------- | ------------- |
| Custo BRL             | R$ 542,00     |
| + Entrega (20%)       | R$ 650,40     |
| **Preço Final** (20%) | **R$ 780,48** |

---

## Estrutura de Pastas

```
my-app/
├── app/                        # Rotas (Expo Router - file-based)
│   ├── _layout.tsx             # Layout raiz (providers, tema, navegação)
│   ├── modal.tsx               # Tela modal
│   ├── +not-found.tsx          # Tela 404
│   └── (tabs)/                 # Grupo de abas
│       ├── _layout.tsx         # Layout das tabs (Catálogo + Configurações)
│       ├── index.tsx           # Tab 1 — Catálogo de Produtos
│       └── two.tsx             # Tab 2 — Configurações
│
├── components/                 # Componentes reutilizáveis
│   ├── ProductCard.tsx         # Card de produto com preço dinâmico
│   ├── RateEditor.tsx          # Editor inline da cotação USD
│   ├── SearchBar.tsx           # Barra de busca
│   ├── StateViews.tsx          # Loading, Error, Empty, Offline banners
│   ├── Themed.tsx              # Componentes com suporte a tema
│   └── ...
│
├── hooks/                      # Custom hooks
│   ├── useProducts.ts          # Busca produtos do Supabase
│   └── useSettings.ts          # Lê/atualiza configurações globais
│
├── lib/                        # Utilitários e configuração
│   ├── supabase.ts             # Cliente Supabase tipado
│   ├── query-client.ts         # TanStack Query + persistência offline
│   └── price.ts                # Funções de cálculo e formatação de preço
│
├── types/                      # Tipos TypeScript
│   └── database.ts             # Interfaces do banco (Settings, Product, etc.)
│
├── constants/                  # Constantes
│   └── Colors.ts               # Paleta de cores (light/dark)
│
├── assets/                     # Recursos estáticos
│   ├── fonts/                  # Fontes customizadas (SpaceMono)
│   └── images/                 # Ícones e splash screen
│
├── .env.example                # Template de variáveis de ambiente
├── supabase-schema.sql         # Schema SQL para configurar o banco
├── app.json                    # Configuração do Expo
├── eas.json                    # Configuração do EAS Build
├── tailwind.config.js          # Configuração do Tailwind/NativeWind
├── tsconfig.json               # Configuração do TypeScript
└── package.json                # Dependências e scripts
```

---

## Componentes Principais

### `ProductCard`

Card memoizado que exibe informações de um produto com cálculo de preço em tempo real. Mostra:

- Ícone e nome da categoria
- Nome do produto
- Badge de estoque (Em estoque / Indisponível)
- Preço base em USD e preço final em BRL
- Breakdown detalhado (custo + entrega)

### `RateEditor`

Componente embutido no header da lista que permite editar a cotação do dólar inline. Características:

- Exibe cotação atual e margens configuradas
- Modo de edição com input numérico
- Optimistic update (atualiza a UI imediatamente, sincroniza com o Supabase ao fundo)
- Feedback visual com ActivityIndicator

### `SearchBar`

Barra de busca simples que filtra produtos localmente por nome ou categoria. Inclui botão de limpar.

### `StateViews`

Conjunto de componentes de estado da interface:

- `LoadingState` — Spinner com mensagem de carregamento
- `ErrorState` — Ícone de erro com mensagem descritiva
- `EmptyState` — Estado vazio com instrução para adicionar produtos
- `OfflineBanner` — Banner amarelo indicando modo offline
- `ConnectionBanner` — Banner vermelho com mensagem de erro de conexão

---

## Hooks Customizados

### `useProducts()`

Busca todos os produtos com JOIN de categorias via Supabase. Retorna `ProductWithCategory[]` com suporte offline via TanStack Query.

### `useSettings()`

Lê a linha única de `global_settings` e retorna `AppSettings` (`usd_rate`, `delivery_margin`, `profit_margin`). Fornece valores padrão como fallback.

### `useUpdateUsdRate()`

Mutation para atualizar `usd_rate` no Supabase com **optimistic update** no cache local. Faz rollback automático em caso de erro.

---

## Tipagem (TypeScript)

O projeto é totalmente tipado. As interfaces principais estão em `types/database.ts`:

| Interface             | Descrição                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| `GlobalSettingsRow`   | Linha da tabela `global_settings`                                                              |
| `CategoryRow`         | Linha da tabela `categories`                                                                   |
| `ProductRow`          | Linha da tabela `products`                                                                     |
| `ProductWithCategory` | Produto com categoria populada (JOIN)                                                          |
| `AppSettings`         | Configurações globais parseadas                                                                |
| `PriceBreakdown`      | Resultado do cálculo de preço (`base_usd`, `cost_brl`, `with_delivery_brl`, `final_price_brl`) |
| `Database`            | Schema tipado para o cliente Supabase                                                          |

---

## Modo Offline

O app implementa uma estratégia **Offline First** completa:

1. **TanStack Query** gerencia o cache em memória com `staleTime` de 5 minutos e `gcTime` de 24 horas
2. **AsyncStorage Persister** salva o cache no dispositivo, sobrevivendo a reinicializações do app
3. **`networkMode: "offlineFirst"`** prioriza dados do cache quando offline
4. **Banner visual** informa o usuário quando está no modo offline
5. **Pull-to-Refresh** permite forçar sincronização quando a conexão retorna

---

## Build e Deploy

### Preview APK (Android)

```bash
npx eas build --profile preview --platform android
```

### Build de Produção

```bash
npx eas build --profile production --platform android
npx eas build --profile production --platform ios
```

> Requer configuração do [EAS Build](https://docs.expo.dev/build/introduction/) e conta Expo.

---

## Licença

Este projeto é privado. Todos os direitos reservados.
