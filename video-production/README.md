# Build with Intent — John Lester Escarlan

A 30-second portfolio introduction rendered at 1920×1080, 60 fps, with an original 128 BPM stereo electronic score. Every two-bar scene boundary falls exactly on a musical downbeat.

## Deliverables

- `output/John-Lester-Escarlan-Showreel-1080p.mp4`: final H.264 / AAC film.
- `output/original-score.wav`: original music and transition sound design, 48 kHz stereo.
- `output/poster.jpg`: film poster frame.
- `output/storyboard.jpg`: visual QA contact sheet.
- `film.py`: editable frame-based animation/compositing source.
- `score.py`: editable music synthesis and arrangement source.

## Creative treatment

A dark editorial motion film with crisp oversized typography, cool blue accents, and a warm light-mode pricing chapter. Real product images are cropped into independently animated UI layers; no fictional product screens are presented as shipped work. Components move with damped spring curves, staggered timing, perspective transforms, orbital movement, and diagonal shutter transitions. The final URL remains clearly readable for more than two seconds.

| Time | Chapter |
|---|---|
| 0–3.75 | Build with intent / introduction |
| 3.75–7.50 | Portrait and engineer identity |
| 7.50–11.25 | Rent N Roll category and booking layers |
| 11.25–15.00 | PriceCraft price and cost components |
| 15.00–18.75 | HEALTH safety screen, logo and offline records |
| 18.75–22.50 | PACU logo and platform architecture |
| 22.50–26.25 | Kinetic typography and seven-workflow automation |
| 26.25–30.00 | Portfolio invitation / URL |

## Provenance

Portfolio verified at https://johnlesterescarlan.pro/ using the connected Chrome extension for the John lester profile. Portrait, product screenshots, logos, and project facts are sourced from this portfolio repository (`public/`, `src/features/projects/data.ts`, and `src/features/home/content.ts`). The animated cost distribution uses the displayed PriceCraft sample: ingredients ₱433, labor ₱150, overhead ₱50, total ₱633. HEALTH's Top 15 / 200+ line describes its documented hackathon placement. PACU is shown as client engineering work; its brand remains owned by its respective owner.

Music is an original procedural composition for this film, with synthesizers, bass, percussion, stereo delays, risers, impacts, and a final cadence. No stock recording was used. Typeface: Geist (SIL Open Font License, included in assets).

## Reproduction

From the repository root:

```sh
uv venv video-production/.venv --python 3.12
uv pip install --python video-production/.venv/bin/python -r video-production/requirements.txt
video-production/.venv/bin/python video-production/score.py
video-production/.venv/bin/python video-production/film.py --preview --render --mux
```

Animation is rendered locally with Pillow / OpenCV and encoded using the FFmpeg binary bundled with the `imageio-ffmpeg` package. No browser profile is launched or replaced. The website application code is unchanged.
