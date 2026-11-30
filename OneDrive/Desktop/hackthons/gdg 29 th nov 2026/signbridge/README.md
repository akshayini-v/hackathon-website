# SignBridge: Real-Time Sign Language Translator

> Communication without barriers.

SignBridge turns sign language captured by a webcam into readable, speakable text in real time. It is a single React website: everything runs in the browser, with no server to start.

## Quick start

You need Node.js 18+.

```powershell
npm install
npm run dev          # http://localhost:3000
```

Open the app, press **Start Translating**, and allow camera access. Camera access works in Chrome, Edge and Firefox, and only on `localhost` or HTTPS.

## How it works

```
Browser (the whole app)
───────────────────────
CameraManager     ──getUserMedia──▶ <video>
HandTracker       MediaPipe hand landmarks (21 points per frame, runs in the browser)
SignClassifier    nearest neighbours over the signs you taught (saved in localStorage)
GestureDebouncer  one word per sign, no repeats while the sign is held
SentenceBuilder   capitalisation, commas, full stops
Pause detection   full stop after 2.5 s of silence
Zustand store     → UI panels (aria-live for screen readers)
SpeechEngine      Web Speech API (text-to-speech)
```

### Teaching a sign

Signs are not built in. Open **Teach signs**, type a name (for example `HELLO`), and press **Record sign** while you hold the sign in view. Each recording stores 25 frames. Once at least one sign is taught, **Start Translating** recognises it.

### Module map

| Module | Responsibility |
|---|---|
| `src/services/camera.ts` `CameraManager` | Webcam access, permission errors, JPEG frame capture |
| `src/services/handTracker.ts` `HandTracker` | MediaPipe hand landmarks and the feature vector |
| `src/services/signClassifier.ts` `SignClassifier` | Taught-sign storage and nearest-neighbour prediction |
| `src/services/speech.ts` `SpeechEngine` | Text-to-speech |
| `src/utils/sentenceBuilder.ts` | `appendSign`, `removeLastWord`, `closeSentence`, `GestureDebouncer` |
| `src/hooks/useSignPipeline.ts` | Wires camera, hand tracking, classifier, debouncing and the store |
| `src/store/appStore.ts` | Session state: sentence, history, detections, stats, settings |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server at http://localhost:3000 |
| `npm run build` | Create an optimised production build in `build/` |
| `npm test` | Run the unit tests (sentence builder, gesture debouncing, hand features) |
| `npm run typecheck` | Strict TypeScript check without emitting files |

## Limits to be aware of

- **Fingerspelling** (such as spelling `AKSHAY` letter by letter) needs each letter taught as its own sign.
- Recognition quality depends on lighting, camera angle and how consistently the signs are taught. The nearest-neighbour threshold (`MAX_RMS_DISTANCE` in `signClassifier.ts`) may need tuning with real hands.
- The hand model is downloaded from the internet on first start, so the first load needs a connection.

## Configuration

The **Settings** panel adjusts detection sensitivity, text size, speech language and speed, detection boxes and the camera to use. No environment variables are needed.

## Accessibility

- Large text (adjustable in Settings), high contrast on a dark background, and visible focus rings.
- Every control is a labelled native button. The sentence and detection status use `aria-live`.
- Status is never shown by colour alone. Each badge and card has text and an icon.
- Motion is limited to the scan line, waveform and pulses. These are switched off when the OS requests reduced motion.
- Keyboard: Tab through all controls, Escape closes Settings.

## Project structure

```
signbridge/
├── package.json
├── package-lock.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── public/
│   └── index.html
├── src/
│   ├── App.tsx                 # layout and dashboard shell
│   ├── index.tsx
│   ├── components/             # Header, LiveTranslation, CameraPanel, TeachPanel, BottomBar, SettingsPanel
│   │   └── ui/                 # GlassCard, StatusBadge, ControlButton, ConfidenceMeter, Waveform
│   ├── hooks/                  # useSignPipeline, useNow
│   ├── services/               # camera, handTracker, signClassifier, speech
│   ├── store/appStore.ts       # Zustand store
│   ├── types/index.ts
│   ├── utils/                  # sentenceBuilder (+ tests), helpers
│   └── styles/signbridge.css
└── archive/
    └── backend/                # the former FastAPI/YOLO server, kept for reference (not used by the app)
```

## About the archived backend

The earlier version had a separate FastAPI server (`archive/backend/`) with a mock and a YOLO detector. The live translation in the website never called it, so it has been moved out of the app. It is kept in `archive/` for reference only and is not started by `npm run dev`.

## Demo script (for the hackathon)

1. Run `npm run dev` and open http://localhost:3000.
2. In **Teach signs**, record a few signs (for example `HELLO`, `YES`, `NO`).
3. Press **Start Translating** and allow the camera.
4. Make the taught signs. Watch the detected-sign cards and the confidence meter update, and words build up in the sentence.
5. Pause for a moment: the sentence closes with a full stop.
6. Press **Speak** to read it aloud, then **Undo** to remove the last word.
7. Open **Settings** to change text size or detection sensitivity.
