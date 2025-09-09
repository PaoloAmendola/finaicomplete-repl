# MCP - Manual de Configuração do Projeto

## FIN.AI Complete - Guia Técnico de Setup

**Versão**: 1.0  
**Data**: 09 de Setembro de 2025  
**Ambiente**: Replit + Node.js

---

## 📋 Índice
1. [Pré-requisitos](#1-pré-requisitos)
2. [Estrutura do Projeto](#2-estrutura-do-projeto)
3. [Configuração de Ambiente](#3-configuração-de-ambiente)
4. [Instalação e Dependências](#4-instalação-e-dependências)
5. [Configuração de Banco de Dados](#5-configuração-de-banco-de-dados)
6. [Configuração da IA](#6-configuração-da-ia)
7. [Execução do Projeto](#7-execução-do-projeto)
8. [Deploy e Produção](#8-deploy-e-produção)
9. [Troubleshooting](#9-troubleshooting)

---

## 1. Pré-requisitos

### 1.1 Ambiente de Desenvolvimento
- **Node.js**: v18+ (Replit automaticamente configurado)
- **NPM**: v8+ (incluído com Node.js)
- **TypeScript**: v5+ (instalado como dependência)
- **Git**: Para controle de versão

### 1.2 Contas Necessárias
- **Replit**: Para desenvolvimento e hosting
- **OpenAI**: Para funcionalidades de IA (API Key necessária)
- **Neon Database**: Para produção PostgreSQL (opcional)

### 1.3 Ferramentas Recomendadas
- VS Code (com extensões TypeScript, Tailwind CSS)
- Browser DevTools
- Postman/Insomnia (para testes de API)

---

## 2. Estrutura do Projeto

```
fin-ai-complete/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── pages/         # Páginas da aplicação
│   │   ├── lib/           # Utilitários e configurações
│   │   ├── data/          # Mock data para desenvolvimento
│   │   └── index.css      # Estilos globais
│   ├── public/            # Assets estáticos
│   └── package.json       # Dependências frontend
├── server/                # Backend Express
│   ├── index.ts          # Entrada do servidor
│   ├── routes.ts         # Rotas da API
│   ├── storage.ts        # Interface de dados
│   └── openai.ts         # Configuração IA
├── shared/               # Código compartilhado
│   └── schema.ts         # Tipos TypeScript
├── docs/                 # Documentação
├── package.json          # Dependências principais
├── vite.config.ts        # Configuração Vite
├── tailwind.config.ts    # Configuração Tailwind
├── tsconfig.json         # Configuração TypeScript
└── replit.md            # Documentação do projeto
```

---

## 3. Configuração de Ambiente

### 3.1 Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```bash
# Modo de desenvolvimento
NODE_ENV=development
VITE_MOCK_MODE=true

# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-key-here

# Database Configuration (Produção)
DATABASE_URL=postgresql://username:password@hostname:port/database
PGPORT=5432
PGUSER=username
PGPASSWORD=password
PGDATABASE=database_name
PGHOST=hostname

# Replit Configuration (Automático)
REPLIT_DOMAINS=your-repl-name.replit.app
```

### 3.2 Secrets no Replit

No Replit, configure secrets em **Tools > Secrets**:
- `OPENAI_API_KEY`: Sua chave da API OpenAI
- `DATABASE_URL`: URL do banco PostgreSQL (produção)

---

## 4. Instalação e Dependências

### 4.1 Instalação Inicial

```bash
# Instalar dependências do projeto
npm install

# Instalar dependências do cliente
cd client && npm install

# Voltar para raiz
cd ..
```

### 4.2 Dependências Principais

**Frontend (React)**:
```json
{
  "@hookform/resolvers": "^3.x",
  "@radix-ui/react-*": "^1.x",
  "@tanstack/react-query": "^5.x",
  "react": "^18.x",
  "react-dom": "^18.x",
  "tailwindcss": "^3.x",
  "typescript": "^5.x",
  "vite": "^5.x",
  "wouter": "^3.x"
}
```

**Backend (Node.js)**:
```json
{
  "express": "^4.x",
  "drizzle-orm": "^0.x",
  "openai": "^4.x",
  "tsx": "^4.x",
  "typescript": "^5.x"
}
```

### 4.3 Scripts NPM

```json
{
  "scripts": {
    "dev": "NODE_ENV=development tsx server/index.ts",
    "build": "vite build",
    "preview": "vite preview",
    "type-check": "tsc --noEmit"
  }
}
```

---

## 5. Configuração de Banco de Dados

### 5.1 Modo Desenvolvimento (Mock)

Por padrão, o projeto usa dados mock para desenvolvimento:

```typescript
// client/src/lib/api.ts
const isMockMode = import.meta.env.VITE_MOCK_MODE === "true" || 
                   import.meta.env.MODE === "development";

export const api = isMockMode ? mockAPI : supabaseAdapter;
```

### 5.2 Modo Produção (PostgreSQL)

Para usar banco real, configure:

1. **Configurar variáveis**:
```bash
VITE_MOCK_MODE=false
DATABASE_URL=your-postgres-url
```

2. **Executar migrações**:
```bash
npm run db:generate
npm run db:migrate
```

3. **Verificar conexão**:
```bash
npm run db:check
```

### 5.3 Schema do Banco

O schema está definido em `shared/schema.ts`:
- **transactions**: Transações financeiras
- **accounts**: Contas bancárias
- **credit_cards**: Cartões de crédito
- **bills**: Contas a pagar
- **financial_goals**: Metas financeiras
- **recurring_expenses**: Gastos recorrentes

---

## 6. Configuração da IA

### 6.1 Obter API Key OpenAI

1. Acesse [platform.openai.com](https://platform.openai.com)
2. Crie uma conta e vá em **API Keys**
3. Gere uma nova chave (sk-...)
4. Adicione no Replit Secrets como `OPENAI_API_KEY`

### 6.2 Configuração no Código

```typescript
// server/openai.ts
import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

// Usar modelo GPT-5 (mais recente)
const response = await openai.chat.completions.create({
  model: "gpt-5",
  messages: [...],
  response_format: { type: "json_object" }
});
```

### 6.3 Testes da IA

```bash
# Testar endpoint de chat
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Como está minha situação financeira?"}'
```

---

## 7. Execução do Projeto

### 7.1 Desenvolvimento Local

```bash
# Executar em modo desenvolvimento
npm run dev

# Ou usar o botão "Run" no Replit
```

O servidor estará disponível em:
- **Frontend**: `http://localhost:5000`
- **API**: `http://localhost:5000/api/*`

### 7.2 Workflows no Replit

O projeto tem um workflow configurado:

**Nome**: "Start application"  
**Comando**: `npm run dev`

Este workflow:
- Inicia o servidor Express na porta 5000
- Serve o frontend React via Vite
- Habilita Hot Module Replacement (HMR)
- Logs de desenvolvimento em tempo real

### 7.3 Monitoramento

Logs importantes para monitorar:
```bash
# API Mode
🔄 API Mode: MOCK (desenvolvimento)

# Estado dos dados
📊 Estado inicial: {"transactions":50,"cards":3,"bills":15,"goals":5}

# Servidor ativo
[express] serving on port 5000
```

---

## 8. Deploy e Produção

### 8.1 Deploy no Replit

1. **Configurar domínio**:
   - Vá em **Settings > Domains**
   - Configure domínio customizado (opcional)

2. **Configurar secrets de produção**:
   ```
   NODE_ENV=production
   VITE_MOCK_MODE=false
   DATABASE_URL=your-production-db
   ```

3. **Executar deploy**:
   - Use o botão **Deploy** no Replit
   - Escolha "Autoscale Deployments"

### 8.2 Deploy Alternativo (Vercel)

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### 8.3 Configuração de Produção

```typescript
// server/index.ts
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction) {
  // Configurações específicas de produção
  app.use(helmet());
  app.use(compression());
}
```

---

## 9. Troubleshooting

### 9.1 Problemas Comuns

**Erro: "Module not found"**
```bash
# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

**Erro: "OpenAI API Key not found"**
```bash
# Verificar secret no Replit
echo $OPENAI_API_KEY

# Ou verificar arquivo .env
cat .env | grep OPENAI
```

**Erro: "Database connection failed"**
```bash
# Verificar variáveis de ambiente
npm run db:check

# Voltar para modo mock
export VITE_MOCK_MODE=true
```

### 9.2 Debug no Replit

1. **Console logs**: Ver tab "Console" no Replit
2. **Network**: Usar DevTools > Network
3. **Database**: Usar ferramentas do Replit Database

### 9.3 Performance Issues

```bash
# Verificar tamanho do bundle
npm run build -- --analyze

# Otimizar imagens
# (usar format WebP quando possível)

# Cache browser
# (configurado automaticamente no Vite)
```

### 9.4 Suporte

Para problemas não listados:
1. Verificar logs no Console do Replit
2. Verificar documentação do Replit
3. Verificar issues no GitHub do projeto
4. Contatar suporte técnico

---

## 🚀 Comandos Rápidos

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Verificar tipos
npm run type-check

# Resetar projeto
rm -rf node_modules && npm install

# Verificar API
curl http://localhost:5000/api/transactions

# Logs em tempo real
tail -f .replit-logs
```

---

**Status**: ✅ **Projeto configurado e funcionando**  
**Última atualização**: 09/09/2025  
**Próximos passos**: Deploy em produção