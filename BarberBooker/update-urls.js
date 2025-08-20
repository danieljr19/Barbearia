#!/usr/bin/env node

const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 ATUALIZADOR DE URLs - NANDO CORTE');
console.log('=====================================\n');

rl.question('Digite a URL do seu backend no Railway (ex: https://abc123.railway.app): ', (backendUrl) => {
  
  if (!backendUrl.startsWith('https://')) {
    console.log('❌ Erro: URL deve começar com https://');
    rl.close();
    return;
  }

  try {
    // Atualizar admin.js
    let adminJs = fs.readFileSync('admin.js', 'utf8');
    adminJs = adminJs.replace(
      'https://your-backend-app.railway.app',
      backendUrl
    );
    fs.writeFileSync('admin.js', adminJs);
    console.log('✅ admin.js atualizado');

    // Atualizar script.js
    let scriptJs = fs.readFileSync('script.js', 'utf8');
    scriptJs = scriptJs.replace(
      'https://your-backend-app.railway.app', 
      backendUrl
    );
    fs.writeFileSync('script.js', scriptJs);
    console.log('✅ script.js atualizado');

    // Atualizar server.js para incluir o domínio Netlify no CORS
    console.log('\nPara finalizar, adicione seu domínio Netlify no CORS do server.js');
    console.log('Exemplo: https://js-sunshine-7302bf.netlify.app');
    
    console.log('\n🎉 URLs atualizadas com sucesso!');
    console.log('📤 Agora faça upload dos arquivos para o Netlify');

  } catch (error) {
    console.log('❌ Erro ao atualizar arquivos:', error.message);
  }
  
  rl.close();
});