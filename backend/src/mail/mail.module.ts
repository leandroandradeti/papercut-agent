import { Module } from '@nestjs/common';
import { FileMailProvider } from './file-mail-provider.service';
import { MAIL_PROVIDER, MailProvider } from './mail-provider.interface';

@Module({
  providers: [
    FileMailProvider,
    { provide: MAIL_PROVIDER, useClass: FileMailProvider },
    { provide: MailProvider, useClass: FileMailProvider },
  ],
  exports: [MailProvider, FileMailProvider],
})
export class MailModule {}
