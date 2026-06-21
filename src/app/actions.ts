'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function claimDailyReward(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) throw new Error("User not found");

  const now = new Date();
  const lastClaim = new Date(user.lastRewardClaimedAt);
  const diffInHours = (now.getTime() - lastClaim.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 24) {
    throw new Error("Reward already claimed today. Come back later!");
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      euros: { increment: 50 },
      lastRewardClaimedAt: now,
    },
  });

  revalidatePath('/');
  return { success: true, message: "Claimed 50 Euros!" };
}

export async function upgradeGenerator(generatorId: string, userId: string) {
  const generator = await prisma.generator.findUnique({
    where: { id: generatorId },
  });

  if (!generator || generator.userId !== userId) {
    throw new Error("Generator not found");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.goldPieces < generator.upgradeCost) {
    throw new Error("Not enough Gold Pieces to upgrade!");
  }

  const newLevel = generator.level + 1;
  const newUpgradeCost = Math.floor(generator.upgradeCost * 1.5);
  const newBaseRate = generator.baseRate + 5;

  await prisma.$transaction([
    prisma.generator.update({
      where: { id: generatorId },
      data: {
        level: newLevel,
        upgradeCost: newUpgradeCost,
        baseRate: newBaseRate,
      },
    }),
    prisma.user.update({
      where: { id: userId },
      data: {
        goldPieces: { decrement: generator.upgradeCost },
      },
    }),
  ]);

  revalidatePath('/');
  return { success: true };
}

export async function contributeToTreasury(userId: string, ringId: string, amount: number, currency: 'GOLD_PIECES' | 'EUROS') {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) throw new Error("User not found");

  if (currency === 'GOLD_PIECES' && user.goldPieces < amount) throw new Error("Not enough Gold Pieces!");
  if (currency === 'EUROS' && user.euros < amount) throw new Error("Not enough Euros!");

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        goldPieces: currency === 'GOLD_PIECES' ? { decrement: amount } : undefined,
        euros: currency === 'EUROS' ? { decrement: amount } : undefined,
      },
    }),
    prisma.contribution.create({
      data: {
        userId,
        ringId,
        amount,
        currency,
      },
    }),
    prisma.treasury.update({
      where: { ringId },
      data: {
        balance: { increment: amount },
      },
    }),
  ]);

  revalidatePath('/');
  return { success: true };
}

export async function login(nickname: string, password?: string) {
  if (!password) throw new Error("Password required");
  
  const user = await prisma.user.findUnique({
    where: { nickname },
    include: { 
      generators: true,
      ring: {
        include: {
          treasury: true,
          proposals: true
        }
      },
      proposals: true,
      contributions: true
    },
  });

  if (!user) throw new Error("User not found");
  
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) throw new Error("Invalid password");

  const { password: _, ...userWithoutPassword } = user;
  return { success: true, user: userWithoutPassword };
}

export async function register(nickname: string, countryFlag: string, password?: string) {
  if (!password) throw new Error("Password required");
  
  const existing = await prisma.user.findUnique({ where: { nickname } });
  if (existing) throw new Error("Nickname already taken");

  const hashedPassword = await bcrypt.hash(password, 10);
  const colors = ['bg-cyan-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-indigo-500', 'bg-fuchsia-500'];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  const randomX = (Math.random() - 0.5) * 600;
  const randomY = (Math.random() - 0.5) * 400;

  const user = await prisma.user.create({
    data: {
      nickname,
      password: hashedPassword,
      countryFlag,
      euros: 100,
      goldPieces: 50,
      mapX: randomX,
      mapY: randomY,
      color: randomColor,
      ringId: 'default-syndicate',
      generators: {
        create: [
          {
            name: 'Basic Extractor',
            type: 'MINER',
            baseRate: 5,
            level: 1,
            upgradeCost: 100
          }
        ]
      }
    },
    include: { 
      generators: true,
      ring: {
        include: {
          treasury: true,
          proposals: true
        }
      },
      proposals: true,
      contributions: true
    },
  });

  const { password: _, ...userWithoutPassword } = user;
  return { success: true, user: userWithoutPassword };
}

// NEW MECHANIC: Work to earn Euros
export async function performWork(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("User not found");

  // Simple work mechanic: earn 10 euros
  await prisma.user.update({
    where: { id: userId },
    data: {
      euros: { increment: 10 }
    }
  });

  revalidatePath('/');
  return { success: true, message: "Earned 10 Euros!" };
}

// NEW MECHANIC: Buy new generator
export async function buyGenerator(userId: string, name: string, type: string, cost: number) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.euros < cost) throw new Error("Not enough Euros!");

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { euros: { decrement: cost } }
    }),
    prisma.generator.create({
      data: {
        userId,
        name,
        type,
        baseRate: 5,
        level: 1,
        upgradeCost: 100
      }
    })
  ]);

  revalidatePath('/');
  return { success: true };
}
