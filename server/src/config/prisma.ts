import { env } from './env';

// ---------------------------------------------------------------------------
// Prisma client singleton
// At runtime this resolves to the real @prisma/client PrismaClient once
// `prisma generate` is run against a real database. The `any` cast here
// keeps TypeScript happy during builds without DB access.
// ---------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let PrismaClientClass: any;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  PrismaClientClass = require('@prisma/client').PrismaClient;
} catch {
  // Fallback stub used during CI/type-checking without generated client
  PrismaClientClass = class {
    $connect()    { return Promise.resolve(); }
    $disconnect() { return Promise.resolve(); }
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __prisma: InstanceType<typeof PrismaClientClass> | undefined;
}

export const prisma: InstanceType<typeof PrismaClientClass> =
  global.__prisma ??
  new PrismaClientClass({
    log: env.isDev ? ['query', 'warn', 'error'] : ['warn', 'error'],
  });

if (env.isDev) global.__prisma = prisma;
