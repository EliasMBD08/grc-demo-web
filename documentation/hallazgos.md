# Hallazgos

Hallazgos detectados durante auditorías, asociados opcionalmente a un control y a una auditoría. Ciclo de vida: `abierto → en_tratamiento → cerrado`.

- Prefijo: `/hallazgos`
- Auth: Bearer requerido

---

## Enums

### `TipoHallazgo`

```json
["conformidad", "no_conformidad", "observacion", "oportunidad_mejora"]
```

### `SeveridadHallazgo`

```json
["baja", "media", "alta", "critica"]
```

### `EstadoHallazgo`

```json
["abierto", "en_tratamiento", "cerrado"]
```

### Flujo de estados

```
abierto ──► en_tratamiento ──► cerrado
   │              │
   └──────────────┴──────────────► cerrado (atajo)
```

Reglas:

- `Hallazgo.cerrar()` siempre permitido.
- `Hallazgo.iniciar_tratamiento()` falla si estado es `cerrado`.

---

## `POST /hallazgos/`

Crea un hallazgo en estado `abierto`.

### Request

```json
{
  "codigo": "H-0042",
  "titulo": "Falta registro de eventos en API",
  "descripcion": "Endpoints de /pagos no escriben a auditoría",
  "tipo": "no_conformidad",
  "severidad": "alta",
  "fecha_deteccion": "2025-02-10",
  "evidencia": "Logs revisados el 2025-02-10 - sin entradas",
  "control_id": "c1d2e3f4-...",
  "auditoria_id": "a1b2c3d4-..."
}
```

| Campo | Tipo | Req | Validación |
|---|---|---|---|
| `codigo` | string | sí | Regex `^H-\d{3,6}$`, UPPER |
| `titulo` | string | sí | 3–200 chars |
| `descripcion` | string | no | ≤ 2000 chars |
| `tipo` | enum | sí | Ver arriba |
| `severidad` | enum | sí | Ver arriba |
| `fecha_deteccion` | date | sí | ISO 8601 |
| `evidencia` | string | no | ≤ 2000 chars |
| `control_id` | UUID | no | FK → `controles.id` (ON DELETE SET NULL) |
| `auditoria_id` | UUID | no | FK → `auditorias.id` (ON DELETE SET NULL) |

### Response 201

```json
{
  "id": "b1c2d3e4-...",
  "codigo": "H-0042",
  "titulo": "Falta registro de eventos en API",
  "descripcion": "Endpoints de /pagos no escriben a auditoría",
  "tipo": "no_conformidad",
  "severidad": "alta",
  "estado": "abierto",
  "fecha_deteccion": "2025-02-10",
  "evidencia": "Logs revisados el 2025-02-10 - sin entradas",
  "control_id": "c1d2e3f4-...",
  "auditoria_id": "a1b2c3d4-...",
  "creado_en": "2025-02-10T08:00:00Z",
  "actualizado_en": "2025-02-10T08:00:00Z"
}
```

### Errores

- `400` — código duplicado
- `422` — `control_id`/`auditoria_id` mal formados

---

## `GET /hallazgos/`

Lista hallazgos. Acepta filtro por auditoría o control (mutuamente excluyentes; el primero gana).

### Query

| Param | Tipo | Descripción |
|---|---|---|
| `auditoria_id` | UUID | Filtra por auditoría |
| `control_id` | UUID | Filtra por control |

> Precedencia: `auditoria_id` > `control_id`. Si ambos presentes, se ignora `control_id`.

### Ejemplos

```http
GET /hallazgos/
GET /hallazgos/?auditoria_id=a1b2c3d4-...
GET /hallazgos/?control_id=c1d2e3f4-...
```

### Orden por defecto

Listado global: `fecha_deteccion DESC`.
Listado filtrado: `severidad DESC` (críticas primero).

### Response 200

Array de hallazgos.

---

## `GET /hallazgos/{hallazgo_id}`

Hallazgo individual.

### Errores

- `404` — no encontrado

---

## `PATCH /hallazgos/{hallazgo_id}`

Actualiza `titulo`, `descripcion`, `evidencia`, `severidad`. No permite cambiar `codigo`, `tipo`, `fecha_deteccion`, `control_id`, `auditoria_id` ni `estado` (usar endpoints dedicados).

### Request

```json
{
  "severidad": "critica",
  "evidencia": "Re-analizado logs: 0 entradas en 30 días"
}
```

### Response 200

Hallazgo actualizado.

### Errores

- `404` — no encontrado

---

## `POST /hallazgos/{hallazgo_id}/tratamiento`

Transiciona a `en_tratamiento`.

### Response 200

```json
{
  "id": "b1c2d3e4-...",
  "estado": "en_tratamiento",
  "..."
}
```

### Errores

- `404` — no encontrado
- `400` — hallazgo ya está `cerrado`

---

## `POST /hallazgos/{hallazgo_id}/cerrar`

Cierra el hallazgo. Emite domain event `HallazgoCerrado`.

### Response 200

```json
{
  "id": "b1c2d3e4-...",
  "estado": "cerrado",
  "actualizado_en": "2025-03-01T15:00:00Z",
  "..."
}
```

### Errores

- `404` — no encontrado

> No hay endpoint de reapertura: una vez cerrado, el hallazgo es inmutable salvo que se cree uno nuevo.

---

## Reglas de borrado

No hay `DELETE` para hallazgos (decisión de demo: mantener trazabilidad). Para "anular", crear otro con `severidad=baja` que documente la cancelación.

---

## Ejemplo completo

```bash
TOKEN="..."

# Crear
curl -X POST http://127.0.0.1:8000/hallazgos/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "codigo":"H-0042",
    "titulo":"Falta de auditoría en API",
    "tipo":"no_conformidad",
    "severidad":"alta",
    "fecha_deteccion":"2025-02-10",
    "control_id":"<CONTROL_ID>",
    "auditoria_id":"<AUDITORIA_ID>"
  }'

# Iniciar tratamiento
curl -X POST http://127.0.0.1:8000/hallazgos/<ID>/tratamiento \
  -H "Authorization: Bearer $TOKEN"

# Cerrar
curl -X POST http://127.0.0.1:8000/hallazgos/<ID>/cerrar \
  -H "Authorization: Bearer $TOKEN"
```