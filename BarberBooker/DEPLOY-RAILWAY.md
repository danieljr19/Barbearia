# 🚀 DEPLOY AUTOMÁTICO - RAILWAY

## Arquivos Criados para Deploy:
✅ `railway.json` - Configuração Railway
✅ `Procfile` - Comando de inicialização 
✅ `nixpacks.toml` - Build configuration
✅ `update-urls.js` - Script para atualizar URLs
✅ `start.sh` - Script de inicialização
✅ `.env.example` - Exemplo de variáveis

## PASSO A PASSO:

### 1️⃣ RAILWAY DEPLOY
1. Acesse: https://railway.app
2. Login → "New Project" → "Deploy from GitHub repo"
3. Conecte este repositório (ou faça upload)
4. Railway detectará automaticamente as configurações

### 2️⃣ ADICIONAR POSTGRESQL
1. No Railway: "+ Add Service" → "PostgreSQL"
2. Railway criará automaticamente DATABASE_URL

### 3️⃣ CONFIGURAR VARIÁVEIS
No Railway, em "Variables", adicionar:
```
NODE_ENV=production
SESSION_SECRET=nando-corte-railway-secret-2024
```

### 4️⃣ ATUALIZAR FRONTEND
1. Copie a URL do Railway (ex: https://abc123.railway.app)
2. Execute: `node update-urls.js`
3. Digite a URL quando solicitado
4. Faça upload dos arquivos atualizados no Netlify

### 5️⃣ TESTAR
- Backend: https://sua-url.railway.app/api/health
- Admin: https://sua-netlify.netlify.app/admin

## CREDENCIAIS ADMIN:
- Usuário: `NandoCorte`
- Senha: `Nando.Cortegrau`

## PRONTO! 🎉
Seu sistema estará funcionando com:
- Frontend: Netlify (estático)
- Backend: Railway (API + BD PostgreSQL)