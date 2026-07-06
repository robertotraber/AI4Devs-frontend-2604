# Prompts iniciales — Página "Position" (kanban de candidatos)

Ejercicio AI4Devs-frontend. IDE + agente: Claude Code (modelo Claude Fable 5).
Metodología: se aplicaron las reglas de `frontend-buenas-practicas.md` (plan
antes de tocar código — R20, restricciones negativas explícitas — R23, sin
dependencias no aprobadas — R22).

---

## Prompt 1 — Contexto + reglas + enunciado (exploración y plan)

```
dadas estas reglas: @frontend-buenas-practicas.md necesito que me ayudes a
solucionar este reto:

[enunciado completo del ejercicio "Creando la interfaz de gestión de
aplicaciones de LTI": página position tipo kanban, título con flecha de
volver, una columna por fase, tarjeta por candidato con nombre y puntuación
media, drag & drop para cambiar de fase, responsive móvil, y los tres
endpoints GET /positions/:id/interviewFlow, GET /positions/:id/candidates
y PUT /candidates/:id/stage]
```

El agente se lanzó en **modo plan** (sin permiso de escritura): exploró
`frontend/` y `backend/`, verificó el contrato REAL de los endpoints contra el
código del backend (difiere del enunciado, ver Decisiones) y presentó el plan
antes de escribir una sola línea (R20).

## Prompt 2 — Decisiones de dependencias y alcance (respuestas al agente)

```
- Drag & drop: @dnd-kit/core + @dnd-kit/utilities (aprobación explícita de la
  única dependencia nueva; accesible por teclado, compatible React 18).
- i18n: catálogo simple sin dependencias (src/i18n/texts.ts con t() tipada)
  para cumplir R19 sin sobre-construir (R18).
- Rama: frontend-RT. Commit local sin push (revisión humana antes de
  publicar, R22).

Restricciones negativas (R23): no añadir axios (no está en package.json del
frontend; usar fetch), no usar @dnd-kit/sortable (solo importa la columna
destino, no el orden), no tocar el backend ni candidateService.js ni App.tsx,
no migrar los textos legados a i18n, componentes nuevos en TypeScript de
<150 líneas con una sola responsabilidad (R2), organizados por feature en
features/position/ (R1), accesibilidad WCAG AA (R14/R15) y
prefers-reduced-motion (R17).
```

## Prompt 3 — Implementación (plan aprobado)

```
Aprueba el plan y ejecútalo:
1. src/i18n/texts.ts — catálogo tipado.
2. features/position/positionService.ts — fetch tipado: getPositionFlow
   (des-anida el doble interviewFlow.interviewFlow y ordena steps por
   orderIndex con desempate por id), getPositionCandidates,
   updateCandidateStep (PUT /candidates/:candidateId con
   { applicationId, currentInterviewStep: stepId }).
3. features/position/usePositionKanban.ts — Promise.all de los dos GET,
   estados loading/error/ready, moveCandidate con actualización optimista y
   rollback si el PUT falla.
4. CandidateCard.tsx (useDraggable, id = applicationId), KanbanColumn.tsx
   (useDroppable, id = step.id, section + h2 + contador), PositionDetail.tsx
   (header con flecha aria-label + h1, DndContext con PointerSensor y
   KeyboardSensor, estados vacío/error, Row/Col xs=12 md=6 lg=3 para móvil).
5. App.js: ruta /positions/:id. Positions.tsx: id en el mock (1 y 2 existen
   en el seed; 3 demuestra el estado de error) y "Ver proceso" → navigate.
```

## Prompt 4 — Verificación end-to-end

```
Arranca la base de datos (docker-compose up -d), el backend (prisma migrate +
seed con npx ts-node prisma/seed.ts + npm run dev, puerto 3010) y el frontend
(npm start). Verifica en el navegador:
- /positions → "Ver proceso" → /positions/1 con título, 3 columnas ordenadas
  y los candidatos del seed en su fase con su puntuación media.
- Drag entre columnas → PUT /candidates/:id 200 → recarga y persiste.
- Rollback: con el backend parado, arrastrar revierte la tarjeta y muestra
  un Alert con role="alert".
- Teclado: Tab a la tarjeta, Espacio levanta, flechas mueven, Espacio suelta.
- /positions/2 → estado vacío (el seed no define fases para ese flow).
- /positions/3 → estado de error.
- 375px de ancho → columnas apiladas a ancho completo.
```

---

## Decisiones registradas

| Decisión | Motivo |
|---|---|
| Rutas reales ≠ enunciado | El backend expone `GET /position/:id/interviewflow` (singular, minúsculas), `GET /position/:id/candidates` y `PUT /candidates/:id` (sin `/stage`). Se programó contra el código real, no contra el enunciado. |
| `fetch` en lugar de axios | axios no figura en `frontend/package.json` (su uso en `candidateService.js` es un bug latente que se documenta pero no se corrige — fuera de alcance). |
| dnd-kit sin `sortable` | Solo importa la columna destino; el orden dentro de la columna no es requisito (KISS/R18). |
| Draggable id = `applicationId` | Único por tarjeta dentro de la posición; el PUT necesita además `candidateId`, que viaja en `data`. |
| Mapeo candidato→columna por nombre de fase | `GET .../candidates` devuelve `currentInterviewStep` como nombre (string), no como id. |
| Orden de columnas con desempate por id | El seed tiene dos fases con el mismo `orderIndex`. |
| Estado vacío y de error explícitos | La position 2 del seed no tiene fases; la 3 del mock no existe en BD. |
