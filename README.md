# OopsArena

Yesterday's mistakes, today's game. Adult English learners talk with Pip, a voice partner. The mistakes they choose to share become a live team game in class.

## Also in this version
- **Say it right:** the learner (or the winning team, for a bonus point) says the corrected sentence and it is checked by voice.
- Five conversation topics, and mistake explanations in six languages.
- **No mic?** A bundled synthetic voice sample runs through the same live checker.
- A 15-second answer clock in the game.

## How it works
1. **Talk:** answer Pip out loud for four short turns. Gemini transcribes each answer and finds grammar and word-choice mistakes.
2. **Pool:** learners add their Oops cards to the class without a name. The teacher checks every sentence.
3. **Play:** two teams buzz, fix the sentence and smash the Oops in a 3D arena.

## Status
- Built: voice partner (turn by turn), class codes with QR, teacher review, team game, demo class with invented samples.
- Live classes across phones need Upstash Redis (`KV_REST_API_URL`, `KV_REST_API_TOKEN`). Without it a serverless host runs the demo class only.
- Not built: Agora real-time voice, payments, the school progress view.
- Not yet tested with real learners: whether the model keeps their mistakes in the transcript.
- For learners aged 18 and over. On Gemini's free tier, Google may use submitted data to improve its products.

## Run
```
npm install
cp .env.example .env.local   # add GEMINI_API_KEY
npm run dev
npm test
```

Built for Agora Edtech Sprint (HCM). Third-party: Next.js, React, three.js, qrcode, Google Gemini API, Upstash Redis, Bricolage Grotesque and Atkinson Hyperlegible fonts. Written with AI assistance (Claude).

`public/sample-answer.wav` is synthetic speech made with eSpeak NG.
