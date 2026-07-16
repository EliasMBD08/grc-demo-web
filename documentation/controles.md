# Controles

Gestión de controles vinculados opcionalmente a un riesgo. La efectividad (`baja`/`media`/`alta`) alimenta el cálculo de riesgo residual del dashboard.

- Prefijo: `/controles`
- Auth: Bearer requerido

---

## Enums

### `TipoControl`

```json
["preventivo", "detectivo", "correctivo"]
```

### `NaturalezaControl`

```json
["manual", "automatico", "semi_automatico"]
```

### `FrecuenciaControl`

```json
["diaria", "semanal", "mensual", "trimestral", "semestral", "anual"]
```

### `EfectividadControl`

```json
["baja", "media", "alta"]
```

| Efectividad | Factor (riesgo residual demo) |
|---|---|
| `baja` | 0.2 |
| `media` | 0.5 |
| `alta` | 0.8 |

---

## `POST /controles/`

Crea un control.

### Request

```json
{
  "codigo": "C-0042",
  "nombre": "WAF en capa perimetral",
  "descripcion": "Filtrado OWASP top 10",
  "tipo": "preventivo",
  "naturaleza": "automatico",
  "frecuencia": "diaria",
  "efectividad": "alta",
  "responsable": "DevSecOps",
  "riesgo_id": "f3a1c9b2-9a8e-4b7f-bd5a-1c2d3e4f5a6b"
}
```

| Campo | Tipo | Req | Validación |
|---|---|---|---|
| `codigo` | string | sí | Regex `^C-\d{3,6}$`, UPPER |
| `nombre` | string | sí | 3–200 chars |
| `descripcion` | string | no | ≤ 2000 chars |
| `tipo` | enum | sí | Ver arriba |
| `naturaleza` | enum | sí | Ver arriba |
| `frecuencia` | enum | sí | Ver arriba |
| `efectividad` | enum | sí | Ver arriba |
| `responsable` | string | sí | 2–200 chars |
| `riesgo_id` | UUID | no | FK → `riesgos.id` (ON DELETE SET NULL) |

### Response 201

```json
{
  "id": "9b1a2c3d-...",
  "codigo": "C-0042",
  "nombre": "WAF en capa perimetral",
  "descripcion": "Filtrado OWASP top 10",
  "tipo": "preventivo",
  "naturaleza": "automatico",
  "frecuencia": "diaria",
  "efectividad": "alta",
  "responsable": "DevSecOps",
  "riesgo_id": "f3a1c9b2-...",
  "activo": true,
  "creado_en": "2025-01-15T10:00:00Z",
  "actualizado_en": "2025-01-15T10:00:00Z"
}
```

### Errores

- `400` — código duplicado
- `422` — `riesgo_id` no es UUID válido

---

## `GET /controles/`

Lista controles. Acepta filtro opcional por riesgo.

### Query

| Param | Tipo | Descripción |
|---|---|---|
| `riesgo_id` | UUID | Si se envía, devuelve solo controles de ese riesgo |

### Ejemplos

```http
GET /controles/
GET /controles/?riesgo_id=f3a1c9b2-9a8e-4b7f-bd5a-1c2d3e4f5a6b
```

### Response 200

Array de controles (schema arriba).

---

## `GET /controles/{control_id}`

Obtiene un control por UUID.

### Response 200

Control individual.

### Errores

- `404` — control no encontrado

---

## `PATCH /controles/{control_id}`

Actualiza campos opcionales. No permite cambiar `codigo`, `tipo`, `naturaleza`, `frecuencia`, `riesgo_id` ni `activo` (usar `DELETE` para desactivar).

### Request

```json
{
  "nombre": "WAF actualizado",
  "descripcion": "Ahora con ML-based rules",
  "responsable": "SecOps",
  "efectividad": "media"
}
```

| Campo | Tipo | Validación |
|---|---|---|
| `nombre` | string | 3–200 |
| `descripcion` | string | ≤ 2000 |
| `responsable` | string | 2–200 |
| `efectividad` | enum | Ver arriba |

### Response 200

Control actualizado.

### Errores

- `404` — control no encontrado

---

## `DELETE /controles/{control_id}`

Soft-delete: marca `activo=false`. La fila permanece y los hallazgos siguen vinculados (FK ON DELETE SET NULL).

### Response 200

Devuelve el control con `activo=false`.

### Errores

- `404` — control no encontrado

---

## Reglas de dominio

- `Control.crear()` requiere `efectividad` válida (Pydantic lo valida).
- `Control.actualizar()` solo modifica los campos provistos.
- `Control.desactivar()` es idempotente (`activo=false` aunque ya estuviera inactivo).
- No hay reactivación vía API: crear uno nuevo con código distinto.

---

## Ejemplo completo

```bash
TOKEN="..."

# Crear control asociado a un riesgo
curl -X POST http://127.0.0.1:8000/controles/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "codigo":"C-0042",
    "nombre":"WAF perimetral",
    "tipo":"preventivo",
    "naturaleza":"automatico",
    "frecuencia":"diaria",
    "efectividad":"alta",
    "responsable":"DevSecOps",
    "riesgo_id":"<RIESGO_ID>"
  }'

# Filtrar por riesgo
curl "http://127.0.0.1:8000/controles/?riesgo_id=<RIESGO_ID>" \
  -H "Authorization: Bearer $TOKEN"
```