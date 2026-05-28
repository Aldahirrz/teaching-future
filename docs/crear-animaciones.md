# Crear animaciones con Motion Canvas

Motion Canvas permite crear animaciones de algoritmos y conceptos técnicos usando TypeScript. Los cambios se ven en tiempo real en el navegador.

---

## Arrancar el editor

```bash
npm run animations
# Abre http://localhost:9000
```

---

## Estructura de una escena

Cada animación es un archivo `.tsx` en `packages/animations/src/scenes/`:

```typescript
import { makeScene2D, Rect, Txt, waitFor } from '@motion-canvas/2d'

export default makeScene2D(function* (view) {
  // view es el lienzo donde agregas elementos

  // 1. Crear un rectángulo
  const box = <Rect width={200} height={100} fill="#6366f1" radius={8} />
  view.add(box)

  // 2. Animar (yield* espera a que termine)
  yield* box.x(300, 1)        // mueve a x=300 en 1 segundo
  yield* box.fill('#22d3ee', 0.5)  // cambia color

  // 3. Pausar
  yield* waitFor(1)
})
```

---

## Animaciones en paralelo vs secuencial

```typescript
import { all, sequence } from '@motion-canvas/core'

// Paralelo — ambas animaciones al mismo tiempo
yield* all(
  box1.x(200, 1),
  box2.x(-200, 1),
)

// Secuencial con delay — una tras otra con 0.1s entre ellas
yield* sequence(0.1,
  box1.opacity(1, 0.3),
  box2.opacity(1, 0.3),
  box3.opacity(1, 0.3),
)
```

---

## Registrar una nueva escena

Agrega tu escena en `packages/animations/src/project.ts`:

```typescript
import { makeProject } from '@motion-canvas/core'
import bubbleSort from './scenes/bubble-sort'
import miNuevaEscena from './scenes/mi-nueva-escena'  // ← agrega aquí

export default makeProject({
  scenes: [bubbleSort, miNuevaEscena],
})
```

---

## Ideas de animaciones para contribuir

| Concepto | Descripción |
|---|---|
| Binary Search | Visualizar la división del array |
| Linked List | Inserción y eliminación de nodos |
| Graph BFS/DFS | Recorrido de grafos con colores |
| TCP Handshake | Flujo de paquetes entre cliente y servidor |
| DNS Resolution | Pasos de resolución de un dominio |
| Hash Table | Inserción con colisiones |
| OSI Model | Capas del modelo OSI animadas |

---

## Exportar a video

En el editor (`localhost:9000`), usa el botón **Export** para generar un MP4. El archivo queda en `packages/animations/output/`.

---

## Recursos

- [Documentación oficial de Motion Canvas](https://motioncanvas.io/docs/)
- [Ejemplos de la comunidad](https://github.com/motion-canvas/examples)
