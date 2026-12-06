import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  WorkshopDashboard,
  type CommunityAction,
  type CommunityRobot,
  type FloorRobot,
  type RobotAction,
} from "@/components/dashboard2/WorkshopDashboard";

// Design preview of the new dashboard with sample data. Not linked from anywhere.
export const Route = createFileRoute("/dashboard-preview")({
  head: () => ({ meta: [{ title: "Dashboard preview | Constructa" }, { name: "robots", content: "noindex" }] }),
  component: Preview,
});

// Mirrors the real list: titles, status and dates only (projects have no pictures).
const SAMPLE: FloorRobot[] = [
  { id: "1", title: "Untitled robot", status: "draft", editedAgo: "22 hours ago", created: "Oct 14, 2026" },
  { id: "2", title: "Untitled robot (copy)", status: "draft", editedAgo: "4 days ago", created: "Oct 17, 2026" },
  { id: "3", title: "Spider walker", status: "completed", editedAgo: "5 days ago", created: "Sep 21, 2026", isPublic: true },
  { id: "4", title: "Untitled robot (remix)", status: "draft", editedAgo: "8 days ago", created: "Sep 12, 2026" },
  { id: "5", title: "Line follower", status: "draft", editedAgo: "8 days ago", created: "Oct 14, 2026" },
  { id: "6", title: "Untitled robot", status: "draft", editedAgo: "14 days ago", created: "Oct 8, 2026" },
  { id: "7", title: "Claw test", status: "draft", editedAgo: "19 days ago", created: "Oct 2, 2026" },
  { id: "8", title: "Untitled robot", status: "completed", editedAgo: "23 days ago", created: "Sep 9, 2026" },
  { id: "9", title: "Untitled robot", status: "draft", editedAgo: "26 days ago", created: "Sep 25, 2026" },
];

// Names and likes mirror the live Community page.
const COMMUNITY: CommunityRobot[] = [
  ["Athira K Muraleedharan", 201, "Untitled robot"],
  ["Ansh Gujar", 163, "Hexapod walker"],
  ["Himanshu", 114, "Untitled robot"],
  ["Sampritha B.A", 87, "Line follower"],
  ["Mohammed Ajmal I", 51, "Untitled robot"],
  ["Jayasuriya R S", 28, "Claw grabber"],
  ["Shubham Pramanik", 25, "Untitled robot"],
  ["Roshan Kumaar GP", 24, "Battle bot"],
  ["Naveen Bharathi V", 16, "Untitled robot"],
  ["Kush Yadav", 15, "Duck walker"],
  ["Ayurda Parab", 15, "Untitled robot"],
  ["Dinesh", 14, "Spider walker"],
].map(([author, likes, title], i) => ({
  id: `c${i}`,
  author: author as string,
  likes: likes as number,
  title: title as string,
  liked: i === 1,
  publishedAgo: "1 month ago",
  age: (i * 37) % 11,
  own: author === "Dinesh",
}));

function Preview() {
  const [state, setState] = useState<"empty" | "robots">("robots");
  const [tab, setTab] = useState<"mine" | "community">("mine");
  const [robots, setRobots] = useState(SAMPLE);
  const noop = () => {};
  // the preview fakes the real actions on local sample data
  const onAction = (id: string, a: RobotAction) =>
    setRobots((list) =>
      a === "delete"
        ? list.filter((r) => r.id !== id)
        : list.map((r) =>
            r.id !== id
              ? r
              : a === "toggle-complete"
                ? { ...r, status: r.status === "completed" ? "draft" : "completed" }
                : a === "publish"
                  ? { ...r, isPublic: !r.isPublic }
                  : r,
          ),
    );
  const onRename = (id: string, title: string) => setRobots((list) => list.map((r) => (r.id === id ? { ...r, title } : r)));
  const [community, setCommunity] = useState(COMMUNITY);
  const onCommunity = (id: string, a: CommunityAction) => {
    if (a !== "like") return;
    setCommunity((list) => list.map((r) => (r.id === id ? { ...r, liked: !r.liked, likes: r.likes + (r.liked ? -1 : 1) } : r)));
  };

  return (
    <>
      <WorkshopDashboard name="Dinesh" robots={state === "empty" ? [] : robots} tab={tab} onTab={setTab} onNew={noop} onOpen={noop} onAction={onAction} onRename={onRename} community={community} onCommunity={onCommunity} />

      {/* preview switch (not part of the design) */}
      <div className="fixed bottom-14 right-4 z-50 flex items-center gap-1 rounded-full border border-wb-line bg-white p-1 font-ui shadow-lg">
        <span className="px-2 font-key text-[10.5px] text-wb-ink-3">Preview</span>
        {(
          [
            ["empty", "First visit"],
            ["robots", "With robots"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setState(k)}
            className={`rounded-full px-3 py-1 text-[12.5px] font-semibold ${state === k ? "bg-wb-ink text-white" : "text-wb-ink-2"}`}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
