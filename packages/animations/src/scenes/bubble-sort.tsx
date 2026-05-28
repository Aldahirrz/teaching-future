import { makeScene2D, Rect, Txt, waitFor, all, sequence } from '@motion-canvas/2d'
import { createSignal, Vector2, Color } from '@motion-canvas/core'

export default makeScene2D(function* (view) {
  view.fill('#0f0f1a')

  const values = [64, 34, 25, 12, 22, 11, 90]
  const BAR_W = 60
  const GAP = 10
  const MAX_H = 300
  const maxVal = Math.max(...values)

  const heights = values.map(v => (v / maxVal) * MAX_H)
  const colors = values.map(() => new Color('#6366f1'))

  const bars = values.map((v, i) => {
    const h = heights[i]
    const x = (i - values.length / 2 + 0.5) * (BAR_W + GAP)
    return (
      <Rect
        key={i}
        width={BAR_W}
        height={h}
        fill={colors[i]}
        radius={6}
        x={x}
        y={(MAX_H - h) / 2}
      />
    )
  })

  view.add(
    <>
      <Txt
        text="Bubble Sort"
        fill="#ffffff"
        fontSize={32}
        fontFamily="monospace"
        y={-220}
      />
      {...bars}
    </>
  )

  // Simulación de bubble sort con animación
  const arr = [...values]
  for (let i = 0; i < arr.length - 1; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      // Resalta los dos elementos que se comparan
      yield* all(
        bars[j].fill('#f59e0b', 0.2),
        bars[j + 1].fill('#f59e0b', 0.2),
      )

      if (arr[j] > arr[j + 1]) {
        // Intercambio visual
        const x1 = bars[j].x()
        const x2 = bars[j + 1].x()
        yield* all(
          bars[j].x(x2, 0.4),
          bars[j + 1].x(x1, 0.4),
        )
        ;[bars[j], bars[j + 1]] = [bars[j + 1], bars[j]]
        ;[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]
      }

      // Restaura color
      yield* all(
        bars[j].fill('#6366f1', 0.2),
        bars[j + 1].fill('#6366f1', 0.2),
      )
    }
    // Marca el elemento ordenado
    yield* bars[arr.length - 1 - i].fill('#22d3ee', 0.3)
  }
  yield* bars[0].fill('#22d3ee', 0.3)

  yield* waitFor(2)
})
