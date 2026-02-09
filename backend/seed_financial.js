const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Buscando estacionamento...');
  const parking = await prisma.parking.findFirst();
  
  if (!parking) {
    console.log('❌ Nenhum estacionamento encontrado.');
    return;
  }

  // Busca algumas vagas para usar
  const spots = await prisma.spot.findMany({ where: { parkingId: parking.id }, take: 5 });
  if (spots.length === 0) {
     console.log('❌ Nenhuma vaga encontrada.');
     return;
  }

  console.log(`🏢 Gerando dados para: ${parking.name}`);

  const placas = ['ABC-1234', 'XYZ-9090', 'BMW-2020', 'FOX-5566', 'GOL-1010'];
  const transactions = [];

  // Gerar 10 transações passadas
  for (let i = 0; i < 10; i++) {
    const randomSpot = spots[Math.floor(Math.random() * spots.length)];
    const randomPlaca = placas[Math.floor(Math.random() * placas.length)];
    
    // Datas aleatórias nos últimos 7 dias
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 7));

    transactions.push({
      licensePlate: randomPlaca,
      vehicleModel: 'Veículo Teste',
      status: 'ACTIVE', // <--- IMPORTANTE: Status ACTIVE conta como receita
      parkingId: parking.id,
      spotId: randomSpot.id,
      amount: parking.priceDaily,
      entryTime: date
    });
  }

  await prisma.booking.createMany({ data: transactions });

  console.log('✅ 10 Transações financeiras criadas com sucesso!');
  console.log('💰 Vá em "Relatórios" para ver o resultado.');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
