---
title: "Simulación de dron submarino"
lead: "Datos de cámara sintéticos y fusión de sensores para Vortex NTNU, un equipo de estudiantes de Trondheim que construye vehículos submarinos autónomos."
role: "Ingeniero de simulación, Vortex NTNU"
period: "Septiembre de 2025 – febrero de 2026"
links:
  - label: "El simulador de Vortex en GitHub"
    href: "https://github.com/vortexntnu/vortex-stonefish-sim"
  - label: "Artículo sobre Stonefish (arXiv)"
    href: "https://arxiv.org/abs/2502.11887"
  - label: "Mi entrada del blog sobre lo aprendido"
    href: "/blog/simulator-lessons"
---

Probar un vehículo submarino exige agua, un vehículo que funcione y gente alrededor. Un simulador permite probar el software antes de tener nada de eso. Durante mi año de Erasmus colaboré en esa parte de Vortex NTNU, con ROS2, C++ y Stonefish.

## El entorno

[Stonefish](https://arxiv.org/abs/2502.11887) es un simulador de código abierto para robótica marina. Se encarga de la física y genera lo que verían las cámaras del vehículo bajo el agua. Un paquete de ROS2 lo conecta con el resto del software.

Vortex guarda sus vehículos y escenas en un [repositorio público](https://github.com/vortexntnu/vortex-stonefish-sim). Cada vehículo se describe en un archivo con sus propulsores y sensores. En el caso de Orca, uno de los vehículos del equipo, incluye:

- una cámara frontal y otra orientada hacia abajo;
- una unidad de medición inercial;
- un registrador Doppler de velocidad, que mide la velocidad respecto al fondo;
- un sensor de presión, a partir del cual se calcula la profundidad.

Los sensores publican topics de ROS2, así que el software que los lee se puede desarrollar sin el vehículo real.

## En qué trabajé

### Imágenes sintéticas

Capturé imágenes en el simulador para apoyar los experimentos y entrenamientos del equipo. Lo atractivo de las imágenes simuladas son las etiquetas. El simulador ya sabe a qué objeto pertenece cada píxel, mientras que las grabaciones submarinas reales hay que etiquetarlas a mano.

El riesgo es que las imágenes simuladas sean demasiado limpias. Las lentes reales se ensucian y la luz cambia de un fotograma a otro, así que un modelo que funciona en Stonefish hay que comprobarlo después con grabaciones reales.

### Cámara estéreo y sónar

También investigué cómo combinar una cámara estéreo con un sónar. Se complementan bien:

| | Cámara estéreo | Sónar |
|---|---|---|
| Punto fuerte | Detalle, color y forma a corta distancia | Medir distancias, también en agua turbia |
| Punto débil | Agua turbia, superficies sin textura | Detalle fino, ruido y ecos |

La combinación solo funciona si ambos describen el mismo instante desde una posición conocida. Durante la integración la salida era inestable, y un solo fallo en un driver de sónar me costó una semana. Lo resolvió registrar el número de fotograma, el tiempo entre fotogramas y los fotogramas perdidos. El registro mostró que se perdían cada vez que se republicaba un topic pesado, algo que no había visto leyendo el código.

## Qué me llevo

- **Medir los tiempos primero.** Con varios sensores, un fallo de sincronización puede parecer un fallo del algoritmo.
- **Tratar el simulador como una aproximación.** Es un buen sitio para encontrar errores, no una prueba de que algo funcione en el mar.
- **Avisar de los cambios de interfaz.** Percepción, control y mecánica dependen del simulador, así que renombrar un topic merece un mensaje breve que explique qué ha cambiado y por qué.

El simulador es un trabajo de equipo, y el repositorio muestra quién construyó cada parte.
