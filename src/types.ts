import { 
  User as PrismaUser, 
  Generator as PrismaGenerator, 
  Ring as PrismaRing,
  Proposal as PrismaProposal,
  Treasury as PrismaTreasury
} from '@prisma/client';

export type Generator = PrismaGenerator;
export type Proposal = PrismaProposal;
export type Ring = PrismaRing & {
  members: User[];
  treasury?: PrismaTreasury | null;
  proposals: Proposal[];
};

export type User = Omit<PrismaUser, 'password'> & { // Hide password in type
  generators: Generator[];
  ring?: PrismaRing | null;
  proposals?: Proposal[];
};

export type Syndicate = PrismaRing & {
  treasury: PrismaTreasury | null;
  proposals: Proposal[];
  members: { id: string, nickname: string }[];
  collectedGold: number;
};

export type GameData = {
  users: {
    id: string;
    nickname: string;
    countryFlag: string;
    mapX: number;
    mapY: number;
    color: string;
  }[];
  syndicate: Syndicate | null;
};
