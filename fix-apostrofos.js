/**
 * Script para corrigir strings com apóstrofo escapado (\') 
 * trocando aspas simples por aspas duplas no arquivo frances.ts
 *
 * COMO USAR:
 * 1. Coloque este arquivo na raiz do seu projeto (mesma pasta do package.json)
 * 2. Rode no terminal: node fix-apostrofos.js
 * 3. Ele vai criar um backup (frances.ts.backup) antes de alterar
 * 4. Confira o resultado e depois pode apagar o backup
 */

const fs = require('fs');
const path = require('path');

// Ajuste o caminho se o seu arquivo estiver em outro lugar
const filePath = path.join(__dirname, 'src', 'lib', 'data', 'frances.ts');
const backupPath = filePath + '.backup';

if (!fs.existsSync(filePath)) {
  console.error('❌ Arquivo não encontrado em:', filePath);
  console.error('   Ajuste a variável "filePath" no script para o caminho correto.');
  process.exit(1);
}

// Lê o conteúdo original
let content = fs.readFileSync(filePath, 'utf8');

// Faz backup antes de mexer em qualquer coisa
fs.writeFileSync(backupPath, content, 'utf8');
console.log('✅ Backup criado em:', backupPath);

let fixCount = 0;

// Regex: encontra strings delimitadas por aspas simples que contêm
// um apóstrofo escapado (\') em qualquer lugar dentro delas.
// Ex: 'C\'est une occasion unique.'
const singleQuoteStringRegex = /'((?:[^'\\]|\\.)*)'/g;

content = content.replace(singleQuoteStringRegex, (match, innerContent) => {
  // Só mexe se a string tiver algum apóstrofo escapado dentro
  if (innerContent.includes("\\'")) {
    fixCount++;

    // Remove o escape do apóstrofo (\' -> ')
    let fixedInner = innerContent.replace(/\\'/g, "'");

    // Se por acaso já existir aspas duplas dentro do texto, escapa elas
    fixedInner = fixedInner.replace(/"/g, '\\"');

    return `"${fixedInner}"`;
  }
  // Se não tem apóstrofo escapado, deixa a string como estava
  return match;
});

if (fixCount === 0) {
  console.log('ℹ️  Nenhuma string com apóstrofo escapado foi encontrada. Nada foi alterado.');
} else {
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`✅ ${fixCount} string(s) corrigida(s) com sucesso!`);
  console.log('   Arquivo atualizado:', filePath);
  console.log('');
  console.log('👉 Próximos passos:');
  console.log('   1. Abra o frances.ts e dê uma conferida rápida no resultado');
  console.log('   2. Rode "npx tsc --noEmit" pra garantir que não sobrou nenhum erro');
  console.log('   3. git add . && git commit -m "fix: corrige apostrofos em frances.ts" && git push');
}
