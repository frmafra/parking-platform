const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando Seed Manual...');

  // 1. Criar Tenant (Empresa)
  // Usamos 'upsert' para não dar erro se já existir
  const tenant = await prisma.tenant.upsert({
    where: { cnpj: '12.345.678/0001-99' },
    update: {},
    create: {
      name: 'Estacionamento Demo Central',
      cnpj: '12.345.678/0001-99',
      phone: '(16) 99999-9999',
      email: 'contato@demo.com.br',
      address: 'Rua Demo, 123 - Centro'
    }
  });
  console.log('✅ Tenant OK:', tenant.name);

  // 2. Criar Admin
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@parkingplatform.com' },
    update: {},
    create: {
      email: 'admin@parkingplatform.com',
      name: 'Jorge Admin',
      password: hashedPassword,
      type: 'ADMIN',
      status: 'ACTIVE'
    }
  });
  console.log('✅ Admin OK:', admin.email);

  // 3. Criar Estacionamento
  // Primeiro verificamos se existe
  let parking = await prisma.parking.findFirst({
    where: { tenantId: tenant.id }
  });

  if (!parking) {
    parking = await prisma.parking.create({
      data: {
        tenantId: tenant.id,
        name: 'Unidade Térreo',
        address: 'Rua Demo, 123 - Térreo',
        totalSpots: 20
      }
    });
  }
  console.log('✅ Estacionamento OK:', parking.name);

  // 4. Criar Vagas (Spots)
  console.log('🚗 Criando vagas...');
  for (let i = 1; i <= 5; i++) {
    const code = `A-${i.toString().padStart(2, '0')}`; // A-01, A-02...
    
    // Verifica se vaga existe
    const exists = await prisma.spot.findFirst({
      where: { parkingId: parking.id, code: code }
    });

    if (!exists) {
      await prisma.spot.create({
        data: {
          code: code,
          type: 'CAR',
          status: 'AVAILABLE', // Todas LIVRES (Verdes)
          parkingId: parking.id
        }
      });
      console.log(`   - Vaga ${code} criada.`);
    }
  }
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
