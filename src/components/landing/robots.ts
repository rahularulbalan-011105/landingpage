// The four robots a new visitor can try: in the "Try it free" pop-up and in the
// Robots section. Pictures come from the editor's own renderer (tools/robot-renders).
// `preset` is the robot's starter-project file in the editor (public/presets/<preset>.json,
// listed in the editor's src/utils/presets.js): clicking a robot opens it, fully built.
export const ROBOTS = [
  {
    preset: "robot-dog",
    name: "Robot dog",
    about: "Twelve servos. It walks and wags its tail.",
    image: "/robots/render/robot-dog.webp",
  },
  {
    preset: "mars-rover",
    name: "Mars rover",
    about: "Four mecanum wheels, a robot arm and a camera mast.",
    image: "/robots/render/mars-rover.webp",
  },
  {
    preset: "humanoid",
    name: "Humanoid robot",
    about: "18 servos and an IMU. It walks and waves.",
    image: "/robots/render/humanoid.webp",
  },
  {
    preset: "solarvision-rover",
    name: "Solarvision rover",
    about: "A screen face and two arms that carry a ball.",
    image: "/robots/render/solarvision-rover.webp",
  },
];
