# Motion Blade Server

A RPG to be played with friends.

## API Documentation (Swagger/OpenAPI)

A API HTTP está documentada via OpenAPI 3.0 e exposta pelo próprio servidor.

- **Swagger UI**: `http://localhost:4000/api/docs`
- **OpenAPI JSON**: `http://localhost:4000/api/docs.json`
- **Base da API**: `http://localhost:4000/api`

> A porta padrão vem de `config.api.port` (`PORT_API`, padrão `4000`).

### Como executar

```bash
# instalar dependências (conforme gerenciador do projeto)
# iniciar servidor em desenvolvimento
npx ts-node-dev src/index.ts
```

### Escopo documentado

Rotas HTTP sob `/api`:

- **Auth**: `POST /api/auth`
- **User**: `POST/GET /api/user`, `GET/PATCH/DELETE /api/user/:login`
- **Master**: `POST/GET /api/master`, `GET/PATCH/DELETE /api/master/:login`
- **Servant**: `POST/GET /api/servant`, `GET /api/servants/:login`, `GET/PATCH/DELETE /api/servant/:name`
- **Battle**: `POST/GET /api/battle`, `GET/PATCH/DELETE /api/battle/:name`

### Observações importantes

- O Swagger documenta o contrato inferido do código atual; algumas validações são placeholders e há inconsistências de mensagens/fluxos no código existente.
- `POST /api/auth` retorna JWT, mas as demais rotas não possuem middleware de autenticação aplicado no estado atual.
- Existe também um endpoint **WebSocket** em `ws://localhost:5000` (não faz parte do OpenAPI HTTP). Ele aceita `{ "type": "subscribe", "itemId": number }`.

