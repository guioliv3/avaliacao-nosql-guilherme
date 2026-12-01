# Evidências do estudante

Nome: Guilherme Henrique de Oliveira
Turma: 3º DSM
Data: 30/11/2026

## 1. API e CRUD

- POST: `POST /api/products` retornou **201** e criou o produto `6b0e09f7c0e165346dca8262`. Preço ou estoque negativos retornaram **400**.
- GET por ID: a consulta do produto criado retornou **200**; ID malformado retornou **400** e ID inexistente, **404**.
- PATCH: o preço passou de 100 para 120 com `$set`, e o estoque de 5 para 3 com `$inc`. Uma redução que deixaria o estoque negativo retornou **400**.
- DELETE: retornou **200** e desativou o produto (`ativo=false`), confirmado por outro GET.

A API respondeu `{"status":"ok","database":true}` em `GET /api/health`. `npm run build` e `npm test` passaram. A [coleção Postman](postman/postman.collection.json) foi executada pelo Newman: [relatório completo](postman/evidencias/evidencias-postman-completo.txt) e [resultado XML](postman/evidencias/evidencias-postman-completo.xml), com **29 requisições, 30 asserções e 0 falhas**. Uma segunda execução em banco recém-criado teve o mesmo resultado ([relatório](postman/evidencias/evidencias-postman-banco-limpo.txt)). Há também [provas separadas por TODO](postman/evidencias/), além da [validação do modelo e índice](evidencias-modelo-todo-1.txt).

Após incluir o health check e a combinação lógica `$and` padrão na coleção, a [execução final](postman/evidencias/evidencias-postman-final.txt) ([XML](postman/evidencias/evidencias-postman-final.xml)) passou com **31 requisições, 32 asserções e 0 falhas**. O health check retornou **200**, `status=ok` e `database=true`.

As [capturas com descrições](postman/evidencias/IMAGENS-DOS-TESTES.md) mostram todos os seis grupos dessa execução. Foram feitas com Playwright sobre o relatório HTML dos resultados reais do Newman; não são capturas da interface gráfica do Postman.

Para repetir no Postman, importe a coleção, use `baseUrl=http://127.0.0.1:3000` e preencha `categoryId` com o `_id` de uma categoria criada pelo seed. O seed substitui os dados do banco configurado; use um banco de teste.

## 2. Operadores

- Igualdade: `ativo=true` retornou apenas produtos ativos.
- Comparação/intervalo: `estoqueMax=10` exercitou `$lte`; `precoMin=100&precoMax=500` exercitou `$gte` e `$lte`.
- Regex: `termo=notebook` buscou no nome sem diferenciar maiúsculas e minúsculas. `termo=.` foi escapado como ponto literal e retornou lista vazia.
- Operadores lógicos: `ativo=true&precoMin=100` exercitou `$and` por padrão; cada produto retornado era ativo e tinha preço de pelo menos 100. `modo=ou` exercitou `$or`. Ambas as verificações passaram na [execução final](postman/evidencias/evidencias-postman-final.txt).
- $exists: `somenteComDescricao=true` e `somenteComDescricao=false` buscaram produtos com e sem descrição.

As consultas e asserções estão no [relatório do TODO 3](postman/evidencias/evidencias-postman-todo-3.txt). O filtro arbitrário `preco[$gt]=1` foi rejeitado com **400**.

## 3. Paginação e aggregation

- Parâmetros de paginação testados: sem parâmetros, `page=1` e `limit=10`; `page=2&limit=5` retornou cinco itens; `limit=999` foi limitado a **50**; `page=0` retornou **400**. A ordenação usa `createdAt` e `_id`, e a resposta inclui `total` e `totalPages`. [Prova do TODO 5](postman/evidencias/evidencias-postman-todo-5.txt).
- Resultado do relatório por categoria: o [JSON da agregação](evidencias-relatorio.json) registrou **20 produtos ativos**, **249 unidades** e **R$ 109.886,50** em estoque, agrupados em quatro categorias. [Prova do TODO 6](postman/evidencias/evidencias-postman-todo-6.txt).

| Categoria | Produtos | Unidades | Valor em estoque (R$) |
| --- | ---: | ---: | ---: |
| Armazenamento | 3 | 91 | 18.380,00 |
| Informática | 11 | 50 | 69.600,00 |
| Periféricos | 3 | 62 | 14.959,00 |
| Áudio | 3 | 46 | 6.947,50 |
| **Total** | **20** | **249** | **109.886,50** |

## 4. Segurança e monitoramento

- Como as credenciais são protegidas: a URI autenticada fica em `.env`, ignorado pelo Git. O MongoDB local foi iniciado com `--auth`. A API usa `avaliacao_api`, com a função `readWrite` somente em `avaliacao_nosql_dsm`; a conta administrativa é separada e não é usada pela aplicação. As senhas não aparecem nas evidências.
- Demonstração de privilégios mínimos: leitura, inserção, atualização e exclusão no banco autorizado passaram; consulta em outro banco, administração de usuários e consulta sem credenciais foram bloqueadas com `Unauthorized`, código **13**. O documento temporário da prova foi removido. A API autenticada respondeu **200**, `status=ok` e `database=true`. [Prova de segurança](evidencias-seguranca.txt).
- Validações/filtros permitidos: a API monta consultas e atualizações a partir de campos permitidos e tipos esperados, escapa a regex e limita o termo a 80 caracteres. Rejeita operadores enviados pelo cliente e não expõe a URI nas mensagens de erro. No modelo, `Product.categoriaId` referencia `Category` e `tags` é incorporado ao produto; um snapshot pequeno e estável da categoria faria sentido em um pedido histórico.
- Explain: executionTimeMillis: **0 ms** na execução registrada. Consulta: `db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } }).explain('executionStats')`. O tempo pode variar.
- Explain: totalDocsExamined / totalKeysExamined: **28 / 0**, estágio `COLLSCAN`, conforme a [evidência de administração](evidencias-administracao.txt). O índice `{categoriaId:1, ativo:1}` atende consultas por categoria e situação; para esta consulta por `ativo` e `preco`, um índice iniciado por esses campos pode reduzir documentos examinados em uma base maior.

## 5. Backup e restauração

- Comando de backup: `mongodump --uri 'mongodb://127.0.0.1:27017/avaliacao_nosql_dsm' --out './backup'`.
- Comando de restauração: `mongorestore --uri 'mongodb://127.0.0.1:27017' --nsFrom 'avaliacao_nosql_dsm.*' --nsTo 'avaliacao_nosql_dsm_restore.*' './backup'`.
- Como confirmou a restauração: o banco separado `avaliacao_nosql_dsm_restore` contém **21 produtos e 4 categorias**, conforme a [evidência de administração](evidencias-administracao.txt). O backup foi feito antes das últimas execuções da coleção, por isso a origem passou a ter 28 produtos. A pasta `backup/` está no `.gitignore`.
