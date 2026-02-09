const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const prisma = new PrismaClient();
const PORT = 3001;
const JWT_SECRET = 'SEGREDO_SUPER_SECRETO_DO_PARKING_2026';

app.use(cors());
app.use(express.json());

// --- LOGIN ---
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: 'E-mail não encontrado.' });
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(401).json({ message: 'Senha incorreta.' });
    const token = jwt.sign({ id: user.id, email: user.email, type: user.type, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, type: user.type } });
  } catch (e) { res.status(500).json({ error: 'Erro no login' }); }
});

// --- FINANCEIRO COM TAXA DE 20% ---
app.get('/api/admin/financial/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const bookings = await prisma.booking.findMany({
            where: { parkingId: id, status: 'ACTIVE' },
            include: { spot: true },
            orderBy: { entryTime: 'desc' }
        });

        const totalGross = bookings.reduce((sum, item) => sum + (item.amount || 0), 0);
        const adminTax = totalGross * 0.20; // TAXA DE 20%
        const netAmount = totalGross - adminTax;

        res.json({
            transactions: bookings,
            totalGross,
            adminTax,
            netAmount
        });
    } catch(e) { res.status(500).json({error: e.message}); }
});

// ... (Demais rotas mantidas: dashboard, bookings, locations, spots)
app.get('/api/dashboard', async (req, res) => {
    try {
        const { id } = req.query;
        let whereClause = {}; if (id) whereClause = { id: id };
        const parking = await prisma.parking.findFirst({ where: whereClause, include: { spots: { orderBy: { code: 'asc' } }, tenant: true } });
        if (!parking) return res.status(404).json({ message: 'Local não encontrado' });
        const today = new Date(); today.setHours(0,0,0,0);
        const spotsFormatted = parking.spots.map(s => {
          let publicStatus = 'OCCUPIED';
          if (s.isRentable && s.availableFrom && s.availableUntil) {
            const start = new Date(s.availableFrom); start.setHours(0,0,0,0);
            const end = new Date(s.availableUntil); end.setHours(23,59,59,999);
            if (today >= start && today <= end && s.status !== 'RENTED_OUT') publicStatus = 'AVAILABLE';
          }
          if (s.status === 'RENTED_OUT') publicStatus = 'OCCUPIED';
          return { id: s.id, code: s.code, status: publicStatus, type: s.type, priceDaily: s.customPriceDaily || parking.priceDaily, priceMonthly: s.customPriceMonthly || parking.priceMonthly };
        });
        res.json({ id: parking.id, parkingName: parking.name, address: parking.address, totalSpots: spotsFormatted.length, availableSpots: spotsFormatted.filter(s => s.status === 'AVAILABLE').length, occupied: spotsFormatted.filter(s => s.status === 'OCCUPIED').length, spots: spotsFormatted });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/bookings', async (req, res) => {
    try {
        const { licensePlate, vehicleModel, spotId, planType } = req.body;
        const spot = await prisma.spot.findUnique({ where: { id: spotId } });
        const parking = await prisma.parking.findUnique({ where: { id: spot.parkingId } });
        let amount = planType === 'DAILY' ? (spot.customPriceDaily || parking.priceDaily) : (spot.customPriceMonthly || parking.priceMonthly);
        await prisma.booking.create({ data: { licensePlate, vehicleModel, status: 'PENDING', parkingId: spot.parkingId, spotId: spot.id, amount } });
        await prisma.spot.update({ where: { id: spot.id }, data: { status: 'RENTED_OUT' } });
        res.json({ message: 'OK', spot: spot.code, amount });
    } catch (e) { res.status(500).json({ error: e.message }); }
});
app.get('/api/admin/bookings', async (req, res) => { try { const b = await prisma.booking.findMany({ orderBy: { entryTime: 'desc' }, include: { spot: true, parking: true } }); res.json(b); } catch(e) { res.status(500).json({error:e.message}); } });
app.put('/api/admin/bookings/:id/status', async (req, res) => {
    try {
        const { id } = req.params; const { status } = req.body;
        const booking = await prisma.booking.findUnique({ where: { id } });
        const u = await prisma.booking.update({ where: { id }, data: { status } });
        if (status === 'REJECTED') await prisma.spot.update({ where: { id: booking.spotId }, data: { status: 'BLOCKED' } });
        res.json(u);
    } catch(e) { res.status(500).json({error:e.message}); }
});
app.get('/api/admin/locations', async (req, res) => { const l = await prisma.parking.findMany({ include: { _count: { select: { spots: true } } } }); res.json(l); });
app.get('/api/admin/locations/:id/spots', async (req, res) => { const s = await prisma.spot.findMany({ where: { parkingId: req.params.id }, orderBy: { code: 'asc' } }); res.json(s); });
app.put('/api/admin/spots/:id', async (req, res) => {
  const { id } = req.params; const b = req.body;
  const d = { ownerName: b.ownerName, ownerUnit: b.ownerUnit, ownerPhone: b.ownerPhone, ownerEmail: b.ownerEmail, isRentable: b.isRentable, availableFrom: b.availableFrom ? new Date(b.availableFrom) : null, availableUntil: b.availableUntil ? new Date(b.availableUntil) : null, customPriceDaily: b.customPriceDaily ? parseFloat(b.customPriceDaily) : null, customPriceMonthly: b.customPriceMonthly ? parseFloat(b.customPriceMonthly) : null };
  const u = await prisma.spot.update({ where: { id }, data: d }); res.json(u);
});

app.listen(PORT, '0.0.0.0', () => { console.log(`🚨 SERVER V14 (FINANCIAL + TAX) RODANDO NA PORTA ${PORT}`); });
