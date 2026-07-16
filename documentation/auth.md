# Auth

Autenticación JWT (HS256) con hashing Argon2 vía `pwdlib`. El token expira según `JWT_EXPIRE_MINUTES` (default 120 min).

- Prefijo: `/auth`
- Auth requerido: solo `/me`

---

## `POST /auth/register`

Registra un nuevo usuario. Idempotente por email (devuelve 401 con `code=auth_error` si existe).

**Auth**: no requerida

### Request

```json
{
  "email": "nuevo@grc-demo.com",
  "nombre": "Juan Pérez",
  "password": "ClaveSegura123"
}
```

| Campo | Tipo | Req | Validación |
|---|---|---|---|
| `email` | string | sí | EmailStr, normalizado a minúsculas |
| `nombre` | string | sí | 2–200 chars, trimmed |
| `password` | string | sí | 8–128 chars |

### Response 201

```json
{
  "id": "f3a1c9b2-9a8e-4b7f-bd5a-1c2d3e4f5a6b",
  "email": "nuevo@grc-demo.com",
  "nombre": "Juan Pérez",
  "rol": "auditor",
  "activo": true
}
```

### Errores

- `401` — email ya registrado (`code=auth_error`)

---

## `POST /auth/login`

Autentica usuario y devuelve JWT.

**Auth**: no requerida

### Request

```json
{
  "email": "auditor@grc-demo.com",
  "password": "Demo1234!"
}
```

| Campo | Tipo | Req | Validación |
|---|---|---|---|
| `email` | string | sí | EmailStr |
| `password` | string | sí | ≥ 1 char |

### Response 200

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in_minutes": 120
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `access_token` | string | JWT firmado HS256 |
| `token_type` | string | Siempre `"bearer"` |
| `expires_in_minutes` | int | Minutos hasta `exp` |

Claims del JWT:

```json
{
  "sub": "f3a1c9b2-9a8e-4b7f-bd5a-1c2d3e4f5a6b",
  "email": "auditor@grc-demo.com",
  "exp": 1736899200
}
```

### Errores

- `401` — credenciales inválidas o usuario inactivo

---

## `GET /auth/me`

Retorna el usuario autenticado actual.

**Auth**: Bearer requerido

### Request

Sin body. Header:

```
Authorization: Bearer <access_token>
```

### Response 200

```json
{
  "id": "f3a1c9b2-9a8e-4b7f-bd5a-1c2d3e4f5a6b",
  "email": "auditor@grc-demo.com",
  "nombre": "Auditor Demo",
  "rol": "auditor",
  "activo": true
}
```

### Errores

- `401` — token ausente, expirado o malformado
- `401` — usuario no encontrado o inactivo

---

## Ejemplo completo

```bash
# Login
TOKEN=$(curl -s -X POST http://127.0.0.1:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"auditor@grc-demo.com","password":"Demo1234!"}' \
  | jq -r .access_token)

# Me
curl http://127.0.0.1:8000/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

## Notas de seguridad

- `JWT_SECRET` debe ser ≥ 32 bytes aleatorios en producción.
- Token se valida contra firma, expiración y existencia del usuario activo.
- Passwords se almacenan con Argon2 (recomendado por `pwdlib.PasswordHash`).
- No hay refresh tokens (demo): el cliente reautentica al expirar.
- No hay rate limiting (demo): añadir `slowapi` en producción.