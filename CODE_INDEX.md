# Turnos La Amistad — Mapa del Código (CODE_INDEX)

> **Propósito:** Mapa de referencia rápida para no tener que leer todo `public/index.html` (~3550 líneas) en cada cambio.
> **Última versión documentada:** `v62` (ver `APP_VERSION` y `.ver-badge` en `public/index.html`).

---

## Reglas obligatorias para cada actualización

1. **Incrementar versión en cada update:** Actualizar `.ver-badge` (HTML líneas `409` y `425`) y `const APP_VERSION` (línea `477`) en `public/index.html`.
2. **Mantener sincronizados los 3 archivos HTML:**
   - `public/index.html` (principal, desplegado en Netlify: `https://turnos-la-amistad.netlify.app/`)
   - `Turnos_La_Amistad_v35.html`
   - `Turnos_La_Amistad_v36.html`
   Después de editar `public/index.html`, copiarlo idéntico a los otros dos y verificar hashes.
3. **Preservación de datos:**
   - Clave `localStorage`: `'turnos-amistad'` (sesión: `'turnos-amistad-session'`, pendiente nube: `'turnos-amistad-pending'`).
   - Nodo Firebase RTDB: `'turnos_amistad'`.
   - Usar SIEMPRE `normalizeState(raw, false)` al cargar nube/local/backup para no perder `ov`, `rot`, `locked`, `feriados`, `notas`, `vacaciones`, `people`, `week`, `users`.
   - Nunca llamar `save()` en acciones de solo lectura (ej. `#btn-today` solo llama `render()`).
4. **Idioma:** Toda la UI y textos en español argentino.

---

## Esquema del Estado Global (`S`)

Definido en `DEFAULT_STATE` (`public/index.html:545-583`) y normalizado en `normalizeState` (`603-628`):

| Clave | Tipo | Descripción |
|---|---|---|
| `people` | `Array<Person>` | `{ id, name, shift ('M'|'T'|'V'), franco (-1..6), caja, ini, fin, isAC, noRota, noExtra, cajasOk, dailyHours, targetHours, domSchedule, excep }` |
| `cajas` | `number` | Cantidad total de cajas (default `7`) |
| `prio` | `number[]` | Prioridad de cajas de mayor a menor (ej. `[5,4,3,1,2,6]`) |
| `cajasAC` | `number[]` | Cajas de Atención al Cliente (ej. `[7]`) |
| `corrDias` | `number[]` (7) | Mínimo de cajas correlativas requeridas por día de semana (`0..6`: Lun..Dom) |
| `rot` | `{ [YYYY-MM-DD]: { [pid]: caja } }` | Asignaciones generadas por `rotarCajas()` |
| `rotExt` | `{ [YYYY-MM-DD]: { [pid]: { ini, fin } } }` | Extensiones automáticas de horas extras (<8h/día) para rellenar huecos correlativos al rotar |
| `ov` | `{ [YYYY-MM-DD]: { [pid]: overrideObj } }` | Modificaciones manuales por día y persona |
| `locked` | `{ [YYYY-MM-DD]: true }` | Días bloqueados (no se modifican en `rotarCajas()` ni `#reset`) |
| `vacaciones` | `Array<Vac>` | `{ id, pid, desde: 'YYYY-MM-DD', hasta: 'YYYY-MM-DD', label: 'Licencia anual' }` |
| `perConfigs` | `Array<PerCfg>` | `{ id, name, desde: 'YYYY-MM-DD', hasta: 'YYYY-MM-DD', data: { people, cajas, prio, cajasAC, corrDias, reglas, alt, restr } }` |
| `feriados` | `{ [YYYY-MM-DD]: { name } }` | Feriados (cuentan horas como extras) |
| `notas` | `{ [YYYY-MM-DD]: string }` | Observaciones del día |
| `reglas` | `Array<Regla>` | `{ id, cajas, modo ('alguna'|'todas'), dias }` |
| `alt` | `Array<Alt>` | Alternancias semanales entre personas |
| `restr` | `Array<Restr>` | Cajas exclusivas `{ id, caja, personas }` |
| `week` | `Array<DayCfg>` (7) | Lunes (0) a Domingo (6): `{ M, T, hM, hT, nM, nT }` |
| `users` | `Array<User>` | `{ id, username, passHash, isMaster, perms }` (Master `maxi` siempre asegurado por `ensureMasterUser`) |

---

## Permisos (`PERMS_DEF`, línea `481`)

- `ver_cal`: Ver Calendario y Semana (`tab-cal`, `tab-sem`)
- `editar_turnos`: Editar turnos, notas, feriados, vacaciones y bloqueos
- `rotar`: Rotar cajas y regenerar mes
- `config`: Configurar Días, Personal y Reglas (`tab-day`, `tab-per`)
- `reportes`: Ver Hs. Extras y Estadística Cajas (`tab-rep`, `tab-box`)
- `exportar`: Exportar Excel, Imagen, Imprimir y WhatsApp (`tab-img`)
- `respaldo`: Deshacer cambios (`Ctrl+Z`/`Ctrl+Y`) y Respaldo JSON (`#btn-backup`)
- **Master (`maxi` / `426485`):** Acceso completo + botón `👥 Usuarios` (`openUsersModal`) para crear/eliminar usuarios, cambiar contraseñas y asignar permisos.

