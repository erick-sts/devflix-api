# 🔐 Guia de Autenticação JWT - Devflix API

## 📋 Resumo da Implementação

Implementei um sistema completo de autenticação JWT no seu projeto NestJS com os seguintes recursos:

- ✅ Geração de tokens JWT no login
- ✅ Proteção de rotas com Guards
- ✅ Extração do ID do usuário do token
- ✅ Decorator customizado `@CurrentUser`

## 🚀 Como Usar

### 1. **Fazer Login e Obter o Token**

**Endpoint:** `POST /auth/login`

**Body:**

```json
{
  "email": "seu@email.com",
  "password": "suasenha"
}
```

**Resposta:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "seu@email.com",
    "name": "Seu Nome",
    "createdAt": "2024-10-27T..."
  }
}
```

### 2. **Usar o Token nas Requisições Protegidas**

Para acessar rotas protegidas, você deve incluir o token no header `Authorization`:

**Header:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. **Rotas Disponíveis**

#### 🔓 **Rotas Públicas** (não precisam de token):

- `POST /users` - Criar novo usuário (registro)
- `POST /auth/login` - Fazer login

#### 🔒 **Rotas Protegidas** (precisam de token):

- `GET /users` - Listar todos os usuários
- `GET /users/me` - Ver seu próprio perfil (usa ID do token)
- `GET /users/:id` - Ver perfil de um usuário específico
- `PATCH /users/me` - Atualizar seu próprio perfil (usa ID do token)
- `PATCH /users/:id` - Atualizar usuário específico
- `DELETE /users/:id` - Deletar usuário

### 4. **Exemplos Práticos**

#### Exemplo com cURL:

```bash
# 1. Fazer login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@email.com",
    "password": "senha123"
  }'

# 2. Usar o token para acessar rota protegida
curl -X GET http://localhost:3000/users/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"

# 3. Atualizar seu próprio perfil (usa ID do token automaticamente)
curl -X PATCH http://localhost:3000/users/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Novo Nome"
  }'
```

#### Exemplo com JavaScript/Fetch:

```javascript
// 1. Fazer login
const loginResponse = await fetch('http://localhost:3000/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'teste@email.com',
    password: 'senha123',
  }),
});

const { access_token, user } = await loginResponse.json();

// 2. Usar o token em outras requisições
const profileResponse = await fetch('http://localhost:3000/users/me', {
  headers: {
    Authorization: `Bearer ${access_token}`,
  },
});

const profile = await profileResponse.json();

// 3. Atualizar perfil
const updateResponse = await fetch('http://localhost:3000/users/me', {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${access_token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Novo Nome',
  }),
});
```

## 🛠️ Arquivos Criados/Modificados

### Novos Arquivos:

1. **`src/auth/strategies/jwt.strategy.ts`** - Estratégia de validação do JWT
2. **`src/auth/guards/jwt-auth.guard.ts`** - Guard para proteger rotas
3. **`src/auth/decorators/current-user.decorator.ts`** - Decorator para extrair dados do usuário do token

### Arquivos Modificados:

1. **`src/auth/auth.module.ts`** - Configuração do JwtModule
2. **`src/auth/auth.service.ts`** - Geração do token no login
3. **`src/users/users.controller.ts`** - Proteção de rotas e uso do decorator

## 🔑 Como Funciona a Extração do ID

O decorator `@CurrentUser` extrai automaticamente o ID do usuário do token JWT:

```typescript
@Get('me')
@UseGuards(JwtAuthGuard)
getProfile(@CurrentUser() user: CurrentUserData) {
  // user.userId contém o ID extraído do token
  // user.email contém o email extraído do token
  return this.usersService.findOne(user.userId);
}
```

**Benefícios:**

- ✅ Não precisa passar o ID na URL
- ✅ Impossível falsificar o ID (vem do token assinado)
- ✅ Mais seguro e conveniente

## ⚙️ Configurações Importantes

### Variável de Ambiente (Recomendado):

Crie um arquivo `.env` na raiz do projeto:

```env
JWT_SECRET=seu-secret-super-secreto-mude-isso-para-producao
```

### Tempo de Expiração:

Por padrão, o token expira em **7 dias**. Para alterar, edite `src/auth/auth.module.ts`:

```typescript
JwtModule.register({
  secret: process.env.JWT_SECRET || 'seu-secret-super-secreto-mude-isso',
  signOptions: { expiresIn: '24h' }, // Altere aqui: 1h, 7d, 30d, etc.
}),
```

## 🎯 Melhores Práticas

1. **Sempre use HTTPS em produção** para proteger o token em trânsito
2. **Armazene o token de forma segura no frontend** (evite localStorage se possível, prefira httpOnly cookies)
3. **Configure um JWT_SECRET forte** em produção
4. **Implemente refresh tokens** para tokens de longa duração
5. **Adicione validação de expiração** no frontend

## 🔒 Segurança

- O token contém: `{ sub: userId, email: userEmail }`
- **Não coloque informações sensíveis no token** (eles são apenas codificados, não criptografados)
- O token é assinado com o `JWT_SECRET`, então não pode ser falsificado
- Tokens expirados são automaticamente rejeitados

## 📝 Estrutura do Token JWT

Um token JWT tem 3 partes separadas por pontos:

```
header.payload.signature
```

**Payload decodificado:**

```json
{
  "sub": 1, // ID do usuário
  "email": "user@example.com",
  "iat": 1698420000, // Issued at
  "exp": 1699024800 // Expiration
}
```

## 🚨 Tratamento de Erros

### Token Inválido ou Expirado:

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### Sem Token:

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

## 🧪 Testando

```bash
# 1. Inicie o servidor
npm run start:dev

# 2. Crie um usuário (se ainda não tiver)
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@email.com",
    "password": "senha123",
    "name": "Teste User"
  }'

# 3. Faça login e copie o token
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@email.com",
    "password": "senha123"
  }'

# 4. Teste uma rota protegida
curl -X GET http://localhost:3000/users/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 📚 Próximos Passos Recomendados

1. Implementar **refresh tokens** para renovação automática
2. Adicionar **roles e permissões** (admin, user, etc.)
3. Implementar **logout** (blacklist de tokens)
4. Adicionar **rate limiting** para prevenir ataques de força bruta
5. Implementar **two-factor authentication (2FA)**

---

✨ **Pronto!** Agora sua API está protegida com JWT e você pode extrair o ID do usuário diretamente do token!
