# Documentación API GRC Demo

API demo de GRC (Governance, Risk & Compliance) construida con FastAPI + arquitectura hexagonal.

- **Base URL**: `http://127.0.0.1:8000`
- **OpenAPI**: `http://127.0.0.1:8000/docs`
- **OpenAPI JSON**: `http://127.0.0.1:8000/openapi.json`
- **Auth**: Bearer JWT (excepto `/auth/login`, `/auth/register`, `/health`)

## Convenciones

| Item | Valor |
|---|---|
| Formato | JSON `application/json` |
| Fechas | ISO 8601 (`YYYY-MM-DD`) para `date`, `YYYY-MM-DDTHH:MM:SSZ` para `datetime` |
| UUIDs | RFC 4122 (string) |
| IDs | UUIDs server-generated |
| Errores | `{ "detail": "...", "code": "..." }` |

## Códigos HTTP

| Código | Significado |
|---|---|
| 200 | OK |
| 201 | Creado |
| 204 | Eliminado sin contenido |
| 400 | Validación fallida |
| 401 | Sin token / token inválido |
| 403 | Token válido pero sin permisos |
| 404 | Recurso no encontrado |
| 409 | Conflicto (duplicado) |
| 422 | Error de Pydantic |

## Headers comunes

```
Authorization: Bearer <access_token>
Content-Type: application/json
```

## Módulos

| Doc | Prefijo | Descripción |
|---|---|---|
| [auth.md](./auth.md) | `/auth` | Registro, login, usuario actual |
| [riesgos.md](./riesgos.md) | `/riesgos` | Gestión de riesgos |
| [controles.md](./controles.md) | `/controles` | Gestión de controles |
| [auditorias.md](./auditorias.md) | `/auditorias` | Gestión de auditorías |
| [hallazgos.md](./hallazgos.md) | `/hallazgos` | Gestión de hallazgos |
| [dashboard.md](./dashboard.md) | `/dashboard` | KPIs demo |

## Flujo típico

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://127.0.0.1:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"auditor@grc-demo.com","password":"Demo1234!"}' \
  | jq -r .access_token)

# 2. Consumir endpoint protegido
curl http://127.0.0.1:8000/riesgos/ -H "Authorization: Bearer $TOKEN"
```

## Credenciales seed

```
email:    auditor@grc-demo.com
password: Demo1234!
```