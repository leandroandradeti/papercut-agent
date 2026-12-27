import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const demoNotificationId = 'demo-field-2026-01-01';

async function seedDemoData() {
  const now = new Date();
  const demoNotification = await prisma.processedNotification.upsert({
    where: { externalId: demoNotificationId },
    update: { status: 'PROCESSED', processedAt: now },
    create: {
      externalId: demoNotificationId,
      subject: '[DEMO] Resumo de operações DemoField',
      receivedAt: now,
      processedAt: now,
      status: 'PROCESSED',
    },
  });

  const demoAssets = [
    { label: 'DEMO - Gerador Alfa', site: 'Unidade Norte' },
    { label: 'DEMO - Bomba Beta', site: 'Estação Central' },
    { label: 'DEMO - Sensor Gama', site: 'Base Sul' },
  ];
  const assets = new Map<string, string>();

  for (const assetData of demoAssets) {
    const asset = await prisma.fieldAsset.upsert({
      where: { label: assetData.label },
      update: { site: assetData.site },
      create: assetData,
    });
    assets.set(asset.label, asset.id);
  }

  const demoSupplies = [
    { asset: 'DEMO - Gerador Alfa', supplyType: 'Diesel', percentage: 0 },
    { asset: 'DEMO - Gerador Alfa', supplyType: 'Óleo', percentage: 12 },
    { asset: 'DEMO - Bomba Beta', supplyType: 'Filtro', percentage: 68 },
    { asset: 'DEMO - Sensor Gama', supplyType: 'Bateria', percentage: 42 },
  ];
  const supplyIds = new Map<string, string>();

  for (const supplyData of demoSupplies) {
    const assetId = assets.get(supplyData.asset);
    if (!assetId) {
      throw new Error(`Ativo demo não encontrado: ${supplyData.asset}`);
    }

    const supplyLevel = await prisma.supplyLevel.upsert({
      where: {
        assetId_supplyType: {
          assetId,
          supplyType: supplyData.supplyType,
        },
      },
      update: {
        currentPercentage: supplyData.percentage,
        lastSeenAt: now,
        notificationStatus:
          supplyData.percentage === 0 ? 'EMPTY' : 'MONITORING',
      },
      create: {
        assetId,
        supplyType: supplyData.supplyType,
        currentPercentage: supplyData.percentage,
        lastSeenAt: now,
        notificationStatus:
          supplyData.percentage === 0 ? 'EMPTY' : 'MONITORING',
      },
    });
    supplyIds.set(`${supplyData.asset}:${supplyData.supplyType}`, supplyLevel.id);

    const existingReading = await prisma.supplyReading.findFirst({
      where: {
        supplyLevelId: supplyLevel.id,
        sourceNotificationId: demoNotification.externalId,
      },
    });

    if (!existingReading) {
      await prisma.supplyReading.create({
        data: {
          supplyLevelId: supplyLevel.id,
          percentage: supplyData.percentage,
          sourceNotificationId: demoNotification.externalId,
          classification:
            supplyData.percentage === 0 ? 'EMPTY' : 'LOW',
          recordedAt: now,
        },
      });
    }
  }

  const generatorId = assets.get('DEMO - Gerador Alfa');
  if (!generatorId) {
    throw new Error('Ativo demo não encontrado: Gerador Alfa');
  }

  const existingIncident = await prisma.assetIncident.findFirst({
    where: {
      assetId: generatorId,
      sourceNotificationId: demoNotification.externalId,
    },
  });

  if (!existingIncident) {
    await prisma.assetIncident.create({
      data: {
        assetId: generatorId,
        incidentType: 'Equipamento fora do ar',
        site: 'Unidade Norte',
        openTasks: 7,
        detectedAt: now,
        sourceNotificationId: demoNotification.externalId,
      },
    });
  }

  const vendor = await prisma.vendor.findFirst({
    where: { name: 'Fornecedor Demonstrativo' },
  });
  const demoVendor =
    vendor ??
    (await prisma.vendor.create({
      data: {
        name: 'Fornecedor Demonstrativo',
        email: 'vendor@example.com',
      },
    }));

  const emptySupplyId = supplyIds.get('DEMO - Gerador Alfa:Diesel');
  if (!emptySupplyId) {
    throw new Error('Insumo demo vazio não encontrado');
  }

  const existingRequest = await prisma.restockRequest.findFirst({
    where: { supplyLevelId: emptySupplyId, status: 'PENDING' },
  });

  if (!existingRequest) {
    await prisma.restockRequest.create({
      data: {
        supplyLevelId: emptySupplyId,
        vendorId: demoVendor.id,
        status: 'PENDING',
        requestedAt: now,
      },
    });
  }

  return {
    assets: demoAssets.length,
    supplies: demoSupplies.length,
    notifications: 1,
  };
}

seedDemoData()
  .then((result) => {
    console.log(
      `Dados demonstrativos carregados: ${result.assets} ativos, ${result.supplies} insumos, ${result.notifications} notificação.`,
    );
  })
  .catch((error: unknown) => {
    console.error('Falha ao carregar dados demonstrativos:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
