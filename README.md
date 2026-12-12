# Feria nocturna

Un juego de acción en pixel art para móvil y ordenador. Recorre diez atracciones de una feria encantada y aprende a desvanecerte y a usar Dash con un fantasma de sombrero de copa.

[Jugar a Feria nocturna](https://gootyfer.github.io/feria-nocturna/)

## Controles

En móvil, gira la pantalla y usa el joystick y los botones táctiles. Mueve el joystick hacia abajo para agacharte y hacia arriba para apuntar en diagonal. Desvanecerse aparece en la fase 5 y Dash en la fase 9.

En ordenador, usa las flechas, **Z** para saltar, **X** para disparar, **C** para desvanecerte y **V** para usar Dash.

## Desarrollo local

```sh
npm ci --prefix prototype
npm test --prefix prototype
python3 -m http.server 8765 --directory prototype
```

Abre [el servidor local](http://localhost:8765/). El juego incluye los recursos gráficos y sonoros y se ejecuta en el navegador.

GitHub Actions ejecuta las pruebas y publica el juego en GitHub Pages al actualizar `main`. El flujo también se puede lanzar desde la pestaña **Actions**.
