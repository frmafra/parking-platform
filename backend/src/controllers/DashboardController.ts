import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class DashboardController {
  async getStats(req: Request, res: Response) {
    try {
      // Simplificamos: Buscamos sem ordenar por enquanto para garantir que funcione
      const parking = await prisma.parking.findFirst({
        include: { spots: true }
      });

      if (!parking) {
        return res.status(404).json({ message: 'Nenhum estacionamento encontrado' });
      }

      // Tipagem explícita (any) para evitar erros de TypeScript
      const spots = parking.spots;
      const totalSpots = spots.length;
      const occupied = spots.filter((s: any) => s.status === 'OCCUPIED').length;
      const revenue = occupied * 15.00;

      return res.json({
        parkingName: parking.name,
        address: parking.address,
        totalSpots,
        occupied,
        revenue,
        spots: spots.map((s: any) => ({
          id: s.id,
          code: s.code || 'Vaga', // Fallback se code for nulo
          status: s.status,
          type: s.type
        }))
      });
    } catch (error) {
      console.error("Erro no Dashboard:", error);
      return res.status(500).json({ message: 'Erro interno ao buscar dados' });
    }
  }
}
