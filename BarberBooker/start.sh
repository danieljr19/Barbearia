#!/bin/bash

echo "🚀 INICIANDO NANDO CORTE BACKEND"
echo "================================"

# Verificar se as variáveis de ambiente estão configuradas
if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL não configurado"
    exit 1
fi

echo "✅ Variáveis de ambiente OK"
echo "🚀 Iniciando servidor..."

exec node server.js