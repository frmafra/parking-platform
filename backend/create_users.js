const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('👤 Criando usuários...');

  // Senha padrão para todos: 123456
  const passwordHash = await bcrypt.hash('123456', 10);

  // 1. CRIAR ADMIN GERAL
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sistema.com' },
    update: { password: passwordHash, type: 'ADMIN' },
    create: {
      email: 'admin@sistema.com',
      name: 'Administrador Supremo',
      password: passwordHash,
      type: 'ADMIN'
    }
  });
  console.log('✅ Admin criado: admin@sistema.com / 123456');

  // 2. CRIAR UM MORADOR EXEMPLO (Paulo)
  // Primeiro, achamos o Tenant (Empresa)
  const tenant = await prisma.tenant.findFirst();
  
  const resident = await prisma.user.upsert({
    where: { email: 'paulo@gmail.com' },
    update: { password: passwordHash, type: 'RESIDENT' },
    create: {
      email: 'paulo@gmail.com',
      name: 'Paulo Morador',
      password: passwordHash,
      type: 'RESIDENT',
      tenantId: tenant ? tenant.id : null
    }
  });
  console.log('✅ Morador criado: paulo@gmail.com / 123456');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
