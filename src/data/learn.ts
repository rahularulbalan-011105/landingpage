/**
 * Every article on /learn, NEWEST FIRST.
 *
 * To add an article, copy one below, put it at the TOP and change its fields. Its page
 * (/learn/<slug>), its card and its sitemap entry are made automatically. Don't change
 * the `slug` of an article that is already live: links and Google results would break.
 */

/** One piece of an article. A plain string is a paragraph. */
export type Block =
  | string
  | { list: string[] }
  | { steps: string[] }
  | { code: string }
  | { image: string; alt: string }
  /** The id from the YouTube address: youtube.com/watch?v=<id> */
  | { youtube: string; title: string };

export type Article = {
  /** The web address: /learn/<slug>. Small letters and dashes only. */
  slug: string;
  title: string;
  /** One or two sentences: shown on the card, under the title and in Google. */
  description: string;
  category: string;
  /** YYYY-MM-DD. Set `updated` when an article changes in a way readers would notice. */
  date: string;
  updated?: string;
  /** A picture from public/, e.g. "/parts/ir.webp". */
  cover: string;
  coverAlt: string;
  intro: Block[];
  sections: { heading: string; body: Block[] }[];
};

export const ARTICLES: Article[] = [
  {
    slug: "simulate-a-robot-in-your-browser",
    title: "How to simulate a robot in your browser",
    description:
      "Design a robot, wire it, code it and watch it drive before you buy a single part. Here is how it works in Constructa, step by step.",
    category: "Getting started",
    date: "2026-12-14",
    cover: "/robots/render/solarvision-rover.webp",
    coverAlt: "Solarvision rover, a robot with a screen face and two arms, built in Constructa",
    intro: [
      "Building a first robot usually starts with a shopping list. If a wire goes in the wrong place or the code has a mistake, it is hard to tell which part is the problem.",
      "A simulator lets you try the whole robot on screen first. In Constructa you design the body, wire the electronics, write the code and run it, all in a browser tab. You need a laptop or desktop computer, and there is nothing to install.",
    ],
    sections: [
      {
        heading: "What you can test in a simulator",
        body: [
          "A useful robot simulator covers more than the 3D shape. These are the things worth checking before you build the real one:",
          {
            list: [
              "Design: do the wheels, motors and sensors fit on the body?",
              "Wiring: does every part have power, ground and a signal wire?",
              "Code: does the program do what you expect?",
              "Movement: does the robot drive straight, turn and react to its sensors?",
            ],
          },
        ],
      },
      {
        heading: "Simulate your first robot",
        body: [
          "The quickest way in is to start from a finished robot and change it.",
          {
            steps: [
              "Click Try it free and pick a robot. It opens fully built, with its wiring and code.",
              "Run it and watch how it moves.",
              "Open the wiring bench. Pins are coloured by power, ground and signal, so you can follow each wire.",
              "Open the code and change one number, such as a motor speed. Run it again and see what is different.",
              "Once that makes sense, start a new project and add your own parts.",
            ],
          },
          {
            youtube: "cxg7tS3il8M",
            title: "How to Use Constructa | Complete Tutorial for Beginners",
          },
        ],
      },
      {
        heading: "Blocks or Arduino C++?",
        body: [
          "You can use either. Blocks snap together, which makes them a good start if you have never coded. They produce Arduino C++, so you can look at the code behind your blocks and move to typing it when you are ready.",
        ],
      },
      {
        heading: "From the screen to a real robot",
        body: [
          "A simulation is a plan, not a guarantee. Real motors are never perfectly matched, batteries run down and floors are uneven. Expect to adjust speeds and sensor positions when you build the real thing. The wiring and the logic of your program are what carry over.",
        ],
      },
    ],
  },
  {
    slug: "how-a-line-follower-robot-works",
    title: "How a line follower robot works, with Arduino code",
    description:
      "Two IR sensors, two motors and one simple rule. Learn how a line follower stays on its track, how to wire it and what the Arduino code does.",
    category: "Projects",
    date: "2026-12-14",
    cover: "/parts/ir.webp",
    coverAlt: "IR sensor module used as the eye of a line follower robot",
    intro: [
      "A line follower is a small car that drives along a dark line on a light floor. It is a popular first robot because it uses sensors, motors and code together, and the idea behind it fits in one sentence: if you see the line on one side, turn toward that side.",
    ],
    sections: [
      {
        heading: "How the robot sees the line",
        body: [
          "Two IR sensors sit at the front of the car, looking down. Each one shines infrared light at the floor and checks how much comes back. A white floor reflects a lot of light. A black line reflects very little.",
          "In this project a sensor reads 1 over the black line and 0 over the white floor. The line runs between the two sensors, so when the robot is centred, neither one sees it. Some real sensor modules give the opposite values, so test yours first.",
        ],
      },
      {
        heading: "Parts you need",
        body: [
          {
            list: [
              "Arduino Uno",
              "L298N motor driver",
              "Two motors with wheels, and a caster for balance",
              "Two IR sensors",
            ],
          },
        ],
      },
      {
        heading: "Wiring",
        body: [
          "Each IR sensor has three wires: VCC goes to 5V, GND goes to GND, and OUT goes to a digital pin. The left sensor uses pin 2 and the right sensor uses pin 4.",
          "The motor driver takes its signals from pins 5 and 6 for the left motor, and pins 10 and 11 for the right motor.",
        ],
      },
      {
        heading: "The Arduino code",
        body: [
          "The program reads both sensors again and again, and picks one of three moves.",
          {
            code: `const int LEFT_EYE  = 2;
const int RIGHT_EYE = 4;

// Left motor on pins 5 and 6, right motor on 10 and 11
const int IN1 = 5;
const int IN2 = 6;
const int IN3 = 10;
const int IN4 = 11;

void drive(int left, int right) {
  analogWrite(IN1, left);
  analogWrite(IN2, 0);
  analogWrite(IN3, right);
  analogWrite(IN4, 0);
}

void setup() {
  pinMode(LEFT_EYE, INPUT);
  pinMode(RIGHT_EYE, INPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
}

void loop() {
  int left  = digitalRead(LEFT_EYE);
  int right = digitalRead(RIGHT_EYE);

  if (left == 1) {
    drive(0, 120);      // line under the left eye: turn left
  } else if (right == 1) {
    drive(120, 0);      // line under the right eye: turn right
  } else {
    drive(90, 90);      // line in the middle: straight on
  }
}`,
          },
        ],
      },
      {
        heading: "If it loses the line",
        body: [
          {
            list: [
              "It drives off on corners: lower the speeds, so it has time to react.",
              "It wobbles from side to side: make the turning speed smaller.",
              "It turns the wrong way: the two sensors, or the two motors, are swapped.",
              "It ignores the line: check the sensor's power and ground wires.",
            ],
          },
          "Constructa has a step-by-step lesson for this exact robot. You add the two sensors, wire them, add the program and watch the car follow an oval track.",
        ],
      },
    ],
  },
  {
    slug: "ultrasonic-sensor-arduino-distance",
    title: "Measure distance with an ultrasonic sensor and Arduino",
    description:
      "How the HC-SR04 ultrasonic sensor measures distance with sound, how to wire it to an Arduino Uno, and the code to read it in centimetres.",
    category: "Electronics",
    date: "2026-12-14",
    cover: "/parts/ultrasonic.webp",
    coverAlt: "HC-SR04 ultrasonic distance sensor",
    intro: [
      "The two round 'eyes' on many small robots are an ultrasonic sensor. It tells the robot how far away the nearest object is, which is what it needs to stop before a wall or find a way around it.",
    ],
    sections: [
      {
        heading: "How it works",
        body: [
          "The sensor works like a bat. One side sends out a short burst of sound, too high for people to hear. The sound bounces off an object and the other side hears it come back. The longer that takes, the further away the object is.",
        ],
      },
      {
        heading: "Wiring the HC-SR04",
        body: [
          {
            list: [
              "VCC goes to 5V",
              "GND goes to GND",
              "TRIG goes to digital pin 9",
              "ECHO goes to digital pin 10",
            ],
          },
        ],
      },
      {
        heading: "The code",
        body: [
          "The program sends a short pulse on TRIG, then times how long ECHO stays on, in microseconds. Sound takes about 58 microseconds to travel one centimetre there and back, so dividing by 58 gives the distance in centimetres.",
          {
            code: `const int TRIG = 9;
const int ECHO = 10;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  long time = pulseIn(ECHO, HIGH);
  long distance = time / 58;

  Serial.println(distance);
  delay(100);
}`,
          },
        ],
      },
      {
        heading: "Use it on a robot",
        body: [
          "Put the sensor at the front, facing forward. Then add one rule to your program: if the distance is less than 20, stop and turn. That is a simple obstacle-avoiding robot.",
          "In Constructa you can try it on the obstacle course or in the maze. The sensor measures the objects around your robot, so you can change the distance and see what happens.",
        ],
      },
    ],
  },
];

/** When an article last changed. */
export const articleDate = (a: Article) => a.updated ?? a.date;

/** Rough reading time, at 200 words a minute. Code is not counted. */
export function readingMinutes(a: Article): number {
  const text = [a.intro, ...a.sections.map((s) => s.body)].flat().map((b) => {
    if (typeof b === "string") return b;
    if ("list" in b) return b.list.join(" ");
    if ("steps" in b) return b.steps.join(" ");
    return "";
  });
  return Math.max(1, Math.round(text.join(" ").split(/\s+/).length / 200));
}
