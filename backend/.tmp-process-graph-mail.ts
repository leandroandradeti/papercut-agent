import { PrismaService } from './src/database/prisma.service';
import { GraphMailProvider } from './src/mail/graph-mail-provider.service';
import { PaperCutService } from './src/papercut/papercut.service';
import { PaperCutGateway } from './src/notifications/notifications.gateway';

async function main() {
  const prisma = new PrismaService();
  const gateway = new PaperCutGateway() as any;
  gateway.server = {
    emit: (event: string, payload: unknown) => {
      console.log('[SOCKET]', event, JSON.stringify(payload));
    },
  };

  const provider = new GraphMailProvider();
  const service = new PaperCutService(prisma, provider, gateway);

  console.log('Iniciando processamento de e-mails reais do Graph...');
  await service.processIncomingEmails();

  const emails = await prisma.processedEmail.findMany({
    take: 10,
    orderBy: { receivedAt: 'desc' },
  });

  const tonerCount = await prisma.toner.count();
  const errorCount = await prisma.printerError.count();

  console.log('EMAILS_PROCESSADOS', JSON.stringify(emails, null, 2));
  console.log('TONER_COUNT', tonerCount);
  console.log('ERROR_COUNT', errorCount);

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error('ERRO_PROCESSAMENTO', error);
  process.exit(1);
});
