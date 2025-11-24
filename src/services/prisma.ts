// Wrapper que usa Prisma real quando disponível, senão usa mock em memória
// ============================================================================

import mockPrisma, {
  type PatientData,
  type AssessmentData,
  type MetricsData,
  type ClinicalIntakeData,
} from './prismaMock.js';

// Re-export types
export type { PatientData, AssessmentData, MetricsData, ClinicalIntakeData };

// Tenta importar o Prisma Client real
let prisma: typeof mockPrisma;
let usingRealPrisma = false;

try {
  // Tenta importar o Prisma Client gerado
  const { PrismaClient } = await import('@prisma/client');
  prisma = new PrismaClient() as unknown as typeof mockPrisma;
  usingRealPrisma = true;
  console.log('✅ Usando Prisma Client real com banco SQLite');
} catch {
  // Se falhar, usa o mock em memória
  prisma = mockPrisma;
  console.log('⚠️  Prisma Client não disponível, usando mock em memória');
  console.log('   Para usar banco real, execute: npx prisma generate && npx prisma db push');
}

export { usingRealPrisma };
export default prisma;
