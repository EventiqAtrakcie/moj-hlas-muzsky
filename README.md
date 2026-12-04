# Môj hlas (mužský)

Jednoduchá verejná web-appka, ktorá prečíta napísaný **slovenský** text nahlas
**prirodzeným mužským hlasom**. Osobná pomôcka, keď nemôžeš rozprávať (zachrípnutie,
hlasivkové ticho). Funguje najmä na iPhone v Safari a dá sa pridať na plochu (PWA).

## Ako to funguje

- **Frontend** (`index.html`) – veľké pole na text, tlačidlo „🔊 Povedať", „Stop",
  rýchle frázy na jeden ťuk a posuvník rýchlosti. Audio sa prehráva cez `<audio>`,
  dlhší text sa rozseká na kúsky a prehrá za sebou.
- **Serverless funkcia** (`api/tts.js`) – prijme `{ text, rate }` a cez **bezkľúčový
  Microsoft Edge Read-Aloud** (hlas `sk-SK-LukasNeural`, mužský) vráti `audio/mpeg`
  (MP3). Používa knižnicu [`msedge-tts`](https://www.npmjs.com/package/msedge-tts),
  ktorá si sama generuje potrebný `Sec-MS-GEC` token – **žiadny Azure kľúč netreba**.

## Súkromie

Appka nič neukladá, nič neloguje a nemá žiadnu analytiku. Text nutne odchádza na
Microsoft TTS endpoint kvôli samotnej syntéze reči – inak sa zvuk vytvoriť nedá.

## Prípadný fallback na Azure (zatiaľ vypnutý)

Keby sa bezkľúčový endpoint ukázal nespoľahlivý, dá sa doplniť fallback na Azure
Speech cez premennú prostredia `AZURE_SPEECH_KEY`. Zatiaľ nie je potrebný a nie je
zapnutý.

## Lokálne spustenie

```bash
npm install
npx vercel dev
```

## Nasadenie

Nasadené na Vercel (team „eventiq's projects"). Každý push do `main` nasadí novú verziu.
