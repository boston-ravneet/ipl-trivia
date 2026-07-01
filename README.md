# IPL: Let's see what do you know?

A lightweight, text-based cricket trivia game for die-hard IPL fans. Built for short commercial-break sessions with zero image/video assets for instant loading on weak stadium networks.

## Tech Stack

- **React Native + Expo** (TypeScript)
- **AsyncStorage** for persistent high scores
- **Google AdMob** banner (320×50) with programmatic refresh on each new question

## Project Structure

```
src/
├── components/       # UI: Header, QuestionCard, OptionsGrid, TimerBar, AdBanner
├── data/             # Embedded IPL JSON database (Seasons 1–19)
├── engine/           # Question generators & types
├── hooks/            # useGameEngine state machine
├── screens/          # Home, Game, GameOver
├── storage/          # High score persistence
└── theme/            # Color palette
```

## Game Rules

| Phase | Questions | Runs (correct) | Hints | Special |
|-------|-----------|----------------|-------|---------|
| Powerplay | 1–10 | **3** | **3** | — |
| Middle Overs | 11–30 | **4** | **4** | Refreshes when you enter this phase |
| Death Overs | 31+ | **6** (fast) / **4** (slow) | **6** | 15s timer (pauses on hint) |

- **3 Wickets (lives)** — wrong answer or Death Overs timeout costs one wicket; game over at 0
- **Hints refill** when you cross into a new phase (3 → 4 → 6)
- **High score** saved locally across sessions

## Run Locally

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** from the App Store / Play Store. This project targets **Expo SDK 54**, which matches the store version of Expo Go.

> If you previously saw *"Project is incompatible with this version of Expo Go"*, restart Metro after pulling these changes (`Ctrl+C`, then `npx expo start` again).

### AdMob (Native Build Required)

AdMob requires a development build — it does not work in Expo Go:

```bash
npx expo prebuild
npx expo run:ios
# or
npx expo run:android
```

Replace test ad unit IDs in `src/components/AdBanner.tsx` with your production AdMob IDs before release.

## Question Templates

Procedural generators built from embedded JSON:

- **Franchise Hopper** — Which team has [Player] NOT played for?
- **Cap Winners** — Orange/Purple Cap in [Year]
- **Title Count** — How many IPL titles for [Team]?
- **Champion** — Who won Season [N]?
- **Franchise ID** — Which franchise is [abbreviation]?
