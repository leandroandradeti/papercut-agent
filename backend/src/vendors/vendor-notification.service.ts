import { Injectable } from '@nestjs/common';

@Injectable()
export class VendorNotificationService {
  buildMessageForRequest(
    items: Array<{ assetName: string; supplyType: string; percentage: number }>,
  ) {
    const body = items
      .map(
        (item) =>
          `Ativo: ${item.assetName}\nInsumo: ${item.supplyType}\nNível: ${item.percentage}%\n`,
      )
      .join('\n');

    return `Assunto: Solicitação de reposição - PaperCut Agent\n\nPrezados,\n\nIdentificamos os seguintes insumos vazios:\n\n${body}\nSolicitamos a reposição dos itens acima.\n\nAtenciosamente,\nEquipe de Operações`;
  }
}
