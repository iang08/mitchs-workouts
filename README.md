# Mitch's 12-Week Program

Static site for Mitch's training program. Three 4-week phases (3 training weeks + 1 deload), four workouts per week (Legs, Cardio, Core, Plyo), each ~45 min. Designed Achilles-aware.

## Editing the program

All workout content lives in **`program.json`**. Edit that file and refresh the browser — no build step.

Shape:

```
program.json
└─ phases[]              ← 3 phases, each 4 weeks
   ├─ name, weekRange, focus, deloadNote
   └─ workouts[]         ← 4 per phase (legs, cardio, core, plyo)
      ├─ name, theme, duration
      └─ blocks[]        ← e.g. Warm-up, A, B, C, Finisher
         └─ exercises[]
            ├─ name           ← also used to build the YouTube search link
            ├─ prescription   ← sets × reps / time / etc
            └─ note           ← coaching cue, regression, ordering
```

**Weeks 1–3 of a phase always show the same 4 workouts.** Week 4 (deload) shows the *same* workouts with a yellow banner reminding Mitch to cut sets/load — no need to duplicate the JSON.

To change a single exercise, edit the `name`, `prescription`, or `note` in `program.json`. To swap an exercise entirely, change the `name` (the YouTube link auto-updates from the name).

## Running locally

```sh
cd /Users/zen/projects/mitchs-workouts
python3 -m http.server 8766
# open http://localhost:8766
```

(Or use any static file server — there's no build step.)

## Deploying to GitHub Pages

1. Create a new repo on GitHub (e.g. `mitchs-workouts`).
2. Initialize and push:
   ```sh
   cd /Users/zen/projects/mitchs-workouts
   git init
   git add index.html styles.css app.js program.json README.md
   git commit -m "Initial workout program"
   git branch -M main
   git remote add origin git@github.com:<you>/mitchs-workouts.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. After ~30s it's live at `https://<you>.github.io/mitchs-workouts/`.

To update the program later, edit `program.json` and push — GitHub Pages redeploys automatically.

## URL hash for sharing a specific workout

The URL hash encodes phase, week, and workout: `#1.2.cardio` = Phase 1, Week 2, Cardio. Sharable.

## Design notes (so future-you remembers)

- **No persistence.** Checkboxes reset on reload. This was intentional — fresh slate each session.
- **No backend, no framework.** Plain HTML/CSS/JS so it never breaks from a dependency update.
- **Achilles-aware program design.** Avoids high-volume jump rope, depth jumps, sprinting, repeated bounding, aggressive eccentric calf loading. See research notes in commit history if curious.
- **No cross-body pull-ups in any core block** (Mitch's constraint).
