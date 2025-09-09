# Overview

FIN.AI Complete é um aplicativo abrangente de gestão financeira pessoal desenvolvido como uma aplicação web full-stack com design mobile-first. O app oferece recursos completos de rastreamento financeiro incluindo gestão de transações, monitoramento de contas, controle de cartões de crédito, gerenciamento de contas a pagar, análise de custos fixos, planejamento financeiro com metas e IA conversacional para consultoria financeira inteligente. Apresenta tema escuro moderno e interface otimizada para gestão financeira pessoal profissional.

## Status do Projeto
- ✅ **Totalmente Funcional** - Todas as páginas e funcionalidades implementadas
- ✅ **Dados Dinâmicos** - Cálculos baseados em dados reais (não hardcoded)
- ✅ **Interface Responsiva** - Design mobile-first com navegação otimizada
- ✅ **IA Integrada** - Sistema de chat conversacional com OpenAI
- ✅ **Cálculos Financeiros** - Sistemas robustos para parcelas, juros e projeções

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite for fast development and optimized production builds
- **Mobile-First Design**: Responsive layout with bottom navigation and floating action buttons

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured error handling
- **Development Setup**: Custom Vite integration for hot module replacement in development
- **Request Logging**: Custom middleware for API request/response logging

## Data Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless database
- **Schema Management**: Centralized schema definitions in shared directory
- **Validation**: Zod schemas for runtime type validation
- **Mock Data**: Comprehensive mock data system for development and testing

## Project Structure
- **Monorepo Layout**: Client, server, and shared code in organized directories
- **Shared Schema**: Common TypeScript types and Zod schemas shared between client and server
- **Asset Management**: Centralized asset handling with proper aliases
- **Development Tools**: TypeScript configuration with path mapping for clean imports

## Design System
- **Component Library**: Comprehensive UI component system with consistent styling
- **Dark Theme**: Primary dark theme with green accent colors
- **Charts**: Recharts integration for financial data visualization
- **Icons**: Lucide React for consistent iconography
- **Typography**: Inter font family for modern readability

## Core Features

### 🏠 Dashboard
- **Visão Financeira Completa**: Resumo com saldos, receitas, despesas e resultado líquido
- **Cálculos Dinâmicos**: Todos os valores calculados automaticamente dos dados reais
- **Gráficos Interativos**: Análise de despesas por categoria com Recharts
- **Próximos Vencimentos**: Timeline inteligente de contas com urgência dinâmica
- **Insights Rotativos**: Análises automáticas de padrões de gastos

### 💰 Gestão de Transações
- **CRUD Completo**: Criação, edição, visualização e exclusão de transações
- **Filtros Avançados**: Por período, categoria, valor, tipo e busca textual
- **Agrupamento Inteligente**: Organização por data, categoria ou valor
- **Ordenação Dinâmica**: Múltiplos critérios de ordenação
- **Categorização**: Sistema completo de categorias com ícones

### 🏦 Contas Bancárias
- **Gerenciamento Multi-Contas**: Conta corrente, poupança e investimentos
- **Saldos em Tempo Real**: Cálculos baseados nas transações
- **Integração com Contas**: Vinculação automática com despesas e receitas

### 💳 Cartões de Crédito
- **Controle de Parcelas**: Sistema completo de compras parceladas
- **Cálculo de Limites**: Monitoramento de limite disponível e utilizado
- **Projeção de Faturas**: Previsão de faturas futuras por até 3 meses
- **Status Inteligente**: Análise automática de parcelas (pagas, pendentes, vencidas)
- **Gestão de Juros**: Cálculo automático de juros e multas

### 📋 Contas a Pagar
- **Timeline de Vencimentos**: Visualização de próximos 30 dias
- **Cálculo de Status**: Sistema automatizado de status (pendente, vencido, pago)
- **Análise de Urgência**: Classificação por criticidade de vencimento
- **Cálculo de Juros**: Juros e multas automáticos para contas vencidas
- **Resumo Financeiro**: Totais consolidados por status

