export type NotificationClassification = 'NEW' | 'PREVIOUSLY_NOTIFIED';

export interface SupplyReading {
  assetName: string;
  supplyType: string;
  percentage: number;
  classification?: NotificationClassification;
}

export interface AssetIncidentEvent {
  assetName: string;
  site?: string;
  incidentType: string;
  openTasks?: number;
  detectedAt: Date;
}

export interface FieldNotificationContent {
  supplyReadings: SupplyReading[];
  assetIncidents: AssetIncidentEvent[];
}

const PAPERCUT_PATTERN =
  /papercut\s*agent\s*(?:[-–—]\s*)?(?:monitoramento\s*operacional\s*)?notifica[cç][aã]o/i;

export function isFieldNotification(subject: string): boolean {
  return PAPERCUT_PATTERN.test((subject ?? '').trim());
}

function normalizeAssetName(value: string): string {
  return value.replace(/^.*?\\/, '').trim();
}

function extractClassification(body: string): NotificationClassification {
  const normalized = body.toLowerCase();

  if (
    normalized.includes('notificada anteriormente') ||
    normalized.includes('previously notified')
  ) {
    return 'PREVIOUSLY_NOTIFIED';
  }

  return 'NEW';
}

export function parseFieldNotificationContent(body: string): FieldNotificationContent {
  const normalizedBody = (body ?? '').replace(/\r/g, '');
  const supplyReadings: SupplyReading[] = [];
  const assetIncidents: AssetIncidentEvent[] = [];

  const supplyLines = normalizedBody
    .split('\n')
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        /(\\|[A-Za-zÀ-ÿ])[A-Za-zÀ-ÿ0-9\s./()_-]+:\s*\d+%/.test(line) &&
        !line.toLowerCase().includes('foi identificado um incidente'),
    );

  for (const line of supplyLines) {
    const matches = [...line.matchAll(/([A-Za-zÀ-ÿ]+)\s*:\s*(\d+)%/g)];

    if (matches.length === 0) {
      continue;
    }

    const assetName = normalizeAssetName(line.slice(0, matches[0].index ?? 0).trim());

    if (!assetName) {
      continue;
    }

    for (const match of matches) {
      const supplyType = match[1]?.trim() ?? '';
      const percentage = Number(match[2] ?? '0');

      if (!supplyType) {
        continue;
      }

      supplyReadings.push({
        assetName,
        supplyType,
        percentage,
        classification: extractClassification(normalizedBody),
      });
    }
  }

  const incidentText = normalizedBody.match(
    /Foi identificado um incidente no ativo.*?\n\s*Ativo:\s*(.+?)\n\s*Local:\s*(.*?)\n\s*Tipo de incidente:\s*(.+?)\n\s*Tarefas pendentes:\s*(\d+)/s,
  );

  if (incidentText) {
    const [, assetName, site, incidentType, openTasks] = incidentText;
    assetIncidents.push({
      assetName: normalizeAssetName(assetName.trim()),
      site: site?.trim() || undefined,
      incidentType: incidentType.trim(),
      openTasks: Number(openTasks),
      detectedAt: new Date(),
    });
  }

  return { supplyReadings, assetIncidents };
}
