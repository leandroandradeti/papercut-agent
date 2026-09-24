export type NotificationType = 'NEW' | 'PREVIOUSLY_NOTIFIED';

export interface TonerReading {
  printerName: string;
  tonerColor: string;
  percentage: number;
  notificationType?: NotificationType;
}

export interface PrinterErrorEvent {
  printerName: string;
  location?: string;
  errorType: string;
  queuedJobs?: number;
  detectedAt: Date;
}

export interface PaperCutEmailContent {
  tonerReadings: TonerReading[];
  printerErrors: PrinterErrorEvent[];
}

const PAPER_CUT_PATTERN = /papercut\s*mf\s*notifica[cç][aã]o/i;

export function isPaperCutNotification(subject: string): boolean {
  return PAPER_CUT_PATTERN.test((subject ?? '').trim());
}

function normalizePrinterName(value: string): string {
  return value.replace(/^.*?\\/, '').trim();
}

function extractNotificationType(body: string): NotificationType {
  const normalized = body.toLowerCase();

  if (normalized.includes('notificada anteriormente') || normalized.includes('previously notified')) {
    return 'PREVIOUSLY_NOTIFIED';
  }

  return 'NEW';
}

export function parsePaperCutEmailContent(body: string): PaperCutEmailContent {
  const normalizedBody = (body ?? '').replace(/\r/g, '');
  const tonerReadings: TonerReading[] = [];
  const printerErrors: PrinterErrorEvent[] = [];

  const tonerLines = normalizedBody
    .split('\n')
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        /(\\|[A-Za-zÀ-ÿ])[A-Za-zÀ-ÿ0-9\s./()_-]+:\s*\d+%/.test(line) &&
        !line.toLowerCase().includes('foi detetado um erro'),
    );

  for (const line of tonerLines) {
    const matches = [...line.matchAll(/([A-Za-zÀ-ÿ]+)\s*:\s*(\d+)%/g)];

    if (matches.length === 0) {
      continue;
    }

    const printerName = normalizePrinterName(line.slice(0, matches[0].index ?? 0).trim());

    if (!printerName) {
      continue;
    }

    for (const match of matches) {
      const tonerColor = match[1]?.trim() ?? '';
      const percentage = Number(match[2] ?? '0');

      if (!tonerColor) {
        continue;
      }

      tonerReadings.push({
        printerName,
        tonerColor,
        percentage,
        notificationType: extractNotificationType(normalizedBody),
      });
    }
  }

  const errorText = normalizedBody.match(/Foi detetado um erro na impressora.*?\n\s*Impressora:\s*(.+?)\n\s*Localização:\s*(.*?)\n\s*Tipo de erro:\s*(.+?)\n\s*Trabalhos na fila:\s*(\d+)/s);
  if (errorText) {
    const [, printerName, location, errorType, queuedJobs] = errorText;
    printerErrors.push({
      printerName: normalizePrinterName(printerName.trim()),
      location: location?.trim() || undefined,
      errorType: errorType.trim(),
      queuedJobs: Number(queuedJobs),
      detectedAt: new Date(),
    });
  }

  return { tonerReadings, printerErrors };
}