---

## Mapa de `public/index.html` por Líneas

| Sección | Líneas | Símbolos / Funciones clave |
|---|---|---|
| Head, SDKs y CSS | `1–404` | CSS variables, `.day.locked-day`, `.cov.vac-tag`, `.auth-screen`, `.export-card`, `@media print` |
| HTML Login + Header + Tabs + Main | `407–448` | `#auth-screen`, `#login-form`, `#app-header`, `.ver-badge`, `#user-pill`, `#btn-users`, `#btn-logout`, `#main`, `#layer` |
| Config y Auth / Hash / Estado Base | `450–630` | `APP_VERSION`, `PERMS_DEF`, `sha256Hex`, `hashPassword`, `DEFAULT_STATE`, `ensureMasterUser`, `normalizeState` |
| Sesión y Permisos | `634–726` | `isMaster`, `hasPerm`, `canMutateAny`, `tryAutoLogin`, `syncAuthWithState`, `updateAuthUI` |
| Firebase RTDB | `728–785` | `initFirebase` (con protección `PENDING_KEY` y `normalizeState`) |
| Undo / Redo y Helpers Tiempo/Extras | `786–975` | `pushUndo`, `undo`, `redo`, `calcExtraMins`, `isExtra`, `computeOvertimeStats` |
| Motor de Planificación | `977–1123` | `altCaja`, `cajasOrden`, `freeSlot`, `count`, `getVacacionFor`, `plan`, `setOv`, `proposals`, `monthDays` |
| Correlatividad y Reglas | `1125–1200` | `isCajaCorrelativa`, `occOf`, `reglaFallas`, `mismaCaja`, `reglasFallidas` |
| Rotación de Cajas (Mes/Semana/Fecha) | `1201–1640` | `openRotarModal(presetDays)`, `rotarCajas(customDays, allowMod)` (`S.locked`, `S.ov` protegido salvo `#rot-allow-mod`, `S.corrDias`, reparto equitativo `<8h/día` en `S.rotExt`) |
| Validaciones y Persistencia/Backup | `1641–1800` | `lowHourRows`, `problems`, `flushCloudSave`, `save`, `loadLocal`, `commit`, `exportBackupJSON`, `importBackupJSON`, `openBackupSheet` |
| Modales: Usuarios, Vacaciones, Bloqueo, Notas, Feriados, Asistente IA | `1801–2360` | `openUsersModal`, `openVacacionesModal`, `isDayLocked`, `toggleLockDay`, `openNoteModal`, `openFeriadoModal`, `openAIAssistantModal`, `parseAICommandsLocal`, `parseAICommandsGemini`, `executeAIActions` |
| Vistas: Render, Semana, Calendario | `2096–2315` | `VIEW_PERM`, `render`, `renderSem`, `renderCal` |
| Tabla Diaria, WhatsApp, Detalle | `2316–2495` | `buildDayTableHTML`, `copyWhatsAppDay`, `renderDetail` |
| Vistas: Export Img, Hs Extras, Estadísticas | `2496–2740` | `renderImgExport`, `renderRep`, `renderBox`, `downloadSingleImage`, `downloadRangeImage` |
| Config Días y Personal | `2741–3080` | `renderDay`, `renderPer` (`S.corrDias` por día, acordeones, excepciones, reglas, cascada de borrado) |
| Modales de Turno y Drag & Drop | `3081–3463` | `sheet`, `close`, `toast`, `openAddPersonToCell`, `setupDayTableInteractions`, `openPerson`, `openProps` |
| Exportación Excel (XLSX) | `3464–3665` | `exportWeekXlsx`, `exportXlsx` |
| Eventos Globales y Arranque | `3666–3745` | `window.go`, `#login-form`, `#btn-users`, `#btn-logout`, `#btn-today`, `keydown`, `pagehide`, `loadLocal();render();initFirebase()` |

---

## Comandos Útiles (PowerShell)

```powershell
# 1. Validar sintaxis JS de public/index.html
node -e "const fs=require('fs');const h=fs.readFileSync('public/index.html','utf8');const s=h.match(/<script[\s\S]*?<\/script>/gi);s.forEach((x,i)=>{const c=x.replace(/<script[^>]*>|<\/script>/gi,'');if(c.trim())new Function(c)});console.log('OK')"

# 2. Sincronizar los 3 archivos HTML
Copy-Item "public\index.html" "Turnos_La_Amistad_v35.html" -Force
Copy-Item "public\index.html" "Turnos_La_Amistad_v36.html" -Force

# 3. Subir cambios a GitHub (Netlify deploya automático)
git add -A
git commit -m "Descripción del cambio"
& "C:\Program Files\Git\cmd\git.exe" push origin main
```
