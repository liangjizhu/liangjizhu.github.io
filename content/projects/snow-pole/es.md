---
title: "Detección de balizas de nieve"
lead: "Localizar las finas balizas que marcan las carreteras noruegas en invierno, primero con YOLOv8 y después con RF-DETR. El mejor modelo alcanzó un 72,64 % de mAP@50:95 en un conjunto de test oculto."
role: "Proyecto de visión por computador en pareja con Fei Hu, TDT4265 en la NTNU"
period: "Abril de 2026"
links:
  - label: "Código y resultados completos"
    href: "https://github.com/liangjizhu/TDT4265_SnowPoleDetection"
---

Cuando la nieve cubre la carretera, las balizas de los lados son de las pocas pistas que quedan para saber por dónde va. Este proyecto entrena detectores que las localizan en imágenes de cámara, con la rapidez necesaria para ser útiles en un coche.

Lo hice junto con [Fei Hu](https://www.ntnu.edu/employees/fei.hu) como miniproyecto de TDT4265, la asignatura de visión por computador y aprendizaje profundo de la NTNU. Las etiquetas de test estaban ocultas y cada entrega se puntuaba en una clasificación del curso.

## Los datos

El conjunto Poles2025 se grabó en la región de Trøndelag. Trabajamos con dos subconjuntos etiquetados que se parecen poco entre sí.

| Subconjunto | Imágenes train / val / test | Formato | Baliza media, ancho × alto |
|---|---|---|---|
| iPhone | 942 / 261 / 138 | 1080×1920, vertical | 1,8 % × 5,7 % de la imagen |
| Cámara de carretera (v1) | 322 / 92 / 46 | 1920×1208, horizontal | 0,9 % × 12 % de la imagen |

El difícil es el de la cámara de carretera. Tiene pocas imágenes y sus balizas ocupan menos del 1 % del ancho. La métrica principal, mAP@50:95, premia las cajas ajustadas, así que un error de unos pocos píxeles de ancho sale caro.

## Qué ocurrió

**Un modelo mayor solo ayudó donde había datos suficientes.** Pasar de YOLOv8n a 640 píxeles a YOLOv8s a 1280 subió el resultado en iPhone del 68,79 % al 77,70 %. El mismo cambio bajó el de la cámara de carretera del 57,99 % al 51,85 %, aunque la validación había mejorado. Con 322 imágenes de entrenamiento, la configuración grande sobreajustó.

**El aumento de datos en inferencia empeoró las cajas.** Combinar predicciones sobre copias volteadas y escaladas encontraba más balizas en el conjunto de iPhone, pero las situaba con menos precisión. Funcionó mejor bajar el umbral de confianza a 0,10, que llevó el resultado de iPhone al 79,17 %.

**Casi todo el error restante era el ancho de la caja.** En la cámara de carretera, los detectores ya encontraban casi todas las balizas, pero con cajas algo más anchas de la cuenta. Lo corrigieron tres pasos posteriores al entrenamiento: fusionar tres modelos YOLOv8, estrechar cada caja cerca de un 10 % y ejecutar cada modelo a tres tamaños de imagen.

**Otra arquitectura superó todos esos ajustes.** RF-DETR-B, un transformer de detección con un backbone DINOv2 preentrenado, obtuvo un 72,64 %, más de cinco puntos por encima del mejor conjunto de modelos YOLO.

| Cámara de carretera, test oculto | mAP@50:95 | mAP@50 |
|---|---|---|
| YOLOv8s, 1280 px | 51,85 % | 80,67 % |
| YOLOv8n, 640 px | 57,99 % | 94,94 % |
| YOLOv8n, umbral de confianza menor | 59,23 % | 98,78 % |
| Tres modelos YOLOv8 fusionados | 60,96 % | sin registrar |
| Fusión, cajas estrechadas, tres tamaños | 67,44 % | 99,16 % |
| **RF-DETR-B** | **72,64 %** | **99,28 %** |

## Hasta dónde fiarse de las cifras

- Los parámetros de la fusión se eligieron comparando entregas en la clasificación. El 67,44 % está, por tanto, ajustado a ese test y probablemente favorece al conjunto de modelos.
- El test de la cámara de carretera tiene solo 46 imágenes, así que las diferencias pequeñas entre filas dicen poco.
- YOLOv8n tardó 1,7 ms por imagen de iPhone en una GPU RTX 3070 Ti de portátil. No se registró la velocidad de RF-DETR ni la del conjunto de nueve pasadas, así que falta demostrar que las opciones más precisas funcionan en tiempo real.

## Cuánto costó entrenar

El curso pedía una estimación de energía. Los cinco entrenamientos principales de YOLO sumaron unos 201 minutos y 0,39 kWh, lo que gasta un Tesla Model Y en unos 2,3 km. No incluye el entrenamiento de RF-DETR.

## Qué me llevo

Mirar la forma de las cajas valió más que otro entrenamiento largo. Explicó por qué el aumento de datos perjudicaba, por qué ayudaba estrechar las cajas y cómo un mAP@50 alto podía esconder un detector flojo.

El conjunto de datos no se puede redistribuir, por eso no hay imágenes de ejemplo.
