# Visual direction
Status: **3 directions drafted** 2026-11-11 → `visual/visual-directions-v1.html` (switch A/B/C at the bottom; F11 on right monitor)
Same Today screen and same real content in each. Scene is an original placeholder (no game art).

| | A · Game HUD | B · Tactile notebook | C · Adventurer's journal |
|---|---|---|---|
| Feel | Clean glass over the scene, gacha-lobby | A real open notebook on a desk | Game frame, paper pages inside |
| Type | Chakra Petch (HUD) + Nunito Sans | Kalam (handwriting) | Chakra Petch (frame) + Kalam (ink) |
| Index | Bottom nav bar | Colored bookmark tabs | Tabs on the book's edge |
| Done task | Glowing check pops | Hand-drawn X draws itself | X + "CLEAR" stamp |
| Routines | Daily quests + XP + Claim | Checkbox list + "ALL DONE" stamp | Daily quests (diamonds) + XP + Claim |
| Scene visible | Mostly | No (paper covers it) | Right half |
| Overlay-friendly | Very | Least | Good |

## My feedback on v1 (2026-11-11)
- Not final, these are directions.
- **A:** I like the softness, but it feels boring.
- **B:** I love the interaction with the book (drawn X, stamps, tabs), but not the whole screen as a book.
- **C:** Too sharp. Feels minimal and cluttered at the same time.
- New references: Chill with You UI tour (floating panels) + Stella Sora menu recording
  (`references/games/Screen Recording 2026-11-11 141919.mp4`, frames in `_stella-sora-frames.jpg`).

## What the references teach (design language, not assets)
**Chill with You**
- Floating, draggable, closable windows with a grab handle; several can be open at once over a living scene.
- Dark translucent panels, rounded, thin cyan-to-magenta neon edges.
- Completed items become a colorful gradient pill with the date: finishing feels like a reward.
- Calendar marks days with a small check badge; diary box next to the calendar.

**Stella Sora**
- Soft and airy: white/pale-blue frosted cards over blurred art, rounded corners with small slanted accents.
- Header = a location pill (back, place name, home), so you always know where you are.
- Missions: a progress track with milestone gifts (30/60/90…), rows with a "Go" button, "Claim all".
- Reward moment: full-width "Items obtained!" banner with a light streak.
- Screen changes use a quick diagonal color swipe; sparkle stars as accents.
- Playful, never sharp.

## Proposed direction D: "Soft lobby, paper inside"
- **Frame:** A's soft glass + Stella Sora's rounded, airy shapes. No sharp edges.
- **Content:** B's paper and ink, but only *inside* windows: handwritten entries, X draws itself, stamps, washi tape.
- **Windows:** Chill with You style: float, drag, close, remember position. Home stays calm.
- **Game moments:** location pill header; daily quests with a milestone track instead of a plain button;
  a "Day closed!" reward banner; a quick diagonal swipe when switching collections.
- **Home only shows:** clock, player pill, top 3, daily quests (compact), dock. Everything else opens as a window.


## Direction D v1 (2026-11-11) → `visual/direction-D-v1.html`
- Light / Dark / Auto theme (Auto = light 06:00-18:00, dark otherwise). Scene changes with it.
- Home: player pill + XP ring, clock, Today's top 3 (paper strip), Daily quests with milestone track (🎁 at 3, 💎 at 5), dock, capture bar (Ctrl+.).
- Windows: Daily Log and Month float, drag by the header, remember position. Location pill header.
- Paper inside: handwriting, X draws itself + "CLEAR!" stamp, cross-out keeps text visible, edit trail ("edited 20:41").
- Game moments: sparkle bursts, diagonal swipe when switching collection, milestone banner, "Day closed!" banner with rewards + Intention.
- Original placeholder scene, no game art.

## Feedback on D v1 (2026-11-11)
- The Stella Sora-style flash/swipe when changing menu feels out of place → remove.
- No scoring for now (XP, levels, rewards, claim). Only what my journal does. Game layer maybe later, once the flow is right.
- Want containers that can be hidden/minimized to a small summary.
- Good direction, but feels template-y. I want to do my own personal retouch on the look.

## Style playground v1 (2026-11-11) → `visual/style-playground-v1.html`
Direction D without scoring or swipe. Every container can be dragged, minimized (–) to a summary line, or hidden (✕) and reopened from the dock.
The ⚙ panel tunes live: light/dark colors, panel tint/opacity, roundness, blur, shadow, edge style, UI size,
UI font + journal font, paper pattern, washi tape, motion toggles, stamp word, background (scene / plain / see-through / my own image).
**Export** or **Download .json** saves my settings + layout. That file becomes the design spec.

## My tuned settings (2026-11-11) → `visual/my-style.json`
**Prototype baseline:** light mode default · roundness 30 · blur 20 · strong shadow (50) · neon edge ·
M PLUS Rounded 1c (UI) + Kalam 25px (journal) · dot paper, 30px spacing · no washi tape ·
pop/bounce ON · X draws itself ON · stamp OFF · sparkles OFF · panels 70% (light) / 50% (dark) · my own image as background.
Lots I could nitpick, but I'll do my own visual design later. For now this is good enough to prototype.
