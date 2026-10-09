# KAIZEN — PaperCut Agent Monitor

> Documento de apoio ao formulário **FO-QEMS-015 — Revisão 00**.  
> Este registro descreve o projeto PaperCut Agent Monitor deste repositório. O texto de referência sobre quadro de visitantes, calendário e slides não se aplica a este projeto e não foi usado como descrição da melhoria.

## Identificação

| Campo | Informação |
|---|---|
| **Nome da melhoria** | PaperCut Agent Monitor |
| **Área de melhoria** | TI |
| **Sugerido por** | Leandro Vieira |
| **Executado por** | Leandro Vieira |
| **Data da proposta** | 24/09/2026 |
| **Previsão** | 12/10/2026 |
| **Data de execução informada** | 09/10/2026 |
| **Tempo informado** | Antes: 20–40 min; hoje: 1–5 min |
| **Documento de referência** | FO-QEMS-015 |
| **Revisão do formulário** | 00 |
| **Data indicada no formulário** | 13/07/2026 |
| **Aprovações T/L, SV e MGR** | Pendente de preenchimento/aprovação |

**Observação sobre o tempo:** a faixa foi transcrita do formulário. O evento medido (por exemplo, triagem por notificação, atualização de dados ou outra atividade), o método de cronometragem e o número de observações devem ser confirmados antes de usar essa faixa como indicador oficial.

## Desperdícios abordados

Os desperdícios abaixo são os mais diretamente relacionados à melhoria; a classificação deve ser validada pela área:

| Desperdício | Aplicação ao processo |
|---|---|
| **3. Esperas** | Reduz a dependência de localizar e interpretar manualmente notificações para identificar níveis críticos de toner ou erros de impressora. |
| **5. Defeitos** | Ajuda a reduzir o risco de alertas importantes passarem despercebidos, mantendo dados e histórico centralizados. |
| **6. Movimentos desnecessários** | Evita alternar entre notificações e controles separados para conferir os equipamentos monitorados. |
| **7. Sobreprocessos** | Automatiza a leitura, classificação e apresentação de notificações PaperCut. |

## Condição anterior

O acompanhamento de notificações PaperCut dependia de consulta e interpretação manual das mensagens para identificar impressoras com erros e suprimentos em nível baixo ou esgotado. Esse fluxo podia exigir verificações repetidas e dificultar a visualização do histórico e das pendências.

> Validar e complementar esta descrição com o processo real praticado antes da implantação, incluindo responsáveis, frequência e registros utilizados.

## Melhoria executada

O PaperCut Agent Monitor automatiza etapas do acompanhamento de notificações do PaperCut MF:

1. Obtém notificações por e-mail quando a integração com Microsoft Graph está configurada.
2. Interpreta leituras de toner e eventos de erro de impressora.
3. Registra impressoras, níveis de toner, histórico de leituras, erros e solicitações de reposição.
4. Apresenta os dados em um painel web com busca, filtros e atualização de informações.
5. Emite eventos em tempo real pelo Socket.IO; o aplicativo Windows Overlay pode exibir alertas de toner.

A coleta automática depende da configuração das credenciais e da caixa de e-mail do Microsoft Graph. O painel e as demais funções dependem do backend e do banco de dados estarem disponíveis.

## Benefícios esperados

- Menor tempo para identificar e priorizar ocorrências de toner e erros.
- Visibilidade centralizada da situação das impressoras e das solicitações de reposição.
- Histórico digital para consulta e acompanhamento.
- Menor dependência de conferência manual repetitiva.
- Apresentação mais rápida e consistente dos dados para os usuários.
- Potencial redução de atrasos na reposição e de retrabalho causado por alertas não tratados.

Os benefícios são operacionais e não representam garantia de redução de custos ou eliminação de falhas. Devem ser confirmados por acompanhamento após a implantação.

## Yokoten — replicação da melhoria

**Proposta:** aplicável internamente a outras áreas, unidades ou grupos que utilizem PaperCut MF, após validar conectividade, formato das notificações, permissões, infraestrutura e responsáveis pelo atendimento dos alertas.

| Escopo | Situação |
|---|---|
| Interno | Aplicabilidade potencial |
| Externo | Não previsto nesta melhoria |
| Mesma área (TI) | Primeira candidata à replicação |
| Outra área | Avaliar conforme utilização do PaperCut e processo de reposição |

## Impactos

| Dimensão | Avaliação |
|---|---|
| **Produtividade** | Impacto positivo esperado pela automação da triagem e centralização das informações. |
| **Qualidade** | Impacto positivo esperado na visibilidade e rastreabilidade das ocorrências. |
| **Custo** | Potencial redução de horas de acompanhamento e de atrasos; retorno financeiro ainda não quantificado. |
| **Segurança** | Requer controle de acesso ao host e proteção das credenciais de integração, mantidas fora do código-fonte. |
| **Ambiental** | Sem impacto ambiental direto identificado; pode reduzir controles ou impressões auxiliares se estes forem utilizados atualmente. |
| **Segurança do trabalho** | Sem impacto direto identificado. |

## Documentação afetada

- **Instrução de trabalho:** preparar ou atualizar instruções de operação, inicialização, parada e resposta aos alertas.
- **Ajuda visual:** painel do monitor e alertas exibidos pelo Windows Overlay.
- **Outros:** configuração do backend, integração com Microsoft Graph, banco de dados, rede/firewall e procedimento de contingência.
- **Plano de controle:** avaliar com Qualidade se o monitoramento de toner e erros deve ser incorporado aos controles formais do processo.

## Cálculo do retorno econômico

O formulário de referência apresenta um cálculo baseado em configuração de quadro de visitantes (15 para 5 minutos e 3 visitas por semana). Esse cenário não corresponde ao PaperCut Agent Monitor e, portanto, não foi usado neste cálculo.

O formulário informa uma redução de tempo de **20–40 minutos para 1–5 minutos**, mas não identifica a atividade cronometrada nem o volume mensal. Para calcular o retorno deste projeto, registrar:

- **Atividade medida:** ______________________________________________
- **Tempo médio anterior por ocorrência:** ______ min
- **Tempo médio atual por ocorrência:** ______ min
- **Ocorrências médias por mês:** ______
- **Custo da hora do responsável (R$):** ______

Usar os mesmos critérios e período de observação antes e depois:

```text
Minutos economizados por mês =
  (tempo anterior por ocorrência - tempo atual por ocorrência)
  × ocorrências por mês

Horas economizadas por mês =
  minutos economizados por mês ÷ 60

Economia mensal estimada (R$) =
  horas economizadas por mês × custo da hora

Economia anual estimada (R$) =
  economia mensal estimada × 12
```

Não incluir custos evitados por reposição tardia ou indisponibilidade sem evidência e método de cálculo aprovados.

## Evidências e acompanhamento

Anexar ou referenciar, conforme o procedimento interno:

- captura do painel com dados de impressoras/toners;
- exemplo de alerta recebido no Windows Overlay;
- evidência de registro de leitura, erro ou solicitação de reposição;
- medição de tempo antes e depois, com atividade, amostra e período identificados.

| Verificação pós-implantação | Resultado |
|---|---|
| A coleta de notificações está ativa e sem falhas? | Pendente |
| Os alertas são apresentados aos responsáveis definidos? | Pendente |
| O processo anterior e a atividade cronometrada foram confirmados? | Pendente |
| O tempo antes/depois foi medido com o mesmo método? | Pendente |
| O cálculo econômico foi preenchido e revisado? | Pendente |
| A possibilidade de Yokoten foi avaliada? | Pendente |
