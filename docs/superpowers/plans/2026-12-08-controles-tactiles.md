# Controles táctiles Implementation Plan

**Goal:** Probar los controles del fantasma en una escena jugable en el navegador móvil.

**Architecture:** El controlador de entradas conserva las pulsaciones por dedo. La escena de Phaser consulta el estado de los controles y aplica las acciones con Arcade Physics.

**Tech Stack:** JavaScript, Phaser 3.90, CSS y Node para servir y verificar el prototipo.

**Spec:** `docs/superpowers/specs/2026-12-08-feria-nocturna-diseno.md`

## Alcance

Escenario de prueba en horizontal con suelo, escalón y diana alta. Joystick para correr, agacharse y apuntar. Botones para saltar y disparar estrellas a mano, de frente o diagonal ascendente.

## Tareas

- [x] Probar y construir `createControls`, en `prototype/controls.mjs`. Verificar pulsaciones simultáneas, diagonales, toque breve, cancelación y deslizamiento de salto a disparo.
- [x] Montar `prototype/index.html`, `prototype/style.css` y `prototype/game.mjs`. Verificar movimiento, salto, disparo, colisión con la diana y orientación con emulación táctil en Chrome.
- [x] Servir la carpeta `prototype` en la red local y comprobar que el navegador carga la escena desde esa dirección.
