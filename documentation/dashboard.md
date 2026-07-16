# Dashboard

Endpoint agregado para KPIs demo. Lee todas las tablas en memoria y devuelve distribuciones + mapa de riesgo residual.

- Prefijo: `/dashboard`
- Auth: Bearer requerido
- Performance: O(n) sobre las tablas. Cacheable con `ETag`/`If-None-Match` en producción.

---

## `GET /dashboard/`

### Response 200

```json
{
  "resumen": {
    "total_riesgos": 4,
    "total_controles": 5,
    "total_auditorias": 2,
    "total_hallazgos": 5,
    "total_no_conformidades": 2
  },
  "riesgos_por_nivel": {
    "bajo": 1,
    "medio": 1,
    "alto": 1,
    "critico": 1
  },
  "riesgos_por_categoria": {
    "tecnologico": 1,
    "operativo": 1,
    "financiero": 1,
    "cumplimiento": 1
  },
  "controles_por_tipo": {
    "preventivo": 2,
    "detectivo": 2,
    "correctivo": 1
  },
  "controles_por_efectividad": {
    "alta": 3,
    "media": 2
  },
  "auditorias_por_estado": {
    "planificada": 1,
    "en_curso": 1
  },
  "hallazgos_por_severidad": {
    "alta": 1,
    "media": 2,
    "baja": 2
  },
  "hallazgos_por_estado": {
    "abierto": 2,
    "en_tratamiento": 1,
    "cerrado": 2
  },
  "mapa_riesgos": [
    {
      "codigo": "R-0001",
      "nombre": "Acceso no autorizado a datos",
      "categoria": "tecnologico",
      "nivel_inherente": "critico",
      "controles_count": 1,
      "riesgo_residual": 20,
      "nivel_residual": "critico"
    }
  ]
}
```

---

## Schema

### `resumen`

| Campo | Tipo | Descripción |
|---|---|---|
| `total_riesgos` | int | Count de tabla `riesgos` |
| `total_controles` | int | Count de tabla `controles` (incluye inactivos) |
| `total_auditorias` | int | Count de tabla `auditorias` |
| `total_hallazgos` | int | Count de tabla `hallazgos` |
| `total_no_conformidades` | int | Hallazgos con `tipo=no_conformidad` |

### Distribuciones (`*_por_*`)

Objetos `dict[enum_value, count]`. Claves ausentes = count 0 (no se incluyen).

### `mapa_riesgos[]`

| Campo | Tipo | Descripción |
|---|---|---|
| `codigo` | string | Código del riesgo (R-XXXX) |
| `nombre` | string | Nombre del riesgo |
| `categoria` | enum | `CategoriaRiesgo` |
| `nivel_inherente` | enum | `NivelRiesgo` calculado |
| `controles_count` | int | Controles activos vinculados (`riesgo_id == riesgo.id`) |
| `riesgo_residual` | int | Score residual calculado (1–25) |
| `nivel_residual` | enum | `bajo`/`medio`/`alto`/`critico` (mismo bucketing que inherente) |

---

## Algoritmo de riesgo residual

Definido en `src/riesgos/domain/value_objects.py::calcular_riesgo_residual`:

```python
def calcular_riesgo_residual(inherente: int, controles_efectivos: int) -> int:
    reduccion = min(0.7, 0.2 * max(controles_efectivos, 0))
    residual = round(inherente * (1 - reduccion))
    return max(residual, 1)
```

Donde `controles_efectivos` se calcula en el use case como:

```python
factor_total = sum(EFECTIVIDAD_FACTOR[c.efectividad] for c in controles_asociados)
controles_efectivos = int(factor_total * 5)
```

> Es un cálculo demo, no una metodología formal de gestión de riesgos. Para producción usar MAGERIT, ISO 27005, NIST SP 800-30 u otra.

Bucketing:

| Score | Nivel |
|---|---|
| ≤ 4 | `bajo` |
| 5–9 | `medio` |
| 10–16 | `alto` |
| ≥ 17 | `critico` |

---

## Errores

- `401` — sin token
- `500` — error de DB (ver logs)

---

## Ejemplo

```bash
TOKEN="..."
curl http://127.0.0.1:8000/dashboard/ \
  -H "Authorization: Bearer $TOKEN" | jq '.mapa_riesgos[] | {codigo, nivel_inherente, nivel_residual}'
```

Salida esperada (con seed):

```json
{ "codigo": "R-0001", "nivel_inherente": "critico", "nivel_residual": "critico" }
{ "codigo": "R-0002", "nivel_inherente": "alto",    "nivel_residual": "medio" }
{ "codigo": "R-0003", "nivel_inherente": "alto",    "nivel_residual": "medio" }
{ "codigo": "R-0004", "nivel_inherente": "medio",   "nivel_residual": "bajo" }
```

---

## Consideraciones de escalado

- Para >10k registros, mover a una vista materializada `mv_dashboard` refrescada por trigger o cron.
- Cachear respuesta agregada con TTL de 60 s.
- Calcular riesgo residual en una CTE para evitar N+1.