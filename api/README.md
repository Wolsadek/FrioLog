# FrioLog API

API acadêmica em NestJS. Neste momento ela usa um repositório em memória: inicia com o Freezer 01, poucas leituras de exemplo, um desvio e uma lacuna de comunicação. Não requer XAMPP ou banco de dados.

## Preparação

1. Copie `.env.example` para `.env` se quiser alterar a porta ou a origem do front.
2. Rode `npm install` e `npm run start:dev`.

Swagger: `http://localhost:3011/docs`.

Os registros enviados com `POST /leituras` permanecem disponíveis enquanto a API estiver ligada. Ao reiniciar o processo, o conjunto de exemplo é restaurado.

## Endpoints

Os dez endpoints de recursos são:

- `POST /equipamentos`, `GET /equipamentos`, `GET /equipamentos/:id`, `PATCH /equipamentos/:id`, `DELETE /equipamentos/:id` (desativa)
- `POST /leituras`, `GET /leituras`, `GET /leituras/:id`
- `GET /incidentes`, `POST /incidentes`

Os cinco endpoints personalizados são:

- `GET /equipamentos/:id/ultima-leitura`
- `GET /equipamentos/:id/status`
- `GET /equipamentos/:id/historico`
- `GET /leituras/fora-da-faixa`
- `PATCH /incidentes/:id/resolver`

Todas as leituras aceitam filtros `freezerId`, `from`, `to`, `page` e `limit`. O `limit` máximo é 25000, pensado para um gráfico de até sete dias com leitura a cada 30 segundos.

## Contrato do ESP

```json
POST /leituras
{ "freezerId": "freezer-01", "temperaturaC": -18.4 }
```

`measuredAt` é opcional e deve estar em ISO 8601. Quando omitido, a medição recebe o horário atual; `receivedAt` sempre vem do servidor.
