import { Module } from '@nestjs/common';
import { FileMailProvider } from './file-mail-provider.service';
import { GraphMailProvider } from './graph-mail-provider.service';
import { MAIL_PROVIDER, MailProvider } from './mail-provider.interface';

@Module({
  providers: [
    FileMailProvider,
    GraphMailProvider,
    { provide: MAIL_PROVIDER, useClass: GraphMailProvider },
    { provide: MailProvider, useClass: GraphMailProvider },
  ],
  exports: [MailProvider, FileMailProvider, GraphMailProvider, MAIL_PROVIDER],
})
export class MailModule {}
