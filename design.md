---
date: 2026-12-10
tags: [project, ticketing, design-system, brand-guidelines, krowd]
status: active-v3
source: KROWD Brand Guidelines.html (v3.0)
---

# KROWD: Sistema de diseño oficial (v3.0)

Sincronizado 100 % con `KROWD Brand Guidelines - v3 · KROWD two-color`.

## 1. Logo

- **Wordmark:** `KROWD.` en `Bricolage Grotesque` ExtraBold 800. Letras en Ink (`#17151F`) / Chalk (`#F3F1F8`) y punto final en Lilac Deep (`#5A3FC0`) en modo claro o Lilac 300 (`#CBB8FF`) en modo oscuro. Sin icono adicional: el punto es la firma.
- **Monograma:** `K.` para espacios reducidos (mínimo 24 px).

## 2. Paleta de color (70 % Lilac / 30 % Sky)

| Token | Modo claro (`Cloud`) | Modo oscuro (`Night`) | Uso |
|---|---|---|---|
| `--bg-page` | `#F7F6FB` | `#15131C` | Fondo principal |
| `--bg-surface` | `#FFFFFF` | `#221F2D` | Tarjetas y paneles |
| `--bg-subtle` | `#F3F1F8` | `#2E2A3A` | Superficies secundarias |
| `--border` | `#E6E3EF` | `#34303F` | Líneas y divisores de 1 px |
| `--ink-primary` | `#17151F` | `#F3F1F8` | Títulos y texto principal |
| `--ink-secondary` | `#5C5869` | `#B3AEC2` | Texto secundario |
| `--lilac-100` | `#EEE8FF` | `#EEE8FF` | Rellenos suaves (texto Ink) |
| `--lilac-300` | `#CBB8FF` | `#CBB8FF` | Fills primarios / acento oscuro (texto Ink) |
| `--lilac-deep` | `#5A3FC0` | `#5A3FC0` | Acento y botones modo claro (texto White) |
| `--sky-100` | `#E6F0FF` | `#E6F0FF` | Superficie secundaria (texto Ink) |
| `--sky-300` | `#B8D4FF` | `#B8D4FF` | Fills secundarios (texto Ink) |
| `--sky-deep` | `#2F5FB3` | `#2F5FB3` | Enlaces y badges secundarios (texto White) |

## 3. Tipografía

- **Display y titulares:** `Bricolage Grotesque` (600, 800)
- **Cuerpo, UI y botones:** `Inter` (400, 500, 600)
- **Entradas, códigos, fechas y precios:** `JetBrains Mono` (500)

## 4. Movimiento e interactividad

- Carrusel horizontal con `scroll-snap`, botones de avance/retroceso y arrastre con ratón.
- Entrada suave de vistas (`viewEnter`, 220 ms `ease-out`) y aparición progresiva al scroll (`IntersectionObserver`).
- Micro-interacciones físicas en hover/click de tarjetas, botones y entrada interactiva 3D en el Hero.
- Respeta `prefers-reduced-motion: reduce`.
