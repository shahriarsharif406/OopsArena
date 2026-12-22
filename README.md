# OopsArena

Yesterday's mistakes, today's game. Students speak English at home; the class plays a team buzzer game built from the mistakes they share.

## Status
- Working: recording and mistake check (needs a Gemini key), class screen, team game, sample data.
- Not yet: Agora Conversational AI voice partner, shared class database (data stays in one browser).
- Not yet tested: whether the model keeps learners' mistakes in the transcript.

## Run
```
npm install
cp .env.example .env.local   # add GEMINI_API_KEY
npm run dev
npm test
```

Built for Agora Edtech Sprint (HCM). Third-party: Next.js, React, three.js, Google Gemini API, Bricolage Grotesque and Atkinson Hyperlegible fonts. Written with AI assistance (Claude).
