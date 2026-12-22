---
title: "Underwater drone simulation"
lead: "Synthetic camera data and sensor fusion work for Vortex NTNU, a student team in Trondheim that builds autonomous underwater vehicles."
role: "Simulator Engineer, Vortex NTNU"
period: "September 2025 – February 2026"
links:
  - label: "Vortex's simulator on GitHub"
    href: "https://github.com/vortexntnu/vortex-stonefish-sim"
  - label: "Stonefish paper (arXiv)"
    href: "https://arxiv.org/abs/2502.11887"
  - label: "My blog post on the lessons"
    href: "/blog/simulator-lessons"
---

Testing an underwater vehicle takes water, a working vehicle and people around it. A simulator lets a team try its software before any of those are available. During my Erasmus year I contributed to that side of Vortex NTNU, working with ROS2, C++ and Stonefish.

## The setup

[Stonefish](https://arxiv.org/abs/2502.11887) is an open-source simulator for marine robotics. It handles the physics and renders what the vehicle's cameras would see underwater. A ROS2 package connects it to the rest of the software.

Vortex keeps its vehicles and scenes in a [public repository](https://github.com/vortexntnu/vortex-stonefish-sim). Each vehicle is described in a file that lists its thrusters and sensors. For the team's vehicle Orca, that includes:

- a forward and a downward camera;
- an inertial measurement unit;
- a Doppler velocity log, which measures speed relative to the seabed;
- a pressure sensor, from which depth can be worked out.

The sensors publish ROS2 topics, so the software reading them can be developed without the real vehicle.

## What I worked on

### Synthetic images

I captured image data in the simulator to support the team's experiments and training. The appeal of simulated images is the labels. A simulator already knows which object each pixel belongs to, while real underwater footage has to be labelled by hand.

The risk is that simulated images are too clean. Real lenses get dirty and real light changes from one frame to the next, so a model that works in Stonefish still has to be checked on real footage.

### Stereo camera and sonar

I also investigated combining a stereo camera with sonar. The two complement each other:

| | Stereo camera | Sonar |
|---|---|---|
| Good at | Detail, colour, shape at close range | Measuring range, also in murky water |
| Struggles with | Murky water, surfaces without texture | Fine detail, noise and echoes |

Combining them only works if both describe the same moment from a known position. During integration the output was unstable, and one bug in a sonar driver cost me a week. What solved it was logging the frame number, the time between frames and the number of dropped frames. The log showed that frames were lost whenever a heavy topic republished, which I had not seen by reading the code.

## What I took from it

- **Measure timing first.** With several sensors, a timing fault can look like a fault in the algorithm.
- **Treat the simulator as an approximation.** It is a good place to find bugs, not proof that something works in the sea.
- **Announce interface changes.** Perception, control and mechanical people all depend on the simulator, so a renamed topic needs a short message saying what changed and why.

The simulator is a team effort, and the repository shows who built which parts.
