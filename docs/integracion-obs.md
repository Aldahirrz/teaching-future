# Integración con OBS Studio

Cómo usar las presentaciones de teaching-future directamente en tu stream.

---

## Método principal: Browser Source

OBS puede renderizar cualquier página web como fuente de video. Esto significa que Slidev, corriendo en `localhost:3030`, se integra perfectamente como una fuente más en tu escena.

### Pasos

1. Asegúrate de que Slidev esté corriendo:
   ```bash
   npm run slides
   ```

2. En OBS, en tu escena, haz clic en **"+"** en la sección **Fuentes**.

3. Selecciona **"Navegador"** (Browser Source).

4. Configura así:

   | Campo | Valor |
   |---|---|
   | URL | `http://localhost:3030` |
   | Ancho | `1920` |
   | Alto | `1080` |
   | FPS | `60` |
   | Actualizar al activarse | ✅ |

5. Haz clic en **Aceptar**.

---

## Control del stream desde teclado

Slidev responde a atajos de teclado incluso dentro del browser source de OBS. Para activarlos, haz clic en la fuente en OBS y luego usa:

| Atajo | Acción |
|---|---|
| `→` / `Space` | Siguiente slide |
| `←` | Slide anterior |
| `f` | Pantalla completa |
| `o` | Vista general de slides |
| `d` | Modo oscuro/claro |

> **Tip:** Activa "Interact" en el browser source de OBS para poder hacer clic e interactuar con los componentes 3D directamente desde el stream.

---

## Escenas recomendadas en OBS

### Escena: Presentación completa

```
[Browser Source — localhost:3030]   1920×1080, capa fondo
[Cámara]                            pequeña, esquina inferior derecha
[Overlay de stream]                 logo, chat, alertas
```

### Escena: Código + cara

```
[Browser Source — localhost:3030]   izquierda, 1280×1080
[Cámara]                            derecha, 640×1080
```

### Escena: Animación Motion Canvas

```
[Media Source — archivo .mp4]       fullscreen
[Cámara]                            esquina
```

---

## Usar animaciones de Motion Canvas en OBS

Motion Canvas exporta video MP4. Para usarlo en OBS:

1. En el editor de Motion Canvas (`localhost:9000`), haz clic en **Export**.
2. El archivo se guarda en `packages/animations/output/`.
3. En OBS agrega una **"Fuente multimedia"** apuntando al archivo.

---

## Transiciones entre escenas

Recomendamos usar la transición **"Fundido"** (Fade) de 300ms entre la escena de presentación y la escena de cámara. Se ve profesional y no distrae.

---

## Resolución y rendimiento

| Configuración | Valor recomendado |
|---|---|
| Resolución base | 1920×1080 |
| FPS del browser source | 60 |
| Bitrate de stream | 6000 kbps (calidad, YouTube/Twitch) |
| Encoder | NVENC / AV1 (si tu GPU lo soporta) |

> Three.js y las animaciones 3D pueden ser intensivas en GPU. Si ves drops de FPS, reduce la resolución del browser source a 1280×720.
