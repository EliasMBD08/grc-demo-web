# Riesgos

Gestión de riesgos (identificación, evaluación, tratamiento). El nivel inherente se calcula como `probabilidad * impacto` con reglas:

| Score (`p*i`) | Nivel |
|---|---|
| ≤ 4 | `bajo` |
| 5–9 | `medio` |
| 10–16 | `alto` |
| ≥ 17 | `critico` |

- Prefijo: `/riesgos`
- Auth: Bearer requerido en todos los endpoints

---

## Enums

### `CategoriaRiesgo`

```json
["estrategico", "operativo", "financiero", "cumplimiento", "tecnologico", "reputacional"]
```

### `EstadoRiesgo`

```json
["identificado", "evaluado", "en_tratamiento", "aceptado", "cerrado"]
```

> Crear → siempre `identificado`. Evaluar → `evaluado`. Cambiar estado → solo transiciones permitidas (no se puede regresar a `identificado`).

---

## `POST /riesgos/`

Crea un riesgo.

### Request

```json
{
  "codigo": "R-0042",
  "nombre": "Fuga de datos en backups",
  "descripcion": "Backups sin cifrar expuestos en S3",
  "categoria": "tecnologico",
  "probabilidad": 4,
  "impacto": 5,
  "responsable": "CISO"
}
```

| Campo | Tipo | Req | Validación |
|---|---|---|---|
| `codigo` | string | sí | Regex `^R-\d{3,6}$`, normalizado a UPPER |
| `nombre` | string | sí | 3–200 chars |
| `descripcion` | string | no | ≤ 2000 chars, default `""` |
| `categoria` | enum | sí | Ver arriba |
| `probabilidad` | int | sí | 1–5 |
| `impacto` | int | sí | 1–5 |
| `responsable` | string | sí | 2–200 chars |

### Response 201

```json
{
  "id": "f3a1c9b2-9a8e-4b7f-bd5a-1c2d3e4f5a6b",
  "codigo": "R-0042",
  "nombre": "Fuga de datos en backups",
  "descripcion": "Backups sin cifrar expuestos en S3",
  "categoria": "tecnologico",
  "estado": "identificado",
  "probabilidad": 4,
  "impacto": 5,
  "nivel_inherente": "critico",
  "responsable": "CISO",
  "creado_en": "2025-01-15T10:00:00Z",
  "actualizado_en": "2025-01-15T10:00:00Z"
}
```

### Errores

- `401` — sin token
- `400` — código duplicado (`code=validation_error`)
- `422` — payload inválido (probabilidad fuera de rango, etc.)

---

## `GET /riesgos/`

Lista todos los riesgos ordenados por `codigo`.

### Response 200

```json
[
  {
    "id": "...",
    "codigo": "R-0001",
    "nombre": "...",
    "nivel_inherente": "critico",
    "..."
  }
]
```

---

## `GET /riesgos/{riesgo_id}`

Obtiene un riesgo por UUID.

### Response 200

Mismo schema que el response de creación.

### Errores

- `404` — riesgo no encontrado

---

## `PATCH /riesgos/{riesgo_id}`

Actualiza campos opcionales (no cambia `codigo`, `categoria`, `probabilidad`, `impacto`, `estado`, `nivel_inherente`).

### Request

```json
{
  "nombre": "Fuga de datos cifrados",
  "descripcion": "Backups ahora cifrados",
  "responsable": "CISO + DevOps"
}
```

| Campo | Tipo | Req |
|---|---|---|
| `nombre` | string | no, 3–200 |
| `descripcion` | string | no, ≤ 2000 |
| `responsable` | string | no, 2–200 |

### Response 200

Riesgo actualizado.

### Errores

- `404` — riesgo no encontrado

---

## `DELETE /riesgos/{riesgo_id}`

Elimina el riesgo. FKs a `controles` y `hallazgos` quedan `NULL`.

### Response 204

Sin body.

### Errores

- `404` — riesgo no encontrado

---

## `POST /riesgos/{riesgo_id}/evaluar`

Recalcula `nivel_inherente` y transiciona el estado a `evaluado`.

### Request

```json
{
  "probabilidad": 2,
  "impacto": 3
}
```

| Campo | Tipo | Req | Validación |
|---|---|---|---|
| `probabilidad` | int | sí | 1–5 |
| `impacto` | int | sí | 1–5 |

### Response 200

```json
{
  "id": "f3a1c9b2-...",
  "nivel_inherente": "medio",
  "estado": "evaluado",
  "..."
}
```

### Errores

- `404` — riesgo no encontrado

---

## `POST /riesgos/{riesgo_id}/estado`

Cambia manualmente el estado del riesgo.

### Request

```json
{ "estado": "en_tratamiento" }
```

| Campo | Tipo | Req |
|---|---|---|
| `estado` | `EstadoRiesgo` | sí |

Transiciones válidas:

| Desde | Hacia |
|---|---|
| `evaluado` | `en_tratamiento`, `aceptado`, `cerrado` |
| `en_tratamiento` | `aceptado`, `cerrado` |
| `aceptado` | `cerrado` |
| `cerrado` | (ninguno) |

### Response 200

Riesgo actualizado.

### Errores

- `404` — riesgo no encontrado
- `400` — transición inválida

---

## Ejemplo completo

```bash
TOKEN="..."

# Crear
curl -X POST http://127.0.0.1:8000/riesgos/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"codigo":"R-0042","nombre":"Demo","categoria":"tecnologico","probabilidad":4,"impacto":5,"responsable":"CISO"}'

# Evaluar
curl -X POST http://127.0.0.1:8000/riesgos/<ID>/evaluar \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"probabilidad":2,"impacto":3}'

# Cambiar estado
curl -X POST http://127.0.0.1:8000/riesgos/<ID>/estado \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"estado":"en_tratamiento"}'
```