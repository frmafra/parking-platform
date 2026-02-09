import { PrismaClient, UserType, SpotType, SpotStatus, BookingStatus } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  // Admin global
  const admin = await prisma.user.upsert({
    where: { email: 'admin@parkingplatform.com' },
    update: {},
    create: {
      email: 'admin@parkingplatform.com',
      name: 'Admin Global',
      password: '\$2b\$10\$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
      type: 'ADMIN',
      status: 'ACTIVE'
    }
  })

  // Tenant demo
  const tenant = await prisma.tenant.upsert({
    where: { cnpj: '12.345.678/0001-99' },
    update: {},
    create: {
      name: 'Estacionamento Demo Central',
      cnpj: '12.345.678/0001-99',
      phone: '(11) 99999-9999',
      email: 'contato@demo.com.br',
      address: 'Rua Demo, 123 - Centro, São Paulo/SP'
    }
  })

  // Usuário tenant
  const tenantUser = await prisma.user.upsert({
    where: { email: 'tenant@demo.com' },
    update: {},
    create: {
      email: 'tenant@demo.com',
      name: 'João Silva - Gerente',
      phone: '(11) 98888-8888',
      password: '\$2b\$10\$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
      type: 'TENANT',
      status: 'ACTIVE',
      tenantId: tenant.id
    }
  })

  // Parking demo
  const parking = await prisma.parking.upsert({
    where: { name: 'Térreo' },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Térreo',
      address: 'Rua Demo, 123 - Térreo',
      totalSpots: 20
    }
  })

  // 5 vagas demo
  for (let i = 1; i <= 5; i++) {
    await prisma.spot.upsert({
      where: { number: i.toString() },
      update: {},
      create: {
        parkingId: parking.id,
        number: i.toString(),
        type: i === 1 ? 'VIP' : 'REGULAR',
        status: 'AVAILABLE'
      }
    })
  }

  console.log('✅ Seed criado:', { admin, tenant, tenantUser, parking })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
