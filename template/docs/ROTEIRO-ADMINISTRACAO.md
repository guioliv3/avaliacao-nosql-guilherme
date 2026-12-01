# Roteiro orientado: segurança, monitoramento, backup e restauração

## Segurança
- Verificar que .env está no .gitignore.
- Confirmar que a URI não aparece no código nem nos logs.
- Mostrar que a API aceita apenas campos e filtros previstos.
- Explicar usuário MongoDB com privilégio mínimo.
- Não usar credenciais reais no repositório ou em capturas.

## Demonstração realizada de acesso restrito

O servidor local foi reiniciado com `--auth` e a API passou a usar uma URI autenticada no `.env`. O usuário `avaliacao_api` tem apenas `readWrite` no banco `avaliacao_nosql_dsm`. A conta administrativa é separada. Consulte [`evidencias-seguranca.txt`](evidencias-seguranca.txt): operações no banco permitido passaram; acesso ao banco de restauração, administração de usuários e acesso sem credenciais retornaram `Unauthorized (13)`.

Ao reiniciar o MongoDB portátil, preserve `--auth`, o mesmo `--dbpath` e o vínculo a `127.0.0.1`. As credenciais administrativas foram armazenadas apenas em `%LOCALAPPDATA%\MongoDBPortable\private\avaliacao-credentials.json`, com acesso de arquivo restrito ao usuário local. Não copie esse arquivo para o repositório ou capturas.

Para executar operações administrativas após ativar autenticação, use uma conta administrativa apropriada via prompt de senha. Os comandos de backup abaixo representam a execução anterior à ativação da autenticação; não devem receber a senha em texto no histórico do terminal. A conta da API permanece restrita ao banco da avaliação.

## Monitoramento com explain
No mongosh:
```javascript
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } })
  .explain("executionStats")
```
Registre executionTimeMillis, totalDocsExamined, totalKeysExamined e o estágio/plano observado.

## Backup
```bash
mongodump --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm" --out="./backup"
```

## Restauração em outro banco de teste
```bash
mongorestore --uri="mongodb://127.0.0.1:27017" --nsFrom="avaliacao_nosql_dsm.*" --nsTo="avaliacao_nosql_dsm_restore.*" ./backup
```
Nunca restaure sobre banco de produção durante a avaliação. Registre os comandos, o banco de destino e a confirmação da restauração.
