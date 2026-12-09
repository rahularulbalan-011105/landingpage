import { en } from "@/i18n/en";

/**
 * Every Constructa update, NEWEST FIRST. The first entry is what the announcement bar above the nav
 * shows; /updates lists them all.
 *
 * Updates are written in English only (the /updates page is English for every visitor), so shipping
 * one is a single edit: add an entry at the TOP of this list with a new `id`. A new `id` also brings
 * the bar back for visitors who dismissed the previous one.
 */

export type UpdateTag = "new" | "improved" | "fixed";

export const TAG_LABELS: Record<UpdateTag, string> = {
  new: "New",
  improved: "Improved",
  fixed: "Fixed",
};

export type Update = {
  id: string;
  /** Shown as a chip, e.g. "v2.0". Optional: small updates go by date. */
  version?: string;
  /** Release day, YYYY-MM-DD. Not shown while `upcoming` (the page shows `month` instead). */
  date: string;
  /**
   * Not shipped yet: shown as "Coming soon", with no exact date or day count. On launch day, remove
   * this flag and set `date` to the real release day; the bar and page switch to "New".
   */
  upcoming?: boolean;
  /** For an upcoming release: the rough timing shown instead of a date, e.g. "Dec 2026". */
  month?: string;
  tags: UpdateTag[];
  title: string;
  summary: string;
  /** Optional short bullet points shown under the summary on /updates. */
  highlights?: string[];
  /** The entry's call to action. */
  cta: {
    label: string;
    to: "/" | "/login" | "/community" | "/tutorials" | "/dashboard";
    hash?: string;
  };
};

export const UPDATES: Update[] = [
  {
    id: "easy-wiring-1",
    date: "2026-12-08",
    tags: ["new", "improved"],
    title: "Wiring made easy",
    summary:
      "Wiring now has a 3D bench of its own. Your parts are laid out on a table so none of them overlap, every pin shows as a coloured dot, and you drag a cable from pin to pin. Turn the bench to see every connection from any side.",
    highlights: [
      "A 3D wiring bench, separate from your design",
      "Parts spread out so nothing hides under anything else",
      "Pins coloured by power, ground and signal",
      "Drag a cable pin to pin, and bend it where you like",
      "Turn the view to check every connection",
    ],
    cta: { label: "Open my robots", to: "/dashboard" },
  },
  {
    id: "first-robot-lesson",
    date: "2026-12-08",
    tags: ["new"],
    title: "Build your first robot, step by step",
    summary:
      "A new lesson walks you through a line-following car: start from a 2-wheel car, add two IR eyes, wire them, add the program and watch it follow the line on the oval track.",
    cta: { label: "Open my robots", to: "/dashboard" },
  },
  {
    id: "robot-picker",
    date: "2026-12-08",
    tags: ["new"],
    title: "Pick a robot and start building",
    summary:
      "Try it free now asks which robot to start with: the robot dog, the Mars rover, the humanoid or the Solarvision rover. Your pick opens fully built, ready to drive and change.",
    cta: { label: "Pick a robot", to: "/", hash: "robots" },
  },
  {
    id: "building-tools-1",
    date: "2026-12-08",
    tags: ["improved"],
    title: "Parts that stay together",
    summary:
      "Attached parts now move, turn and resize as one piece, and you can mount several servos on a single part. Alignment guides, the resize handles and the CAD tools all got easier to use.",
    highlights: [
      "Attached parts stay together until you split them",
      "Mount several servos or motors on one part",
      "Dotted alignment guides, several at once",
      "Cut, slice, hole and attach work on every shape",
      "Double-click 3D text to edit it",
    ],
    cta: { label: "Open my robots", to: "/dashboard" },
  },
  {
    id: "new-look",
    date: "2026-12-06",
    tags: ["new", "improved"],
    title: "A fresh new look",
    summary:
      "Constructa has a new design, from the home page to the workshop. One bar at the top takes you to My robots, Community, Tutorials and What's new from anywhere.",
    cta: { label: "Open my robots", to: "/dashboard" },
  },
  {
    id: "test-fields-1",
    date: "2026-11-30",
    tags: ["new"],
    title: "Test fields for your sensor robots",
    summary:
      "Try your robot on a real course: line tracks with curves and sharp corners, an obstacle course, a maze, a sumo ring, colour patches   and light-and-dark mats. Its IR, ultrasonic, colour and light sensors read what's under and around it, and every field comes with a starter sketch.",
    highlights: [
      "Line tracks with curves and sharp corners",
      "Obstacle course, maze and sumo ring",
      "Colour patches and light-and-dark mats",
      "IR, ultrasonic, colour and light sensors read the field",
      "Every field comes with a starter sketch",
    ],
    cta: { label: "Open my robots", to: "/dashboard" },
  },
  {
    id: "new-components-1",
    date: "2026-11-25",
    tags: ["new"],
    title: "12 new robot parts",
    summary:
      "A gripper that picks things up, a 16-servo PCA9685 driver, stepper and encoder motors, continuous servos, the L298N motor driver, new wheels and more. Each one wires, codes and moves like the real part.",
    highlights: [
      "Gripper that picks things up",
      "16-servo PCA9685 driver",
      "Stepper and encoder motors, continuous servos",
      "L298N motor driver and new wheels",
    ],
    cta: { label: "Open my robots", to: "/dashboard" },
  },
  {
    id: "robot-battles",
    version: "v2.0",
    date: "2026-12-01",
    upcoming: true,
    // Same copy as the homepage teaser, so the two never drift apart.
    month: en.whatsNew.date,
    tags: ["new"],
    title: en.whatsNew.name,
    summary: `${en.whatsNew.desc} ${en.whatsNew.kicker}`,
    cta: { label: en.whatsNew.notify, to: "/", hash: "cta" },
  },
  {
    id: "google-sign-in",
    date: "2026-11-11",
    tags: ["new", "improved"],
    title: "Sign in with Google",
    summary:
      "Sign in with one click using Google. Forgot your password? Reset it with an email link or a one-time code.",
    cta: { label: "Log in", to: "/login" },
  },
  {
    id: "share-links",
    date: "2026-11-10",
    tags: ["improved"],
    title: "Share a robot with one link",
    summary:
      "Links to a Community build now open that robot directly, so your friends land right on what you made.",
    cta: { label: "Open Community", to: "/community" },
  },
  {
    id: "tutorials",
    date: "2026-11-06",
    tags: ["new"],
    title: "Tutorials, right in the page",
    summary: "Video tutorials have their own tab now and play without leaving Constructa.",
    cta: { label: "Watch tutorials", to: "/tutorials" },
  },
  {
    id: "open-community",
    date: "2026-10-31",
    tags: ["improved"],
    title: "Community, open to everyone",
    summary:
      "Browse every published robot without an account. You only need one to reuse a build in your own workshop.",
    cta: { label: "Explore Community", to: "/community" },
  },
  {
    id: "workshop-dashboard",
    date: "2026-10-22",
    tags: ["new"],
    title: "Your new workshop",
    summary: "A fresh dashboard for all your robots, and the whole site now speaks 11 languages.",
    cta: { label: "Open my robots", to: "/dashboard" },
  },
];

export const LATEST = UPDATES[0];

/** "Oct 22, 2026". UTC so server and client agree. */
export function formatUpdateDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
