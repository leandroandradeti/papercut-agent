import { Injectable } from '@nestjs/common';

@Injectable()
export class SupplierNotificationService {
  buildMessageForRequest(items: Array<{ printerName: string; tonerColor: string; percentage: number }>) {
    const body = items
      .map(
        (item) =>
          `Impressora: ${item.printerName}\nToner: ${item.tonerColor}\nNível: ${item.percentage}%\n`,
      )
      .join('\n');

    return `Assunto: Solicitação de reposição de toner - PaperCut\n\nPrezados,\n\nIdentificamos os seguintes toners esgotados:\n\n${body}\nSolicitamos a reposição dos itens acima.\n\nAtenciosamente,\nTI`;
  }
}
