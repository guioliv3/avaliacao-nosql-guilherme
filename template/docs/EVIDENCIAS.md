# Evidências da avaliação MongoDB

Data: 30/11/2026. Ambiente local: Node.js, Express, Mongoose e MongoDB em `127.0.0.1:27017`.

## Postman

Importe [`postman.collection.json`](postman.collection.json) no Postman. Configure a variável `categoryId` com o `_id` de uma categoria do seed e mantenha `baseUrl=http://127.0.0.1:3000`. A coleção foi executada pelo Newman, executor de coleções do Postman; o aplicativo gráfico Postman não estava instalado neste ambiente.

Execução completa registrada em [`evidencias-postman-completo.txt`](evidencias-postman-completo.txt) e [`evidencias-postman-completo.xml`](evidencias-postman-completo.xml): **26 requisições, 27 asserções, 0 falhas**. Cada pasta da coleção também tem seu próprio relatório `evidencias-postman-todo-N`. `npm run build` e `npm test` passaram; o teste automatizado existente verifica a rota raiz.

| TODO | Commit | Prova |
| --- | --- | --- |
| 1: modelo e índice | `621a970` | [`evidencias-modelo-todo-1.txt`](evidencias-modelo-todo-1.txt) registra a rejeição de preço negativo, estoque fracionário e nome curto, normalização e o índice criado no MongoDB. A primeira requisição da pasta "TODO 1 e 2" confirma HTTP 400 para preço negativo. |
| 2: criação e consulta | `d2648f1` | POST 201, GET 200, ID inválido 400 e ausente 404. Pasta "TODO 1 e 2": 5 requisições e 6 asserções. |
| 3: filtros | `dceb263` | Igualdade, faixa, comparação, regex escapada, OU, `$exists` e rejeição de filtro arbitrário. 8 requisições e 8 asserções. |
| 4: atualização e desativação | `7b65a84` | `$set` e `$inc`, bloqueio de estoque negativo e de operador arbitrário, DELETE com `ativo=false`. 6 requisições e 6 asserções. |
| 5: paginação | `e4ec106` | Padrão, página 2, limite máximo 50, erro em página 0 e ordenação estável. 5 requisições e 5 asserções. |
| 6: aggregation | `f8be774` | Quatro categorias, quantidade agregada igual ao total de produtos ativos, unidades e valor em estoque. 2 requisições e 2 asserções. |

Para repetir via linha de comando, após `npm run dev` e `npm run seed` em banco descartável:

```powershell
newman run docs/postman.collection.json --env-var 'categoryId=ID_DE_UMA_CATEGORIA'
```

No `mongosh`, obtenha o ID com `db.categories.findOne({}, {_id: 1})` após selecionar o banco `avaliacao_nosql_dsm`.

O seed apaga produtos e categorias do banco configurado; use somente um banco de teste.

## Modelagem e segurança

`Product.categoriaId` referencia `Category`, pois uma categoria é compartilhada entre produtos e seus dados podem mudar. `tags` é incorporado ao produto. Um snapshot pequeno e estável faria sentido incorporado, por exemplo, num pedido que precisa preservar o nome da categoria no momento da compra.

A URI fica em `.env`, ignorado pelo Git. Filtros e campos de escrita são definidos em listas permitidas; regex é escapada e limitada a 80 caracteres; erros da API não expõem a URI. Este MongoDB local de demonstração está sem autenticação. Num servidor compartilhado, deve-se criar um usuário da aplicação com acesso apenas ao banco necessário.

## Explain

Consulta executada em `products`:

```javascript
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } }).explain('executionStats')
```

Resultado observado: `executionTimeMillis=4`, `totalDocsExamined=21`, `totalKeysExamined=0`, estágio `COLLSCAN`. O índice `{categoriaId:1, ativo:1}` atende consultas por categoria e situação, mas esta consulta filtra por `ativo` e `preco`; um índice iniciado por esses campos poderia reduzir a leitura de documentos em um catálogo maior. Os tempos variam entre execuções.

## Backup e restauração

No banco de teste, o backup e a restauração foram executados com MongoDB Database Tools 100.20.1:

```powershell
mongodump --uri 'mongodb://127.0.0.1:27017/avaliacao_nosql_dsm' --out './backup'
mongorestore --uri 'mongodb://127.0.0.1:27017' --nsFrom 'avaliacao_nosql_dsm.*' --nsTo 'avaliacao_nosql_dsm_restore.*' './backup'
```

Confirmação no banco separado `avaliacao_nosql_dsm_restore`: **21 produtos e 4 categorias** restaurados, sem falhas. A pasta `backup/` está no `.gitignore`.
