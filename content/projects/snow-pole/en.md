---
title: "Snow pole detection"
lead: "Finding the thin roadside poles that mark a Norwegian road in winter, first with YOLOv8 and then with RF-DETR. The best model reached 72.64% mAP@50:95 on a hidden test set."
role: "Two-person computer vision project with Fei Hu, TDT4265 at NTNU"
period: "April 2026"
links:
  - label: "Code and full results"
    href: "https://github.com/liangjizhu/TDT4265_SnowPoleDetection"
---

When snow covers the road, the poles on either side of it are one of the few ways left to tell where the road goes. This project trains detectors to find them in camera images, fast enough to be useful in a car.

I did it together with [Fei Hu](https://www.ntnu.edu/employees/fei.hu) as a mini-project for TDT4265, NTNU's computer vision and deep learning course. The test labels were hidden, and every submission was scored on a course leaderboard.

## The data

The Poles2025 dataset was recorded in the Trøndelag region. We worked with two labelled subsets that look quite different from each other.

| Subset | Train / val / test images | Format | Average pole, width × height |
|---|---|---|---|
| iPhone | 942 / 261 / 138 | 1080×1920, portrait | 1.8% × 5.7% of the image |
| Road camera (v1) | 322 / 92 / 46 | 1920×1208, landscape | 0.9% × 12% of the image |

The road camera set is the hard one. It has few images, and its poles are less than 1% of the image wide. The main metric, mAP@50:95, rewards tight boxes, so an error of a few pixels in width costs a lot.

## What happened

**A bigger model helped only where there was enough data.** Moving from YOLOv8n at 640 pixels to YOLOv8s at 1280 raised the iPhone score from 68.79% to 77.70%. The same change lowered the road camera score from 57.99% to 51.85%, even though validation had improved. With 322 training images, the larger setup overfitted.

**Test-time augmentation made the boxes worse.** Averaging predictions over flipped and scaled copies found more poles on the iPhone set but placed them less precisely. Simply lowering the confidence threshold to 0.10 worked better and brought the iPhone score to 79.17%.

**Most of the remaining error was box width.** On the road camera set, the detectors already found nearly every pole, but their boxes were slightly too wide. Three steps after training dealt with that: fusing three YOLOv8 models, narrowing each box by about 10%, and running every model at three image sizes.

**A different architecture beat all of that tuning.** RF-DETR-B, a detection transformer with a pretrained DINOv2 backbone, scored 72.64%, more than five points above the best YOLO ensemble.

| Road camera set, hidden test | mAP@50:95 | mAP@50 |
|---|---|---|
| YOLOv8s, 1280 px | 51.85% | 80.67% |
| YOLOv8n, 640 px | 57.99% | 94.94% |
| YOLOv8n, lower confidence threshold | 59.23% | 98.78% |
| Three YOLOv8 models fused | 60.96% | not recorded |
| Fused, narrowed boxes, three image sizes | 67.44% | 99.16% |
| **RF-DETR-B** | **72.64%** | **99.28%** |

## How far to trust the numbers

- The fusion settings were chosen by comparing leaderboard submissions. The 67.44% is therefore tuned to that test set and probably flatters the ensemble.
- The road camera test set has only 46 images, so small differences between rows mean little.
- YOLOv8n took 1.7 ms per iPhone image on an RTX 3070 Ti laptop GPU. The speed of RF-DETR and of the nine-pass ensemble was not recorded, so the most accurate options are not yet shown to be real-time.

## What it cost to train

The course asked for an energy estimate. The five main YOLO training runs took about 201 minutes and 0.39 kWh, enough to drive a Tesla Model Y roughly 2.3 km. RF-DETR training is not included.

## What I took from it

Looking at the shape of the boxes was worth more than another long training run. It explained why augmentation hurt, why narrowing the boxes helped, and why a high mAP@50 could hide a weak detector.

The dataset may not be redistributed, so there are no sample images here.
