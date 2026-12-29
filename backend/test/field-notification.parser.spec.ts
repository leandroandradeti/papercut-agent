import { readFileSync } from 'fs';
import * as path from 'path';
import {
  isFieldNotification,
  parseFieldNotificationContent,
} from '../src/notification-ingestion/field-notification.parser';

const readFixture = (fileName: string) =>
  readFileSync(path.join(process.cwd(), 'test', 'fixtures', fileName), 'utf8');

describe('Field notification parser', () => {
  it('recognizes PaperCut Agent notification subjects', () => {
    expect(isFieldNotification('PaperCut Agent — Notificação')).toBe(true);
    expect(isFieldNotification('papercut agent notificação')).toBe(true);
    expect(isFieldNotification('Relatório da operação')).toBe(false);
  });

  it('parses a supply reading', () => {
    const result = parseFieldNotificationContent(
      readFixture('papercut-supply-reading.html'),
    );

    expect(result.supplyReadings).toEqual([
      {
        assetName: 'Gerador G-01',
        supplyType: 'Diesel',
        percentage: 5,
        classification: 'NEW',
      },
    ]);
  });

  it('parses multiple supplies from the same line', () => {
    const result = parseFieldNotificationContent(
      readFixture('papercut-supply-multiple.html'),
    );

    expect(result.supplyReadings).toHaveLength(2);
    expect(result.supplyReadings[0].assetName).toBe('Bomba B-02');
    expect(result.supplyReadings[0].supplyType).toBe('Oil');
    expect(result.supplyReadings[1].supplyType).toBe('Filter');
  });

  it('parses an asset incident', () => {
    const result = parseFieldNotificationContent(
      readFixture('papercut-asset-incident.html'),
    );

    expect(result.assetIncidents).toHaveLength(1);
    expect(result.assetIncidents[0].assetName).toBe(
      'Gerador G-01 (Unidade Norte)',
    );
    expect(result.assetIncidents[0].incidentType).toBe(
      'Equipamento fora do ar',
    );
    expect(result.assetIncidents[0].openTasks).toBe(5);
  });

  it('parses empty and low supply thresholds', () => {
    const result = parseFieldNotificationContent(
      readFixture('papercut-supply-empty.html'),
    );

    expect(result.supplyReadings.map((item) => item.percentage)).toEqual([
      0, 1,
    ]);
  });
});
