# FrioLog

Dashboard e API para monitorar a temperatura de freezers de restaurante. Por enquanto a API usa poucos dados de exemplo em memória, sem XAMPP ou banco de dados.

## Subir o projeto

Em um terminal, inicie a API:

```bash
cd api
npm install
npm run start:dev
```

Em outro terminal, inicie o dashboard:

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`. A API fica em `http://localhost:3011` e o Swagger em `http://localhost:3011/docs`.
O dashboard consulta a API novamente a cada 10 segundos, então uma leitura enviada pelo ESP aparece sem recarregar a página.

## Próxima integração com o ESP8266

O ESP8266 pode enviar leituras diretamente à API local:

```json
{ "freezerId": "freezer-01", "temperaturaC": -18.4 }
```

Os dados de exemplo são reiniciados quando a API é reiniciada. Quando vocês decidirem persistir os dados, a mesma rota poderá ganhar banco sem mudar o firmware nem o dashboard.

Para validar o caminho completo com o LM35, use o sketch [friolog_lcd_api_test.ino](firmware/friolog_lcd_api_test.ino). Ele conserva os pinos atuais do LCD, lê o A0 a cada dois segundos, mostra o status do POST na segunda linha e envia a temperatura real a cada 30 segundos. O sketch já está apontando para `192.168.128.72`; se o IPv4 mudar, ajuste `API_URL` (rode `hostname -I` para conferir). `localhost` não funciona no ESP, porque ele aponta para o próprio módulo.

Os limites de temperatura são configurados por equipamento e, nos dados de seed, são apenas ilustrativos — não são requisitos sanitários.
