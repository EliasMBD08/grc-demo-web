# Auditorías

Planificación y ejecución de auditorías. Cada auditoría tiene un `Periodo` (rango `fecha_inicio`..`fecha_fin`) y transiciones de estado controladas.

- Prefijo: `/auditorias`
- Auth: Bearer requerido

---

## Enums

### `TipoAuditoria`

```json
["interna", "externa", "cumplimiento", "financiera", "operativa", "sistemas"]
```

### `EstadoAuditoria`

```json
["planificada", "en_curso", "completada", "cancelada"]
```

### Máquina de estados

```
planificada ──► en_curso ──► completada
     │              │
     └──────┬───────┘
            ▼
        cancelada
```

Implementado como matriz de transiciones en `Auditoria.cambiar_estado()`.

---

## `POST /auditorias/`

Crea una auditoría en estado `planificada`.

### Request

```json
{
  "codigo": "AUD-0042",
  "nombre": "Auditoría ISO 27001 2025",
  "objetivo": "Validar controles A.5–A.18",
  "alcance": "Sistemas core y servicios cloud",
  "tipo": "externa",
  "fecha_inicio": "2025-02-01",
  "fecha_fin": "2025-03-15",
  "auditor_lider": "Ana Auditor"
}
```

| Campo | Tipo | Req | Validación |
|---|---|---|---|
| `codigo` | string | sí | Regex `^AUD-\d{3,6}$`, UPPER |
| `nombre` | string | sí | 3–200 chars |
| `objetivo` | string | no | ≤ 2000 chars |
| `alcance` | string | no | ≤ 2000 chars |
| `tipo` | enum | sí | Ver arriba |
| `fecha_inicio` | date | sí | ISO 8601 `YYYY-MM-DD` |
| `fecha_fin` | date | sí | `>= fecha_inicio` (Pydantic validator) |
| `auditor_lider` | string | sí | 2–200 chars |

### Response 201

```json
{
  "id": "a1b2c3d4-...",
  "codigo": "AUD-0042",
  "nombre": "Auditoría ISO 27001 2025",
  "objetivo": "Validar controles A.5–A.18",
  "alcance": "Sistemas core y servicios cloud",
  "tipo": "externa",
  "estado": "planificada",
  "fecha_inicio": "2025-02-01",
  "fecha_fin": "2025-03-15",
  "auditor_lider": "Ana Auditor",
  "creado_en": "2025-01-15T10:00:00Z",
  "actualizado_en": "2025-01-15T10:00:00Z"
}
```

### Errores

- `400` — código duplicado
- `422` — `fecha_fin < fecha_inicio` o payload inválido

---

## `GET /auditorias/`

Lista todas las auditorías ordenadas por `fecha_inicio DESC` (más recientes primero).

### Response 200

Array de auditorías.

---

## `GET /auditorias/{auditoria_id}`

Obtiene una auditoría por UUID.

### Response 200

Auditoría individual.

### Errores

- `404` — auditoría no encontrada

---

## `PATCH /auditorias/{auditoria_id}`

Actualiza `nombre`, `objetivo`, `alcance`, `auditor_lider`. No permite cambiar `codigo`, `tipo`, fechas ni estado.

### Request

```json
{
  "nombre": "Auditoría ISO 27001 extendida",
  "alcance": "Sistemas core, cloud, servicios externos"
}
```

| Campo | Tipo | Validación |
|---|---|---|
| `nombre` | string | 3–200 |
| `objetivo` | string | ≤ 2000 |
| `alcance` | string | ≤ 2000 |
| `auditor_lider` | string | 2–200 |

### Response 200

Auditoría actualizada.

### Errores

- `404` — auditoría no encontrada

---

## `POST /auditorias/{auditoria_id}/estado`

Cambia el estado respetando la máquina de transiciones.

### Request

```json
{ "estado": "en_curso" }
```

| Campo | Tipo | Req |
|---|---|---|
| `estado` | `EstadoAuditoria` | sí |

### Transiciones válidas

| Actual | Permitidos |
|---|---|
| `planificada` | `en_curso`, `cancelada` |
| `en_curso` | `completada`, `cancelada` |
| `completada` | (ninguno) |
| `cancelada` | (ninguno) |

### Response 200

```json
{
  "id": "a1b2c3d4-...",
  "estado": "en_curso",
  "..."
}
```

### Errores

- `404` — auditoría no encontrada
- `400` — transición inválida (`code=validation_error`)

---

## Relación con hallazgos

Los hallazgos referencian `auditoria_id` (FK ON DELETE SET NULL). Al eliminar la auditoría, los hallazgos quedan huérfanos pero conservan la evidencia. Para verlos:

```http
GET /hallazgos/?auditoria_id=<ID>
```

---

## Ejemplo completo

```bash
TOKEN="..."

# Crear
curl -X POST http://127.0.0.1:8000/auditorias/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "codigo":"AUD-0042",
    "nombre":"Auditoría demo",
    "objetivo":"...",
    "alcance":"...",
    "tipo":"interna",
    "fecha_inicio":"2025-02-01",
    "fecha_fin":"2025-02-28",
    "auditor_lider":"Ana"
  }'

# Iniciar
curl -X POST http://127.0.0.1:8000/auditorias/<ID>/estado \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"estado":"en_curso"}'

# Finalizar
curl -X POST http://127.0.0.1:8000/auditorias/<ID>/estado \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"estado":"completada"}'
```