### 🎯 Planejamento Financeiro
- **Metas Inteligentes**: Definição e acompanhamento de objetivos financeiros
- **Projeções**: Análise de viabilidade de gastos e economia
- **Analytics Avançado**: Gráficos de fluxo de caixa e tendências
- **KPIs Financeiros**: Métricas de receita, despesa e economia
- **Simulações**: Cenários de gastos e investimentos

### 🔄 Custos Fixos
- **Categorização Inteligente**: Essenciais, assinaturas e serviços
- **ROI de Assinaturas**: Análise de custo-benefício com uso
- **Comparação de Mercado**: Benchmark com concorrentes
- **Alertas de Cancelamento**: Identificação de assinaturas subutilizadas
- **Controle de Recorrência**: Gestão de gastos mensais fixos

### 🤖 IA Conversacional
- **Chat Inteligente**: Sistema de conversação com OpenAI GPT-5
- **Análise Contextual**: Respostas baseadas nos dados financeiros reais
- **Sugestões Personalizadas**: Recomendações de economia e investimento
- **Análise de Gastos**: Capacidade de responder perguntas sobre padrões
- **Previsões**: Projeções inteligentes baseadas no histórico

# External Dependencies

## IA e Analytics
- **OpenAI**: Integração com GPT-5 para IA conversacional
- **Recharts**: Biblioteca de gráficos para visualizações financeiras avançadas

## Database Services
- **Neon Database**: Hosting PostgreSQL serverless com pooling de conexões
- **Drizzle ORM**: Mapeamento objeto-relacional type-safe com TypeScript
- **Drizzle Kit**: Ferramentas de migração e gerenciamento de schema

## UI e Design System
- **Radix UI**: Primitivos de UI headless para componentes acessíveis
- **Tailwind CSS**: Framework CSS utility-first com tokens de design customizados
- **Shadcn/ui**: Sistema de componentes construído sobre Radix UI
- **Lucide React**: Biblioteca de ícones para elementos visuais consistentes
- **Framer Motion**: Animações e transições suaves

## Ferramentas de Desenvolvimento
- **Vite**: Build tool com hot module replacement e bundling otimizado
- **TypeScript**: Type checking estático em toda a aplicação
- **TanStack Query**: Data fetching e caching para interações com API
- **Wouter**: Biblioteca de roteamento leve para navegação SPA

## Validação e Formulários
- **Zod**: Validação de schema para type safety em runtime
- **React Hook Form**: Gerenciamento de estado de formulários com validação
- **Hookform Resolvers**: Integração entre React Hook Form e Zod

## Gestão de Estado
- **Context API**: Gerenciamento de estado global nativo do React
- **Multiple Providers**: TransactionsProvider, BillsProvider, CreditCardsProvider, etc.

## Produção e Deploy
- **ESBuild**: Bundling rápido para código server-side
- **PostCSS**: Processamento CSS com integração Tailwind CSS
- **Replit Integration**: Otimização para ambiente de desenvolvimento Replit

# Melhorias Implementadas

## ✅ Cálculos Dinâmicos
- **Dashboard**: Corrigidos valores hardcoded - agora todos os cálculos são baseados em dados reais
- **Saldo Atual**: Calculado dinamicamente das transações (receitas - despesas)
- **Gráfico de Despesas**: Categorias geradas automaticamente dos dados de transações
- **Próximos Vencimentos**: Lista dinâmica baseada nas contas reais com cálculo de urgência

## ✅ Sistema de Estados
- **Status de Parcelas**: Cálculo automático baseado em datas (paga, pendente, vencida, programada)
- **Urgência de Contas**: Classificação automática (crítica, alta, média, baixa)
- **Cálculo de Juros**: Sistema automático para contas vencidas

## ✅ Interface Responsiva
- **Mobile-First**: Design otimizado para dispositivos móveis
- **Navegação Bottom**: Sistema de tabs com indicador visual dinâmico
- **Touch Targets**: Áreas de toque otimizadas para mobile
- **Data Test IDs**: Atributos de teste em todos os elementos interativos

## ✅ Qualidade do Código
- **LSP Diagnostics**: Corrigidos todos os erros de TypeScript
- **Type Safety**: Uso consistente de tipos TypeScript em toda aplicação
- **Error Handling**: Tratamento robusto de erros em todas as operações

