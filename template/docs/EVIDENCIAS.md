# Evidências da avaliação MongoDB

Aluno: Guilherme Henrique de Oliveira. Turma: 3º semestre. Data: 30/11/2026.

Ambiente local: Node.js, Express, Mongoose e MongoDB em `127.0.0.1:27017`. A API respondeu `{"status":"ok","database":true}` em `GET /api/health`. `npm run build` e `npm test` passaram; o teste automatizado existente verifica a rota raiz.

## Postman

Importe [`postman.collection.json`](postman/postman.collection.json) no Postman. Configure a variável `categoryId` com o `_id` de uma categoria do seed e mantenha `baseUrl=http://127.0.0.1:3000`. A coleção foi executada pelo Newman, executor de coleções do Postman; o aplicativo gráfico Postman não estava instalado neste ambiente.

Execução completa registrada em [`evidencias-postman-completo.txt`](postman/evidencias/evidencias-postman-completo.txt) e [`evidencias-postman-completo.xml`](postman/evidencias/evidencias-postman-completo.xml): **29 requisições, 30 asserções, 0 falhas**. Cada pasta da coleção também tem seu próprio relatório `evidencias-postman-todo-N`.

Para confirmar a repetibilidade, executei o seed em `avaliacao_nosql_dsm_verificacao`, inicialmente com **16 produtos e 4 categorias**, e iniciei a versão compilada na porta 3001 com `npm run start`. A coleção inteira passou novamente: **29 requisições, 30 asserções, 0 falhas** ([resultado no banco novo](postman/evidencias/evidencias-postman-banco-limpo.txt), [XML](postman/evidencias/evidencias-postman-banco-limpo.xml)). Após os testes, esse banco tinha 19 produtos, 14 ativos e a API respondia `status=ok`.

| TODO | Commit | Prova |
| --- | --- | --- |
| 1: modelo e índice | `621a970` | [`evidencias-modelo-todo-1.txt`](evidencias-modelo-todo-1.txt) registra a rejeição de preço negativo, estoque fracionário e nome curto, normalização e o índice criado no MongoDB. A primeira requisição da pasta "TODO 1 e 2" confirma HTTP 400 para preço negativo. |
| 2: criação e consulta | `d2648f1` | POST 201, GET 200, ID inválido 400 e ausente 404. [`evidencias-postman-todo-2.txt`](postman/evidencias/evidencias-postman-todo-2.txt): 6 requisições e 7 asserções, incluindo preço e estoque negativos. |
| 3: filtros | `dceb263` | Igualdade, faixa, comparação, regex escapada, OU, `$exists` com e sem descrição e rejeição de filtro arbitrário. [`evidencias-postman-todo-3.txt`](postman/evidencias/evidencias-postman-todo-3.txt): 10 requisições e 10 asserções. |
| 4: atualização e desativação | `7b65a84` | `$set` e `$inc`, bloqueio de estoque negativo e de operador arbitrário, DELETE com `ativo=false`. [`evidencias-postman-todo-4.txt`](postman/evidencias/evidencias-postman-todo-4.txt): 6 requisições e 6 asserções. |
| 5: paginação | `e4ec106` | Padrão, página 2, limite máximo 50, erro em página 0 e ordenação estável. [`evidencias-postman-todo-5.txt`](postman/evidencias/evidencias-postman-todo-5.txt): 5 requisições e 5 asserções. |
| 6: aggregation | `f8be774` | Quatro categorias, quantidade agregada igual ao total de produtos ativos, unidades e valor em estoque. [`evidencias-postman-todo-6.txt`](postman/evidencias/evidencias-postman-todo-6.txt): 2 requisições e 2 asserções. |

Para repetir via linha de comando, após `npm run dev` e o seed executado uma vez em banco descartável:

```powershell
newman run docs/postman/postman.collection.json --env-var 'categoryId=ID_DE_UMA_CATEGORIA'
```

No `mongosh`, obtenha o ID com `db.categories.findOne({}, {_id: 1})` após selecionar o banco `avaliacao_nosql_dsm`.

