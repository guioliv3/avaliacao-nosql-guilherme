# Capturas dos resultados da coleção Postman

Capturas feitas com Playwright de um relatório HTML que reproduz os resultados reais do Newman. Não são capturas da interface do aplicativo Postman. Os textos de saída foram preservados; a apresentação foi organizada por grupo.

[Coleção](../postman.collection.json) | [Saída original](evidencias-postman-final.txt) | [XML](evidencias-postman-final.xml) | [Relatório visual](relatorio-visual.html)

## 1. Verificações finais - conexão

Verifica HTTP 200, status ok e database true no health check da API.

![Resultados - grupo 1](imagens/grupo-01.png)

## 2. TODO 1 e 2 - modelo, criação e consulta

Demonstra rejeição de preço e estoque negativos, criação válida, consulta por ID e erros 400/404.

![Resultados - grupo 2](imagens/grupo-02.png)

## 3. TODO 3 - filtros seguros

Demonstra igualdade, intervalo, estoque máximo, regex segura, AND/OR, existência e rejeição de filtro arbitrário.

![Resultados - grupo 3](imagens/grupo-03.png)

## 4. TODO 4 - atualizar e desativar

Demonstra atualização com $set/$inc, bloqueio de estoque negativo e operadores arbitrários, desativação e consulta posterior.

![Resultados - grupo 4](imagens/grupo-04.png)

## 5. TODO 5 - paginacao

Demonstra valores padrão, segunda página, limite máximo de 50, erro em página inválida e ordenação estável.

![Resultados - grupo 5](imagens/grupo-05.png)

## 6. TODO 6 - aggregation

Demonstra o relatório por categoria e registra o resumo da execução completa: 31 requisições, 32 asserções, zero falhas.

![Resultados - grupo 6](imagens/grupo-06.png)
