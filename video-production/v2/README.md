# John Lester Escarlan — Portfolio Launch

Finished portfolio launch film: 30 seconds, 1920×1080, 60 fps, H.264 video with stereo AAC audio. A monochrome editorial treatment using Poppins, the actual dithered portrait, thin borders, modest corner radii, outline symbols, independently animated source UI components, spring settling, masked typography, and an intentional light-mode pricing chapter.

## Deliverables

- `output/John-Lester-Escarlan-Portfolio-Launch-1080p60.mp4` — finished film.
- `output/original-score.wav` — original 120 BPM instrumental and subtle movement sounds, stereo 48 kHz.
- `output/poster.jpg` — clean end-card poster.
- `output/encoded-storyboard.jpg` — frames decoded from the final MP4.
- `output/verification.json` — media checks, measured audio loudness, and final URL hold.
- `film.py`, `score.py`, `verify.py` — editable compositor, original musical arrangement, and verification source.

## Edit

| Time | Content |
| --- | --- |
| 0–4s | “Hi, I’m John.” Kinetic word reveals and a frame that anticipates the portrait. |
| 4–8s | Actual dithered portrait, full name, Full-Stack Software Engineer, and stack chips. |
| 8–12.5s | Rent N Roll: navigation and source regions assemble; camera category tiles separate into a composition beside the real booking panel. Pre-launch status stays visible. |
| 12.5–17s | Light-mode inversion into PriceCraft. Real calculator screen establishes the interface; recommended price, profit metrics and cost breakdown move independently into a readable stack. Live PWA status stays visible. |
| 17–21s | HEALTH: actual safety-check heading and explanatory content assemble into a warning card. Hackathon project and Project & Technical Lead labels preserve its documented context. |
| 21–26s | Build useful products. Solve production problems. Simplify repetitive workflows. Minimal outline icons and a capability diagram reinforce the messages. |
| 26–30s | Name, role, `johnlesterescarlan.pro`, and “Discuss a project.” All settle by 26.75s; URL holds through the last frame. |

The original score is 120 BPM (one beat every 0.5 seconds). Chapter transitions and the three final capability statements land on musical beats, with restrained ticks supporting staggered UI movements. Synthesized percussion, bass, plucks, harmonic pads, risers and impacts use no external recordings. The final audio is normalized to approximately −15 LUFS with a −1.5 dBTP target ceiling.

## Asset and factual provenance

The live website was inspected on 2026-10-05 using the Chrome extension connection to the verified `John lester` profile associated with `jlescarlan11@gmail.com`. Read-only page inspection confirmed Poppins and the black/white editorial layout. No new browser profile was launched.

- [Portfolio](https://johnlesterescarlan.pro/): actual introductory greeting, engineering role, portrait, CTA and visual language.
- [Rent N Roll](https://johnlesterescarlan.pro/projects/rent-n-roll): pre-launch rental marketplace; listings, verification, payments, handoff and return. Source screenshots: `public/project/rent-n-roll.jpg` and `public/project/rent-n-roll-listing.jpg`. Sample pricing and interface wording are preserved as screenshot pixels; no transaction or adoption claims are made.
- [PriceCraft](https://johnlesterescarlan.pro/projects/pricecraft): pricing tool with recipe calculations and offline-capable workflows. Local project records document Live status and an installable PWA. Source: `public/project/pricecraft-results.png`; all shown recommended price and cost values remain the original screenshot values.
- [HEALTH](https://johnlesterescarlan.pro/projects/health): hackathon civic health app; deterministic safety checks before assisted triage and supported local records. Local project records document its hackathon status. Source: `public/project/health-safety-check.png`; the existing HEALTH logo asset is reused. The warning is shown as a warning card, without fabricated phone screens.
- Engineering capability statements are grounded in the portfolio introduction and project records under `src/features/home/content.ts` and `src/features/projects/data.ts`.
- Typeface: Poppins Regular and Medium from the official Google Fonts repository. SIL Open Font License is included at `assets/Poppins-OFL.txt`.

Original music and movement sounds were synthesized for this film. Project trademarks and screenshots remain their respective owners’ property. No testimonials, adoption metrics, or fictional product features/screens were added.

## Reproduction

From the repository root, using the existing video-production Python environment:

```sh
video-production/.venv/bin/python video-production/v2/score.py
video-production/.venv/bin/python video-production/v2/film.py --preview --render --mux
video-production/.venv/bin/python video-production/v2/verify.py
```

Dependencies are listed in `../requirements.txt`. Rendering uses Pillow, NumPy, OpenCV, SciPy and bundled FFmpeg; it does not automate a browser. The website application files are unchanged. This film does not verify the live behavior of the showcased applications or their staging/production workflows.
