# Nando Corte - Sistema de Agendamento para Barbearia

Sistema web completo para agendamento de serviços de barbearia com painel administrativo.

## 🔧 Tecnologias Utilizadas

### Frontend
- HTML5 puro
- CSS3 com design responsivo
- JavaScript vanilla
- Font Awesome (ícones)
- Fetch API

### Backend
- Node.js
- Express.js
- PostgreSQL
- bcrypt (hash de senhas)
- express-session (sessões)

## 📋 Funcionalidades

### Para Clientes
- ✅ Agendamento sem necessidade de login
- ✅ Formulário com validação completa
- ✅ Seleção de serviços (Corte, Barba, Corte+Barba, Sobrancelha, Bigode)
- ✅ Validação de datas e horários
- ✅ Interface responsiva
- ✅ Notificações de sucesso/erro

### Para Administradores
- ✅ Login seguro (NandoCorte / Nando.Cortegrau)
- ✅ Dashboard com estatísticas
- ✅ Visualização de todos os agendamentos
- ✅ Filtros por status (Pendente, Confirmado, Cancelado)
- ✅ Confirmação/Cancelamento de agendamentos
- ✅ Interface administrativa responsiva

## 🚀 Instalação e Configuração

### Pré-requisitos
- Node.js 16+ 
- PostgreSQL 13+
- Conta no Netlify (para frontend)
- Serviço de hospedagem para Node.js (para backend)

### 1. Configuração do Backend

```bash
# Instalar dependências
npm install express cors bcrypt express-session pg

# Configurar variáveis de ambiente
# Crie um arquivo .env na raiz do projeto:
DATABASE_URL=postgresql://username:password@localhost:5432/nandocorte
SESSION_SECRET=sua-chave-secreta-super-segura
NODE_ENV=production
PORT=8000
