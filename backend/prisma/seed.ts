import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const developmentNotificationId = 'local-2026-01-01';

async function seedDevelopmentData() {
  const now = new Date();
  const developmentNotification = await prisma.processedNotification.upsert({
    where: { externalId: developmentNotificationId },
    update: { status: 'PROCESSED', processedAt: now },
    create: {
      externalId: developmentNotificationId,
      subject: '[LOCAL] Resumo operacional',
      receivedAt: now,
      processedAt: now,
      status: 'PROCESSED',
    },
  });

  const developmentAssets = [
    { label: 'Gerador G-01', site: 'Unidade Norte' },
    { label: 'Bomba B-02', site: 'Estação Central' },
    { label: 'Sensor S-03', site: 'Base Sul' },
  ];
  const assets = new Map<string, string>();

  for (const assetData of developmentAssets) {
    const asset = await prisma.fieldAsset.upsert({
      where: { label: assetData.label },
      update: { site: assetData.site },
      create: assetData,
    });
    assets.set(asset.label, asset.id);
  }

  const developmentSupplies = [
    { asset: 'Gerador G-01', supplyType: 'Diesel', percentage: 0 },
    { asset: 'Gerador G-01', supplyType: 'Óleo', percentage: 12 },
    { asset: 'Bomba B-02', supplyType: 'Filtro', percentage: 68 },
    { asset: 'Sensor S-03', supplyType: 'Bateria', percentage: 42 },
  ];
  const supplyIds = new Map<string, string>();

  for (const supplyData of developmentSupplies) {
    const assetId = assets.get(supplyData.asset);
    if (!assetId) {
      throw new Error(`Ativo local não encontrado: ${supplyData.asset}`);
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
        sourceNotificationId: developmentNotification.externalId,
      },
    });

    if (!existingReading) {
      await prisma.supplyReading.create({
        data: {
          supplyLevelId: supplyLevel.id,
          percentage: supplyData.percentage,
          sourceNotificationId: developmentNotification.externalId,
          classification:
            supplyData.percentage === 0 ? 'EMPTY' : 'LOW',
          recordedAt: now,
        },
      });
    }
  }

  const generatorId = assets.get('Gerador G-01');
  if (!generatorId) {
    throw new Error('Ativo local não encontrado: Gerador G-01');
  }

  const existingIncident = await prisma.assetIncident.findFirst({
    where: {
      assetId: generatorId,
      sourceNotificationId: developmentNotification.externalId,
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
        sourceNotificationId: developmentNotification.externalId,
      },
    });
  }

  const vendor = await prisma.vendor.findFirst({
    where: { name: 'Fornecedor de Reposição' },
  });
  const developmentVendor =
    vendor ??
    (await prisma.vendor.create({
      data: {
        name: 'Fornecedor de Reposição',
        email: 'suprimentos@papercut-agent.local',
      },
    }));

  const emptySupplyId = supplyIds.get('Gerador G-01:Diesel');
  if (!emptySupplyId) {
    throw new Error('Insumo local vazio não encontrado');
  }

  const existingRequest = await prisma.restockRequest.findFirst({
    where: { supplyLevelId: emptySupplyId, status: 'PENDING' },
  });

  if (!existingRequest) {
    await prisma.restockRequest.create({
      data: {
        supplyLevelId: emptySupplyId,
        vendorId: developmentVendor.id,
        status: 'PENDING',
        requestedAt: now,
      },
    });
  }

  return {
    assets: developmentAssets.length,
    supplies: developmentSupplies.length,
    notifications: 1,
  };
}

seedDevelopmentData()
  .then((result) => {
    console.log(
      `Dados locais de desenvolvimento carregados: ${result.assets} ativos, ${result.supplies} insumos, ${result.notifications} notificação.`,
    );
  })
  .catch((error: unknown) => {
    console.error('Falha ao carregar dados locais de desenvolvimento:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
