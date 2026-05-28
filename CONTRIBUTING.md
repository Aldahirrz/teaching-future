# Cómo contribuir a teaching-future

Gracias por querer contribuir. Este proyecto es para la comunidad de educadores de tecnología.

---

## Tipos de contribuciones

- **Escenas 3D** — nuevos componentes Three.js para visualizar conceptos (grafos, redes, memoria, etc.)
- **Animaciones** — escenas de Motion Canvas para algoritmos y estructuras de datos
- **Temas** — temas visuales de Slidev para distintos estilos
- **Documentación** — guías, tutoriales, ejemplos
- **Bugs** — reporte y corrección de errores

---

## Proceso

1. **Fork** el repositorio
2. Crea una rama: `git checkout -b feat/nombre-de-tu-aporte`
3. Haz tus cambios y confirma: `git commit -m "feat: descripción clara"`
4. Abre un **Pull Request** describiendo qué hiciste y por qué

---

## Convención de commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/):

| Prefijo | Cuándo usarlo |
|---|---|
| `feat:` | Nueva funcionalidad |
| `fix:` | Corrección de bug |
| `docs:` | Solo cambios en documentación |
| `style:` | Formato, sin cambio de lógica |
| `refactor:` | Refactorización sin nuevo feature ni fix |
| `chore:` | Tareas de mantenimiento |

---

## Agregar una nueva escena 3D

1. Crea `packages/slides/components/TuComponente.vue`
2. Úsalo en cualquier slide con `<TuComponente />`
3. Documenta los props en un comentario al inicio del archivo
4. Agrega un ejemplo en `docs/ejemplos/`

---

## Agregar una animación de Motion Canvas

1. Crea `packages/animations/src/scenes/tu-animacion.tsx`
2. Regístrala en `packages/animations/src/project.ts`
3. Agrega una captura de pantalla o GIF en `docs/ejemplos/`

---

## Reportar un bug

Usa el template de issue en `.github/ISSUE_TEMPLATE/bug_report.md`.

---

## Código de conducta

Sé respetuoso. Este es un espacio de aprendizaje colectivo.
