const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Atualizando dados do local...');

  // 1. Atualizar a Empresa (Dono) com Contatos
  // Vamos buscar pelo CNPJ que criamos no Seed original
  const tenant = await prisma.tenant.update({
    where: { cnpj: '12.345.678/0001-99' },
    data: {
      name: 'Estacionamento Central',
      phone: '(16) 3333-0000',      // Telefone Fixo
      whatsapp: '(16) 99999-8888',  // WhatsApp para contato
      email: 'contato@central.com.br',
      address: 'Rua Demo, 123 - Centro' // Endereço Fiscal
    }
  });
  console.log('✅ Dados da Empresa atualizados.');

  // 2. Atualizar a Unidade Térreo (Local Físico e Preços)
  // Buscamos o primeiro estacionamento vinculado a essa empresa
  const parking = await prisma.parking.findFirst({
    where: { tenantId: tenant.id }
  });

  if (parking) {
    await prisma.parking.update({
      where: { id: parking.id },
      data: {
        name: 'Unidade Térreo',
        address: 'Rua Demo, 123 - Térreo', // O endereço exato que você pediu
        totalSpots: 20,
        priceDaily: 25.00,   // R$ 25,00 por dia
        priceMonthly: 300.00 // R$ 300,00 por mês
      }
    });
    console.log('✅ Unidade Térreo atualizada com sucesso!');
    console.log('   📍 Endereço: Rua Demo, 123 - Térreo');
    console.log('   💰 Diária: R$ 25.00 | Mensal: R$ 300.00');
  } else {
    console.log('❌ Estacionamento não encontrado para atualizar.');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