O seed apaga produtos e categorias do banco configurado; use somente um banco de teste.
Cada execução completa da coleção cria três produtos, dos quais um é desativado. Portanto, os totais da base aumentam quando a coleção é repetida.

## API e consultas observadas

Na execução completa, `POST /api/products` retornou **201** e criou o produto `6b0e09f7c0e165346dca8262`; `GET /api/products/:id` retornou **200** para esse ID. A consulta com ID malformado retornou **400**, e a consulta com ObjectId inexistente retornou **404**. O `PATCH` do produto de teste alterou o preço de 100 para 120 (`$set`) e o estoque de 5 para 3 (`$inc`); uma redução adicional de 4 unidades retornou **400**. `DELETE /api/products/:id` retornou **200** e `ativo=false`, confirmado por um novo GET.

As consultas `ativo=true`, `precoMin=100&precoMax=500`, `estoqueMax=10`, `termo=notebook`, `modo=ou` e `somenteComDescricao=true/false` retornaram **200** e passaram nas verificações dos resultados. `termo=.` foi tratado como ponto literal e retornou lista vazia. O parâmetro `preco[$gt]=1` foi rejeitado com **400**. Os dois POSTs com preço e estoque negativos também retornaram **400**.

Na paginação, `GET /api/products` retornou `page=1` e `limit=10`; `page=2&limit=5` retornou cinco itens; `limit=999` foi limitado a **50**; `page=0` retornou **400**. A coleção conferiu a ordem decrescente por `createdAt` e `_id`, além de `total` e `totalPages`.

O resultado atual de [`evidencias-relatorio.json`](evidencias-relatorio.json) soma **20 produtos ativos** em quatro categorias:

| Categoria | Produtos | Unidades | Valor em estoque |
| --- | ---: | ---: | ---: |
| Armazenamento | 3 | 91 | 18.380,00 |
| Informática | 11 | 50 | 69.600,00 |
| Periféricos | 3 | 62 | 14.959,00 |
| Áudio | 3 | 46 | 6.947,50 |
| **Total** | **20** | **249** | **109.886,50** |

## Modelagem e segurança

`Product.categoriaId` referencia `Category`, pois uma categoria é compartilhada entre produtos e seus dados podem mudar. `tags` é incorporado ao produto. Um snapshot pequeno e estável faria sentido incorporado, por exemplo, num pedido que precisa preservar o nome da categoria no momento da compra.

A URI fica em `.env`, ignorado pelo Git. Filtros e campos de escrita são definidos em listas permitidas; regex é escapada e limitada a 80 caracteres; erros da API não expõem a URI. Este MongoDB local de demonstração está sem autenticação. Num servidor compartilhado, deve-se criar um usuário da aplicação com acesso apenas ao banco necessário.

## Explain

Consulta executada em `products`:

```javascript
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } }).explain('executionStats')
```

Resultado observado em [`evidencias-administracao.txt`](evidencias-administracao.txt): `executionTimeMillis=0`, `totalDocsExamined=28`, `totalKeysExamined=0`, estágio `COLLSCAN`. O índice `{categoriaId:1, ativo:1}` atende consultas por categoria e situação, mas esta consulta filtra por `ativo` e `preco`; um índice iniciado por esses campos poderia reduzir a leitura de documentos em um catálogo maior. Os tempos variam entre execuções.

## Backup e restauração

No banco de teste, o backup e a restauração foram executados com MongoDB Database Tools 100.20.1:

```powershell
mongodump --uri 'mongodb://127.0.0.1:27017/avaliacao_nosql_dsm' --out './backup'
mongorestore --uri 'mongodb://127.0.0.1:27017' --nsFrom 'avaliacao_nosql_dsm.*' --nsTo 'avaliacao_nosql_dsm_restore.*' './backup'
```

Confirmação em [`evidencias-administracao.txt`](evidencias-administracao.txt): o banco separado `avaliacao_nosql_dsm_restore` contém **21 produtos e 4 categorias**. O backup foi feito antes das últimas execuções da coleção; o banco de origem contém agora 28 produtos. A restauração registrou 25 documentos concluídos sem falhas. A pasta `backup/` está no `.gitignore`.
