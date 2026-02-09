const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('🔨 Criando usuário Admin para Mauro...');

  // Configurações do Mauro
  const email = 'mauro@admin.com';
  const senha = '123456';
  const nome = 'Mauro Admin';

  // Criptografar a senha
  const passwordHash = await bcrypt.hash(senha, 10);

  // Cria ou Atualiza (se já existir)
  const user = await prisma.user.upsert({
    where: { email: email },
    update: { 
        name: nome,
        password: passwordHash, 
        type: 'ADMIN' 
    },
    create: {
      email: email,
      name: nome,
      password: passwordHash,
      type: 'ADMIN'
    }
  });

  console.log('✅ USUÁRIO CRIADO COM SUCESSO!');
  console.log('--------------------------------');
  console.log(`👤 Nome:  ${user.name}`);
  console.log(`📧 Login: ${user.email}`);
  console.log(`🔑 Senha: ${senha}`);
  console.log('--------------------------------');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
