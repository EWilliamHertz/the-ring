import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        nickname: true,
        countryFlag: true,
        mapX: true,
        mapY: true,
        color: true,
      }
    });

    const syndicate = await prisma.ring.findFirst({
      include: {
        treasury: true,
        proposals: true,
        members: {
           select: { id: true, nickname: true }
        }
      }
    });

    // Real contributions
    const contributions = await prisma.contribution.findMany({
      where: { ringId: syndicate?.id },
      select: { amount: true }
    });
    const collectedGold = contributions.reduce((sum, c) => sum + c.amount, 0);

    return NextResponse.json({
      users,
      syndicate: syndicate ? {
        ...syndicate,
        collectedGold
      } : null
    });
  } catch (error) {
    console.error("Game API Error:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
