import { readFileSync } from 'fs';
import * as path from 'path';
import { isPaperCutNotification, parsePaperCutEmailContent } from '../src/papercut/papercut.parser';

const readFixture = (fileName: string) =>
  readFileSync(path.join(process.cwd(), 'test', 'fixtures', fileName), 'utf8');

describe('PaperCut parser', () => {
  it('recognizes PaperCut notification subjects with variations', () => {
    expect(isPaperCutNotification('PaperCut MF  Notificação')).toBe(true);
    expect(isPaperCutNotification('PaperCut MF Notificação')).toBe(true);
    expect(isPaperCutNotification('papercut mf notificação')).toBe(true);
    expect(isPaperCutNotification('PAPERCUT MF NOTIFICAÇÃO')).toBe(true);
  });

  it('parses a single toner reading from a fixture file', () => {
    const body = readFixture('papercut-toner-01.html');
    const result = parsePaperCutEmailContent(body);

    expect(result.tonerReadings).toEqual([
      {
        printerName: 'Printer SHIP P1',
        tonerColor: 'Ciano',
        percentage: 5,
        notificationType: 'NEW',
      },
    ]);
  });

  it('parses multiple toner readings from the same line in a fixture file', () => {
    const body = readFixture('papercut-toner-multiple.html');
    const result = parsePaperCutEmailContent(body);

    expect(result.tonerReadings).toHaveLength(2);
    expect(result.tonerReadings[0].printerName).toBe('Printer HR');
    expect(result.tonerReadings[0].tonerColor).toBe('Magenta');
    expect(result.tonerReadings[1].tonerColor).toBe('Amarelo');
  });

  it('parses printer errors and stores the queued jobs count', () => {
    const body = readFixture('papercut-printer-error.html');
    const result = parsePaperCutEmailContent(body);

    expect(result.printerErrors).toHaveLength(1);
    expect(result.printerErrors[0].printerName).toBe('HP DesignJet T525 (Plotter PROD)');
    expect(result.printerErrors[0].errorType).toBe('Dispositivo está fora do ar');
    expect(result.printerErrors[0].queuedJobs).toBe(5);
  });

  it('parses empty toner thresholds from fixtures', () => {
    const body = readFixture('papercut-toner-empty.html');
    const result = parsePaperCutEmailContent(body);

    expect(result.tonerReadings.map((item) => item.percentage)).toEqual([0, 1]);
  });

  it('ignores emails that are not PaperCut notifications', () => {
    expect(isPaperCutNotification('Relatório da impressora')).toBe(false);
  });
});
