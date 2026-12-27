import { readFileSync } from 'fs';
import * as path from 'path';
import {
  isFieldNotification,
  parseFieldNotificationContent,
} from '../src/notification-ingestion/field-notification.parser';

const readFixture = (fileName: string) =>
  readFileSync(path.join(process.cwd(), 'test', 'fixtures', fileName), 'utf8');

describe('Field notification parser', () => {
  it('recognizes DemoField notification subjects', () => {
    expect(isFieldNotification('DemoField Operations — Notificação')).toBe(true);
    expect(isFieldNotification('demofield operations notificação')).toBe(true);
    expect(isFieldNotification('Relatório da operação')).toBe(false);
  });

  it('parses a supply reading', () => {
    const result = parseFieldNotificationContent(
      readFixture('demofield-supply-reading.html'),
    );

    expect(result.supplyReadings).toEqual([
      {
        assetName: 'Generator Alpha',
        supplyType: 'Diesel',
        percentage: 5,
        classification: 'NEW',
      },
    ]);
  });

  it('parses multiple supplies from the same line', () => {
    const result = parseFieldNotificationContent(
      readFixture('demofield-supply-multiple.html'),
    );

    expect(result.supplyReadings).toHaveLength(2);
    expect(result.supplyReadings[0].assetName).toBe('Pump Beta');
    expect(result.supplyReadings[0].supplyType).toBe('Oil');
    expect(result.supplyReadings[1].supplyType).toBe('Filter');
  });

  it('parses an asset incident', () => {
    const result = parseFieldNotificationContent(
      readFixture('demofield-asset-incident.html'),
    );

    expect(result.assetIncidents).toHaveLength(1);
    expect(result.assetIncidents[0].assetName).toBe(
      'Generator Alpha (Unidade Norte)',
    );
    expect(result.assetIncidents[0].incidentType).toBe(
      'Equipamento fora do ar',
    );
    expect(result.assetIncidents[0].openTasks).toBe(5);
  });

  it('parses empty and low supply thresholds', () => {
    const result = parseFieldNotificationContent(
      readFixture('demofield-supply-empty.html'),
    );

    expect(result.supplyReadings.map((item) => item.percentage)).toEqual([
      0, 1,
    ]);
  });
});
