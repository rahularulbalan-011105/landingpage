# Constructa landing page

Code as of 5 December 2026. Part 1 is what is in this code today. Part 2 is the workflow to connect next: **none of Part 2 is built yet.**

This is the source of the landing page, not a deployment folder. Merge it into the deployment code yourself.

---

## Part 1. What is in the code

### Run it

```
npm install
npm run dev      # local development
npm run build    # production build
```

Create a `.env` from `.env.example` with your Supabase values. The real `.env` is not in this package.

`npm run build` succeeds. A TypeScript check (`npx tsc --noEmit`) reports one error in `src/routes/__root.tsx`.

### Before you merge

- The project is connected to Lovable (see `AGENTS.md`). Commits on the connected branch sync to Lovable, and published history must not be rewritten.
- Compare with the live code before overwriting anything. This package was edited outside git.

### The page, top to bottom (`src/routes/index.tsx`)

| Section | File in `src/components/landing/` | What it does |
|---|---|---|
| Header | `Nav.tsx`, `UpdateBar.tsx` | Update strip, links to Parts, Robots and FAQ, "Try it free", "Log in" for repeat visitors, "My robots" when signed in |
| Hero | `HeroVideo.tsx` | Headline, "Try it free", list of four robots, 6-second looping video |
| Parts | `Parts.tsx` | Eight real parts |
| Robots (`#robots`) | `RobotGallery.tsx` | Five robot cards |
| FAQ | `Faq.tsx` | Three questions |
| Footer | `Footer.tsx` | "Try it free", Discord and social links, blog links |

The update strip text and link are set at the top of `UpdateBar.tsx`.

### Hero video

Robot dog, Mars rover, Solarvision rover and humanoid stand still side by side. Each opens up large in turn.

- Files: `public/hero/hero.mp4`, `hero-small.mp4` (screens up to 900 px), `hero-poster.jpg`
- Chapter times: `src/components/landing/heroChapters.ts` (written by the script below)
- Rebuild: `python tools/hero-video/compose.py`. It needs `dog-vd.mp4` and `solarvision-vd.mp4` (screen recordings, not in this package) in the project root, plus `opencv-python`, `numpy` and `imageio-ffmpeg`.

### How the buttons behave today

- Every "Try it free" button and every robot card opens `https://constructa.atumx.in/?app=1`, keeping UTM parameters (`TrialLink.tsx`). The footer "Try it free" text link uses the same address without UTM parameters.
- A robot card does **not** open that particular robot.
- "Log in" appears when the browser has visited before (`src/hooks/use-returning-visitor.ts`), whether or not the person signed up.

### Files not used by the live page

Older sections remain in `src/components/landing/` (for example `Hero.tsx`, `CarStoryStage.tsx`, `HeroStage.tsx`, `SignupForm.tsx`). The routes `/hero-render` and `/parts-render` work only in development. `tools/hero-video/render.py` and `take.py` made earlier videos. These can be deleted after a check.

---

## Part 2. Workflow to connect next (not built)

### The flow

1. **First visit.** The visitor sees only "Try it free". No "Log in".
2. **Click "Try it free".** The page scrolls down to the robots. It does not leave the landing page.
3. **Click a robot.** That robot opens in Constructa. No sign-up is asked.
4. **After 3 minutes of use** inside Constructa, the sign-up box appears.
5. **After sign-up.** On later visits the landing page shows "Log in" as well.

### Changes in the landing page (this code)

**1. "Try it free" scrolls to the robots.**
- Change the buttons in `Nav.tsx`, `HeroVideo.tsx` and `Footer.tsx` (button and text link) to point to `#robots`.
- All of them currently use `TrialLink` or `TRIAL_URL`.

**2. Show four robots.**
- The flow names four robots: Robot dog, Mars rover, Solarvision rover, Humanoid robot.
- `RobotGallery.tsx` has five. The extra one is "2-wheel robot car". Remove it (and change `lg:grid-cols-5` to `lg:grid-cols-4`), or decide to keep it.

**3. Each card opens its own robot.**
- Add a starter name to each card's link, keeping the UTM parameters. Suggested form (the parameter name `starter` is a proposal):

| Card | Link |
|---|---|
| Robot dog | `https://constructa.atumx.in/?app=1&starter=robot-dog` |
| Mars rover | `https://constructa.atumx.in/?app=1&starter=mars-rover` |
| Solarvision rover | `https://constructa.atumx.in/?app=1&starter=solarvision-rover` |
| Humanoid robot | `https://constructa.atumx.in/?app=1&starter=humanoid` |

**4. "Log in" only after sign-up.**
- Replace the "visited before" test in `use-returning-visitor.ts` with a "has signed up" test.
- The landing page (`constructa-page.atumx.in`) and the editor (`constructa.atumx.in`) are different origins, so `localStorage` is not shared. Set a cookie on `.atumx.in` at sign-up, for example `constructa_account=1`, and read it here. It only controls whether the link shows; it is not authentication.
- Someone on a new device or with cleared cookies will not see "Log in". Consider keeping a small "Log in" link in the footer for them.

### Changes in the editor (separate repository)

These notes come from the `feature/ui-redesign` branch of the editor. Check them against what is live.

**1. Open the starter named in the link.**
- Read `starter`, fetch `presets/<starter>.json`, and load it. The editor already loads a project through the `constructa:load-project` event (`src/components/Header.jsx`).
- On start, the editor reopens the last autosaved project. A `starter` link must take priority, without destroying that saved work.
- Skip the "What do you want to build?" start screen for these links.

**2. Remove the immediate email box.**
- `src/components/EmailGate.jsx` asks for an email as soon as a visitor without one opens the editor (everywhere except localhost). This blocks "no sign-up asked".
- Check the other prompts too: `EmailCapture.jsx`, `WelcomeOverlay.jsx` and the product tour.

**3. Sign-up box after 3 minutes.**
- Count 180 seconds of **active** use: the tab is visible and there was a click, key press or drag recently (for example within the last 30 seconds). Simulation running can count as use.
- Save the count so that reloading the page does not restart it.
- At 180 seconds, show the sign-up box. Never show it to someone already signed in.
- Save the visitor's robot first, and attach it to the new account after sign-up.
- On success, set the `.atumx.in` cookie described above.

**4. Analytics.** Record: robot card clicked, starter opened, sign-up box shown, sign-up completed, box closed.

### To decide before building

1. Can the sign-up box be closed? If yes, when does it come back? If no, the visitor cannot continue without signing up.
2. Does sign-up mean email only, or a full account with a password or Google? "Log in" later needs a real account.
3. Four robot cards, or keep the 2-wheel car too?
4. On phones the editor is not supported (the FAQ says a laptop or desktop is needed). What should a robot card do there?

### Check when done

- [ ] New browser: only "Try it free" is shown.
- [ ] "Try it free" scrolls to the robots from the header, hero and footer.
- [ ] Each of the four cards opens the right robot with no pop-up.
- [ ] The sign-up box appears after 3 minutes of active use, and not while the tab is hidden.
- [ ] Reloading does not reset the 3 minutes.
- [ ] The visitor's robot is still there after sign-up.
- [ ] On the next visit, "Log in" is shown and works.
- [ ] UTM parameters reach the editor.
