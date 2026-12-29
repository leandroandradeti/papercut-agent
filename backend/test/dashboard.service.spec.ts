jest.mock('@nestjs/common', () => {
  class BadRequestException extends Error {}
  class NotFoundException extends Error {}
  return {
    Injectable: () => (target: unknown) => target,
    BadRequestException,
    NotFoundException,
  };
});

import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DashboardService } from '../src/dashboard/dashboard.service';
import { PrismaService } from '../src/database/prisma.service';

describe('DashboardService', () => {
  const createService = (restockRequest: Record<string, jest.Mock>) => {
    const prisma = {
      restockRequest,
    } as unknown as PrismaService;
    return new DashboardService(prisma);
  };

  it('rejects sending a request that is no longer pending', async () => {
    const findUnique = jest.fn().mockResolvedValue({
      id: 'request-1',
      status: 'SENT',
    });
    const service = createService({ findUnique });

    await expect(service.sendRequest('request-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects resolving an unknown request', async () => {
    const findUnique = jest.fn().mockResolvedValue(null);
    const service = createService({ findUnique });

    await expect(service.resolveRequest('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('marks a pending request as sent', async () => {
    const findUnique = jest.fn().mockResolvedValue({
      id: 'request-1',
      status: 'PENDING',
    });
    const update = jest.fn().mockResolvedValue({
      id: 'request-1',
      status: 'SENT',
    });
    const service = createService({ findUnique, update });

    await expect(service.sendRequest('request-1')).resolves.toMatchObject({
      status: 'SENT',
    });
    expect(update).toHaveBeenCalledWith({
      where: { id: 'request-1' },
      data: expect.objectContaining({ status: 'SENT', sentAt: expect.any(Date) }),
    });
  });

  it('allows resolving a request that was marked as sent', async () => {
    const findUnique = jest.fn().mockResolvedValue({
      id: 'request-1',
      status: 'SENT',
    });
    const update = jest.fn().mockResolvedValue({
      id: 'request-1',
      status: 'RESOLVED',
    });
    const service = createService({ findUnique, update });

    await expect(service.resolveRequest('request-1')).resolves.toMatchObject({
      status: 'RESOLVED',
    });
  });
});
