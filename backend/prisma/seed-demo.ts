import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const demoEmailId = 'demo-monitor-2026-10-01';

async function seedDemoData() {
  const now = new Date();
  const demoEmail = await prisma.processedEmail.upsert({
    where: { externalId: demoEmailId },
    update: {
      status: 'PROCESSED',
      processedAt: now,
    },
    create: {
      externalId: demoEmailId,
      subject: '[DEMO] Resumo de monitoramento PaperCut',
      receivedAt: now,
      processedAt: now,
      status: 'PROCESSED',
    },
  });

  const demoPrinters = [
    { name: 'DEMO - Financeiro', location: 'Escritório' },
    { name: 'DEMO - Recepção', location: 'Entrada principal' },
    { name: 'DEMO - Expedição', location: 'Centro de distribuição' },
  ];
  const printers = new Map<string, string>();

  for (const printerData of demoPrinters) {
    const printer = await prisma.printer.upsert({
      where: { name: printerData.name },
      update: { location: printerData.location },
      create: printerData,
    });
    printers.set(printer.name, printer.id);
  }

  const demoToners = [
    { printer: 'DEMO - Financeiro', color: 'Preto', percentage: 0 },
    { printer: 'DEMO - Financeiro', color: 'Ciano', percentage: 12 },
    { printer: 'DEMO - Recepção', color: 'Magenta', percentage: 68 },
    { printer: 'DEMO - Expedição', color: 'Amarelo', percentage: 42 },
  ];
  const tonerIds = new Map<string, string>();

  for (const tonerData of demoToners) {
    const printerId = printers.get(tonerData.printer);
    if (!printerId) throw new Error(`Impressora demo não encontrada: ${tonerData.printer}`);

    const toner = await prisma.toner.upsert({
      where: { printerId_color: { printerId, color: tonerData.color } },
      update: {
        currentPercentage: tonerData.percentage,
        lastSeenAt: now,
        notificationStatus: tonerData.percentage === 0 ? 'EMPTY' : 'MONITORING',
      },
      create: {
        printerId,
        color: tonerData.color,
        currentPercentage: tonerData.percentage,
        lastSeenAt: now,
        notificationStatus: tonerData.percentage === 0 ? 'EMPTY' : 'MONITORING',
      },
    });
    tonerIds.set(`${tonerData.printer}:${tonerData.color}`, toner.id);

    const existingReading = await prisma.tonerReading.findFirst({
      where: { tonerId: toner.id, sourceEmailId: demoEmail.externalId },
    });
    if (!existingReading) {
      await prisma.tonerReading.create({
        data: {
          tonerId: toner.id,
          percentage: tonerData.percentage,
          sourceEmailId: demoEmail.externalId,
          notificationType: tonerData.percentage === 0 ? 'EMPTY' : 'LOW',
          recordedAt: now,
        },
      });
    }
  }

  const financePrinterId = printers.get('DEMO - Financeiro');
  if (!financePrinterId) throw new Error('Impressora demo não encontrada: Financeiro');

  const existingError = await prisma.printerError.findFirst({
    where: { printerId: financePrinterId, sourceEmailId: demoEmail.externalId },
  });
  if (!existingError) {
    await prisma.printerError.create({
      data: {
        printerId: financePrinterId,
        errorType: 'Dispositivo está fora do ar',
        location: 'Escritório',
        queuedJobs: 7,
        detectedAt: now,
        sourceEmailId: demoEmail.externalId,
      },
    });
  }

  const emptyTonerId = tonerIds.get('DEMO - Financeiro:Preto');
  if (!emptyTonerId) throw new Error('Toner demo vazio não encontrado');

  const existingRequest = await prisma.replenishmentRequest.findFirst({
    where: { tonerId: emptyTonerId, status: 'PENDING' },
  });
  if (!existingRequest) {
    await prisma.replenishmentRequest.create({
      data: { tonerId: emptyTonerId, status: 'PENDING', requestedAt: now },
    });
  }

  return { printers: demoPrinters.length, toners: demoToners.length, emails: 1 };
}

seedDemoData()
  .then((result) => {
    console.log(`Dados de demonstração carregados: ${result.printers} impressoras, ${result.toners} toners, ${result.emails} email.`);
  })
  .catch((error: unknown) => {
    console.error('Falha ao carregar dados de demonstração:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });