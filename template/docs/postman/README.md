# Postman

- [`postman.collection.json`](postman.collection.json): coleção para importar no Postman.
- [`evidencias/`](evidencias/): resultados das execuções. Os arquivos `.txt` são legíveis e os `.xml` podem ser usados por ferramentas de relatório.
- [`Capturas e descrições`](evidencias/IMAGENS-DOS-TESTES.md): seis imagens feitas via Playwright do relatório Newman, cobrindo todas as requisições da execução final.

O resultado completo, a execução em banco recém-populado e os testes por TODO estão explicados em [`EVIDENCIAS.md`](../EVIDENCIAS.md). Configure `baseUrl` e `categoryId` antes de executar a coleção.

A execução mais recente, com health check e filtro `$and` padrão, está em [`evidencias-postman-final.txt`](evidencias/evidencias-postman-final.txt) e [`evidencias-postman-final.xml`](evidencias/evidencias-postman-final.xml): 31 requisições, 32 asserções, 0 falhas.
