export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Motion Blade Server API',
    version: '2.0.0',
    description:
      'Documentação das rotas HTTP da API Motion Blade. Todas as rotas HTTP são servidas sob o prefixo `/api`.\n\n' +
      '## Modelo RESTful adotado\n' +
      '- Recursos no plural: `/api/users`, `/api/masters`, `/api/servants`, `/api/battles`.\n' +
      '- Autenticação: `POST /api/auth/login` retorna token Bearer JWT.\n' +
      '- Respostas JSON com envelope `{ data, links, meta? }`; erros em `{ error: { code, message, details? } }`.\n' +
      '- Códigos HTTP semânticos: `201` criação, `200` leitura/atualização, `204` remoção, `400/401/404/409/422/500` para erros.\n' +
      '- HATEOAS básico: cada recurso inclui `links.self`, `links.collection` e ações relacionadas.\n' +
      '- Rotas legadas singulares (`/api/user`, `/api/auth`, etc.) são mantidas por compatibilidade.\n\n' +
      '## WebSocket (não documentado como endpoint OpenAPI)\n' +
      '- `ws://<host>:5000`: servidor WebSocket que recebe `{ "type": "subscribe", "itemId": number }` e envia notificações de alterações de tabela do Postgres para clientes inscritos.'
  },
  servers: [
    {
      url: 'http://localhost:4000',
      description: 'Servidor local padrão'
    }
  ],
  tags: [
    { name: 'Auth', description: 'Autenticação' },
    { name: 'User', description: 'Gerenciamento de usuários' },
    { name: 'Master', description: 'Gerenciamento de mestres' },
    { name: 'Servant', description: 'Gerenciamento de servos' },
    { name: 'Battle', description: 'Gerenciamento de batalhas' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token JWT retornado por POST /api/auth. Atualmente não exigido pelas rotas.'
      }
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'BAD_REQUEST' },
              message: { type: 'string', example: 'Requisição inválida' },
              details: { type: 'object', additionalProperties: true }
            },
            required: ['code', 'message']
          }
        },
        required: ['error']
      },
      ResourceLinks: {
        type: 'object',
        properties: {
          self: { type: 'object', properties: { href: { type: 'string' } }, required: ['href'] }
        },
        additionalProperties: { type: 'object', properties: { href: { type: 'string' }, method: { type: 'string' } }, required: ['href'] }
      },
      ErrorMessage: {
        type: 'string',
        example: 'A requisição inserida foi considerada inválida'
      },
      Attributes: {
        type: 'object',
        properties: {
          agility: { type: 'number', example: 10 },
          technique: { type: 'number', example: 10 },
          strength: { type: 'number', example: 10 },
          fortitude: { type: 'number', example: 10 }
        },
        additionalProperties: false
      },
      CombatCapabilities: {
        type: 'object',
        properties: {
          guard: { type: 'number', example: 0 },
          buff: { type: 'number', example: 0 },
          debuff: { type: 'number', example: 0 }
        },
        additionalProperties: true
      },
      BattlePoints: {
        type: 'object',
        properties: {
          initiativePoints: { type: 'number', example: 0 },
          movementPoints: { type: 'number', example: 0 },
          actionPoints: { type: 'number', example: 0 }
        },
        additionalProperties: true
      },
      Armor: {
        type: 'object',
        properties: {
          type: { type: 'string', example: 'roupa' },
          condition: { type: 'number', example: 0 }
        },
        additionalProperties: true
      },
      Weapon: {
        type: 'object',
        properties: {
          type: { type: 'string', example: 'mão nua' },
          needsTwoHandsToWield: { type: 'boolean', example: false }
        },
        additionalProperties: true
      },
      Inventory: {
        type: 'object',
        properties: {
          primaryArmor: { $ref: '#/components/schemas/Armor' },
          secondaryArmor: { $ref: '#/components/schemas/Armor' },
          carriedWeapons: {
            type: 'array',
            items: { $ref: '#/components/schemas/Weapon' }
          },
          primaryWeapon: { $ref: '#/components/schemas/Weapon' },
          secondaryWeapon: {
            oneOf: [{ $ref: '#/components/schemas/Weapon' }, { type: 'null' }]
          },
          denars: { type: 'number', example: 0 }
        },
        additionalProperties: true
      },
      Maestry: {
        type: 'object',
        properties: {
          bow: { type: 'number', example: 0 },
          crossbow: { type: 'number', example: 0 },
          bareHanded: { type: 'number', example: 0 },
          oneHanded: { type: 'number', example: 0 },
          twoHanded: { type: 'number', example: 0 },
          polearm: { type: 'number', example: 0 }
        },
        additionalProperties: true
      },
      BattleInfo: {
        type: 'object',
        properties: {
          isInBattle: { type: 'boolean', example: false },
          battleId: { type: 'number', example: 0 },
          battleName: { type: 'string', example: '' },
          horizontalPosition: { type: 'number', example: -1 },
          verticalPosition: { type: 'number', example: -1 }
        },
        additionalProperties: true
      },
      TurnInfo: {
        type: 'object',
        properties: {
          servantAboutToPlay: {
            nullable: true,
            description: 'Servo prestes a jogar; estrutura depende do domínio.',
            type: 'object',
            additionalProperties: true
          },
          servantsYetToPlay: {
            type: 'array',
            items: { type: 'object', additionalProperties: true }
          }
        },
        additionalProperties: true
      },
      Battle: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'uuid' },
          name: { type: 'string', example: 'Batalha 1' },
          participantsNameList: {
            type: 'array',
            items: { type: 'string' },
            example: ['Servo A']
          },
          map: {
            type: 'array',
            items: {
              type: 'array',
              items: { type: 'string' }
            },
            description: 'Mapa 8x8 representado como matriz de strings.'
          },
          turnInfo: { $ref: '#/components/schemas/TurnInfo' },
          messagesLog: {
            type: 'array',
            items: { type: 'string' }
          }
        },
        additionalProperties: true
      },
      Servant: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'uuid' },
          masterId: { type: 'string', example: 'master-login-or-id' },
          name: { type: 'string', example: 'Arthur' },
          fatherProfession: { type: 'string', example: 'soldado' },
          youthProfession: { type: 'string', example: 'soldado' },
          currentAttributes: { $ref: '#/components/schemas/Attributes' },
          maximumAttributes: { $ref: '#/components/schemas/Attributes' },
          combatCapabilities: { $ref: '#/components/schemas/CombatCapabilities' },
          battlePoints: { $ref: '#/components/schemas/BattlePoints' },
          inventory: { $ref: '#/components/schemas/Inventory' },
          maestry: { $ref: '#/components/schemas/Maestry' },
          battleInfo: { $ref: '#/components/schemas/BattleInfo' }
        },
        additionalProperties: true
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'uuid' },
          login: { type: 'string', example: 'jogador1' },
          servantList: { type: 'array', items: { $ref: '#/components/schemas/Servant' } },
          battleList: { type: 'array', items: { $ref: '#/components/schemas/Battle' } }
        },
        additionalProperties: true
      },
      UserResource: {
        type: 'object',
        properties: {
          data: { $ref: '#/components/schemas/User' },
          links: { $ref: '#/components/schemas/ResourceLinks' }
        }
      },
      UserCollection: {
        type: 'object',
        properties: {
          data: { type: 'array', items: { $ref: '#/components/schemas/User' } },
          links: { $ref: '#/components/schemas/ResourceLinks' },
          meta: { type: 'object', properties: { count: { type: 'integer' } } }
        }
      },
      Master: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'uuid' },
          login: { type: 'string', example: 'mestre1' },
          type: { type: 'string', example: 'admin' },
          servantNameList: { type: 'array', items: { type: 'string' }, example: ['Arthur'] }
        },
        additionalProperties: true
      },
      MasterResource: { type: 'object', properties: { data: { $ref: '#/components/schemas/Master' }, links: { $ref: '#/components/schemas/ResourceLinks' } } },
      MasterCollection: { type: 'object', properties: { data: { type: 'array', items: { $ref: '#/components/schemas/Master' } }, links: { $ref: '#/components/schemas/ResourceLinks' }, meta: { type: 'object', properties: { count: { type: 'integer' } } } } },
      ServantResource: { type: 'object', properties: { data: { $ref: '#/components/schemas/Servant' }, links: { $ref: '#/components/schemas/ResourceLinks' } } },
      ServantCollection: { type: 'object', properties: { data: { type: 'array', items: { $ref: '#/components/schemas/Servant' } }, links: { $ref: '#/components/schemas/ResourceLinks' }, meta: { type: 'object', properties: { count: { type: 'integer' } } } } },
      BattleResource: { type: 'object', properties: { data: { $ref: '#/components/schemas/Battle' }, links: { $ref: '#/components/schemas/ResourceLinks' } } },
      BattleCollection: { type: 'object', properties: { data: { type: 'array', items: { $ref: '#/components/schemas/Battle' } }, links: { $ref: '#/components/schemas/ResourceLinks' }, meta: { type: 'object', properties: { count: { type: 'integer' } } } } },
      AuthRequest: {
        type: 'object',
        required: ['login', 'password'],
        properties: {
          login: { type: 'string', example: 'jogador1' },
          password: { type: 'string', example: 'senha' }
        },
        additionalProperties: false
      },
      AuthResponse: {
        type: 'object',
        properties: {
          data: {
            type: 'object',
            properties: {
              tokenType: { type: 'string', example: 'Bearer' },
              accessToken: { type: 'string', example: 'jwt-token' },
              expiresIn: { type: 'string', example: '12h' },
              user: { type: 'object', properties: { login: { type: 'string' } } }
            }
          },
          links: { $ref: '#/components/schemas/ResourceLinks' }
        }
      },
      CreateUserRequest: {
        type: 'object',
        required: ['login', 'password'],
        properties: {
          login: { type: 'string', example: 'jogador1' },
          password: { type: 'string', example: 'senha' }
        },
        additionalProperties: true
      },
      UpdateUserRequest: {
        type: 'object',
        properties: {
          password: { type: 'string', example: 'nova-senha' },
          battleList: {
            type: 'array',
            items: { $ref: '#/components/schemas/Battle' }
          },
          servantList: {
            type: 'array',
            items: { $ref: '#/components/schemas/Servant' }
          }
        },
        additionalProperties: true
      },
      CreateMasterRequest: {
        type: 'object',
        required: ['login', 'password', 'type'],
        properties: {
          login: { type: 'string', example: 'mestre1' },
          password: { type: 'string', example: 'senha' },
          type: { type: 'string', description: 'UserType do domínio.', example: 'admin' }
        },
        additionalProperties: true
      },
      UpdateMasterRequest: {
        type: 'object',
        properties: {
          password: { type: 'string' },
          type: { type: 'string', description: 'UserType do domínio.' },
          servantNameList: {
            type: 'array',
            items: { type: 'string' }
          }
        },
        additionalProperties: true
      },
      CreateServantRequest: {
        type: 'object',
        required: ['masterId', 'name'],
        properties: {
          masterId: { type: 'string', example: 'mestre1' },
          name: { type: 'string', example: 'Arthur' },
          fatherProfession: { type: 'string', example: 'soldado' },
          youthProfession: { type: 'string', example: 'soldado' },
          agility: { type: 'number', example: 10 },
          technique: { type: 'number', example: 10 },
          strength: { type: 'number', example: 10 },
          fortitude: { type: 'number', example: 10 }
        },
        description:
          'Se agility, technique, strength e fortitude forem informados, o controller usa criação customizada com profissões fixas "soldado"/"soldado". Caso contrário, usa fatherProfession e youthProfession.',
        additionalProperties: true
      },
      UpdateServantRequest: {
        type: 'object',
        properties: {
          agility: { type: 'number' },
          technique: { type: 'number' },
          strength: { type: 'number' },
          fortitude: { type: 'number' }
        },
        additionalProperties: true
      },
      CreateBattleRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Batalha 1' }
        },
        additionalProperties: true
      },
      UpdateBattleRequest: {
        type: 'object',
        properties: {
          participantsNameList: {
            type: 'array',
            items: { type: 'string' }
          },
          map: {
            type: 'array',
            items: {
              type: 'array',
              items: { type: 'string' }
            }
          },
          turnInfo: { $ref: '#/components/schemas/TurnInfo' }
        },
        additionalProperties: true
      }
    }
  },
  paths: {
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Autenticar usuário (login)',
        description: 'Valida credenciais e retorna token Bearer JWT com expiração de 12h.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthRequest' } } }
        },
        responses: {
          '200': {
            description: 'Autenticação bem-sucedida',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } }
          },
          '400': { description: 'Requisição inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '401': { description: 'Credenciais inválidas', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/api/auth': {
      post: {
        tags: ['Auth'],
        summary: 'Autenticar usuário (legado)',
        deprecated: true,
        description: 'Alias legado para POST /api/auth/login.',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthRequest' } } } },
        responses: {
          '200': { description: 'Autenticação bem-sucedida', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } },
          '400': { description: 'Requisição inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '401': { description: 'Credenciais inválidas', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/api/users': {
      post: {
        tags: ['User'],
        summary: 'Criar usuário',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateUserRequest' } } } },
        responses: {
          '201': { description: 'Usuário criado', headers: { Location: { schema: { type: 'string' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/UserResource' } } } },
          '400': { description: 'Requisição inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '409': { description: 'Conflito', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      },
      get: {
        tags: ['User'],
        summary: 'Listar usuários',
        responses: {
          '200': { description: 'Lista de usuários', content: { 'application/json': { schema: { $ref: '#/components/schemas/UserCollection' } } } }
        }
      }
    },
    '/api/users/{login}': {
      get: {
        tags: ['User'],
        summary: 'Buscar usuário por login',
        parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Usuário encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/UserResource' } } } },
          '404': { description: 'Usuário não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      },
      patch: {
        tags: ['User'],
        summary: 'Atualizar usuário',
        parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateUserRequest' } } } },
        responses: {
          '200': { description: 'Usuário atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/UserResource' } } } },
          '400': { description: 'Requisição inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '404': { description: 'Usuário não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      },
      delete: {
        tags: ['User'],
        summary: 'Remover usuário',
        parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '204': { description: 'Usuário removido' },
          '404': { description: 'Usuário não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/api/user': { post: { tags: ['User'], summary: 'Criar usuário (legado)', deprecated: true, requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateUserRequest' } } } }, responses: { '201': { description: 'Criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/UserResource' } } } } } }, get: { tags: ['User'], summary: 'Listar usuários (legado)', deprecated: true, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/UserCollection' } } } } } } },
    '/api/user/{login}': { get: { tags: ['User'], summary: 'Buscar usuário (legado)', deprecated: true, parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/UserResource' } } } } } }, patch: { tags: ['User'], summary: 'Atualizar usuário (legado)', deprecated: true, parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateUserRequest' } } } }, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/UserResource' } } } } } }, delete: { tags: ['User'], summary: 'Remover usuário (legado)', deprecated: true, parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }], responses: { '204': { description: 'Removido' } } } },
    '/api/masters': {
      post: { tags: ['Master'], summary: 'Criar master', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateMasterRequest' } } } }, responses: { '201': { description: 'Criado', headers: { Location: { schema: { type: 'string' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/MasterResource' } } } }, '400': { description: 'Requisição inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '409': { description: 'Conflito', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } },
      get: { tags: ['Master'], summary: 'Listar masters', responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/MasterCollection' } } } } } }
    },
    '/api/masters/{login}': {
      get: { tags: ['Master'], summary: 'Buscar master por login', parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/MasterResource' } } } }, '404': { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } },
      patch: { tags: ['Master'], summary: 'Atualizar master', parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateMasterRequest' } } } }, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/MasterResource' } } } }, '400': { description: 'Inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '404': { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } },
      delete: { tags: ['Master'], summary: 'Remover master', parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }], responses: { '204': { description: 'Removido' }, '404': { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } }
    },
    '/api/master': { post: { tags: ['Master'], summary: 'Criar master (legado)', deprecated: true, requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateMasterRequest' } } } }, responses: { '201': { description: 'Criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/MasterResource' } } } } } }, get: { tags: ['Master'], summary: 'Listar masters (legado)', deprecated: true, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/MasterCollection' } } } } } } },
    '/api/master/{login}': { get: { tags: ['Master'], summary: 'Buscar master (legado)', deprecated: true, parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/MasterResource' } } } } } }, patch: { tags: ['Master'], summary: 'Atualizar master (legado)', deprecated: true, parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateMasterRequest' } } } }, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/MasterResource' } } } } } }, delete: { tags: ['Master'], summary: 'Remover master (legado)', deprecated: true, parameters: [{ name: 'login', in: 'path', required: true, schema: { type: 'string' } }], responses: { '204': { description: 'Removido' } } } },
    '/api/servants': {
      post: { tags: ['Servant'], summary: 'Criar servant', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateServantRequest' } } } }, responses: { '201': { description: 'Criado', headers: { Location: { schema: { type: 'string' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/ServantResource' } } } }, '400': { description: 'Inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '409': { description: 'Conflito', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } },
      get: { tags: ['Servant'], summary: 'Listar servants', parameters: [{ name: 'masterId', in: 'query', required: false, schema: { type: 'string' }, description: 'Filtra servants por master/login' }], responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServantCollection' } } } } } }
    },
    '/api/servants/{name}': {
      get: { tags: ['Servant'], summary: 'Buscar servant por nome', parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServantResource' } } } }, '404': { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } },
      patch: { tags: ['Servant'], summary: 'Atualizar atributos do servant', parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateServantRequest' } } } }, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServantResource' } } } }, '400': { description: 'Inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '404': { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } },
      delete: { tags: ['Servant'], summary: 'Remover servant', parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], responses: { '204': { description: 'Removido' }, '404': { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } }
    },
    '/api/servant': { post: { tags: ['Servant'], summary: 'Criar servant (legado)', deprecated: true, requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateServantRequest' } } } }, responses: { '201': { description: 'Criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServantResource' } } } } } }, get: { tags: ['Servant'], summary: 'Listar servants (legado)', deprecated: true, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServantCollection' } } } } } } },
    '/api/servant/{name}': { get: { tags: ['Servant'], summary: 'Buscar servant (legado)', deprecated: true, parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServantResource' } } } } } }, patch: { tags: ['Servant'], summary: 'Atualizar servant (legado)', deprecated: true, parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateServantRequest' } } } }, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServantResource' } } } } } }, delete: { tags: ['Servant'], summary: 'Remover servant (legado)', deprecated: true, parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], responses: { '204': { description: 'Removido' } } } },
    '/api/battles': {
      post: { tags: ['Battle'], summary: 'Criar batalha', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateBattleRequest' } } } }, responses: { '201': { description: 'Criado', headers: { Location: { schema: { type: 'string' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/BattleResource' } } } }, '400': { description: 'Inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '409': { description: 'Conflito', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } },
      get: { tags: ['Battle'], summary: 'Listar batalhas', responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/BattleCollection' } } } } } }
    },
    '/api/battles/{name}': {
      get: { tags: ['Battle'], summary: 'Buscar batalha por nome', parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/BattleResource' } } } }, '404': { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } },
      patch: { tags: ['Battle'], summary: 'Atualizar batalha', parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateBattleRequest' } } } }, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/BattleResource' } } } }, '400': { description: 'Inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '404': { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } },
      delete: { tags: ['Battle'], summary: 'Remover batalha', parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], responses: { '204': { description: 'Removido' }, '404': { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } } } }
    },
    '/api/battle': { post: { tags: ['Battle'], summary: 'Criar batalha (legado)', deprecated: true, requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateBattleRequest' } } } }, responses: { '201': { description: 'Criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/BattleResource' } } } } } }, get: { tags: ['Battle'], summary: 'Listar batalhas (legado)', deprecated: true, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/BattleCollection' } } } } } } },
    '/api/battle/{name}': { get: { tags: ['Battle'], summary: 'Buscar batalha (legado)', deprecated: true, parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/BattleResource' } } } } } }, patch: { tags: ['Battle'], summary: 'Atualizar batalha (legado)', deprecated: true, parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateBattleRequest' } } } }, responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/BattleResource' } } } } } }, delete: { tags: ['Battle'], summary: 'Remover batalha (legado)', deprecated: true, parameters: [{ name: 'name', in: 'path', required: true, schema: { type: 'string' } }], responses: { '204': { description: 'Removido' } } } }
  }
} as const