## ✅ Melhorias Recentes (Última Atualização)

### 📝 Edição de Transações
- **Modal de Edição**: Interface completa para editar transações existentes
- **Validação de Formulários**: Validação robusta com React Hook Form e Zod
- **Funcionalidades CRUD**: Editar, duplicar e excluir transações com confirmação
- **Sincronização de Dados**: Atualização automática da lista após operações

### 💳 Correções de Parcelas
- **Pagamento Individual**: Corrigido erro ao pagar parcelas de cartão individuais
- **Integração Mock Data**: Busca correta nas estruturas de dados de parcelas
- **Status de Parcelas**: Atualização adequada do status (paga, pendente, vencida)
- **Feedback Visual**: Confirmações e mensagens de sucesso/erro

### 📱 Otimizações Mobile-First
- **Touch Targets**: Botões com tamanho mínimo 44px para melhor usabilidade mobile
- **Safe Areas**: Suporte para dispositivos com notch e áreas seguras
- **Navegação Otimizada**: Bottom navigation com indicadores visuais dinâmicos
- **Gestos Touch**: Suporte a swipe actions e touch feedback
- **Viewport Dinâmico**: Suporte a 100dvh para melhor experiência em mobile

### 🔍 Filtros Avançados
- **Filtros por Status**: Pago, pendente, vencido, agendado
- **Filtros por Pagamento**: Cartão, PIX, transferência, dinheiro, boleto
- **Exportação CSV**: Funcionalidade de exportar transações filtradas
- **Filtros Salvos**: Capacidade de salvar conjuntos de filtros favoritos
- **Chips Dinâmicos**: Interface visual para filtros ativos com remoção rápida

### 🤖 IA Conversacional
- **Chat OpenAI GPT-5**: Integração completa com o modelo mais recente
- **Contexto Financeiro**: IA com acesso aos dados financeiros do usuário
- **Sugestões Personalizadas**: Análises baseadas no perfil financeiro individual
- **Interface Conversacional**: Chat intuitivo com histórico de mensagens

# Status Técnico Atual

## ✅ Funcionalidades 100% Implementadas
1. **Dashboard Financeiro** - Visão geral completa com gráficos e insights
2. **Gestão de Transações** - CRUD completo com filtros avançados e edição
3. **Contas Bancárias** - Monitoramento de saldos e movimentações
4. **Cartões de Crédito** - Controle de faturas, limites e parcelas
5. **Contas a Pagar** - Timeline de vencimentos com alertas e pagamentos
6. **Planejamento Financeiro** - Metas, projeções e simulações
7. **Custos Fixos** - Análise de assinaturas e gastos recorrentes
8. **Parcelas Individuais** - Gestão detalhada de compras parceladas
9. **IA Conversacional** - Chat inteligente com OpenAI GPT-5

## 🔧 Arquitetura Técnica
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Dados**: Mock Adapter (desenvolvimento) + Supabase (produção)
- **IA**: OpenAI GPT-5 integração
- **Validação**: Zod schemas + React Hook Form
- **Estado**: TanStack Query + Context API
- **UI**: Shadcn/ui + Radix UI + Lucide Icons

## 🚀 Status de Deploy
- **Desenvolvimento**: ✅ Totalmente funcional no Replit
- **Produção**: 🔄 Pronto para deploy (configurar Supabase)
- **Monitoramento**: ✅ Logs e error handling implementados

## 🐛 Erros Conhecidos
- **Nenhum erro crítico** - Todos os LSP diagnostics corrigidos
- **Mock Data**: Algumas inconsistências menores em dados simulados
- **IA Response**: Resposta pode falhar ocasionalmente (dependência externa)

## 🔮 Melhorias Futuras Sugeridas
1. **Notificações Push** - Alertas de vencimentos e metas
2. **Sincronização Bancária** - Open Banking integration
3. **Relatórios PDF** - Exportação de relatórios detalhados
4. **Multi-moeda** - Suporte a diferentes moedas
5. **Categorização IA** - Auto-categorização de transações
6. **Widget Dashboard** - Widgets personalizáveis
7. **Backup/Restore** - Sistema de backup de dados
8. **Modo Offline** - Funcionalidade offline com sincronização