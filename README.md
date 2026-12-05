# Call Shield

Spot a "digital arrest" scam call while it is happening, and stop before money or data is lost.

Built for PromptWars x Quad Bengaluru, challenge "Fraud Shield: Fighting AI-Powered Scams". It targets the **hook** stage: the moment a fake police, CBI or customs "officer" is pressuring someone to stay on the line, keep it secret and move money.

## Who it is for

Elderly parents, first-time smartphone users, students and job seekers. People who are scared and rushed, so the app has one screen, big text, plain words and a voice that reads the answer aloud.

## What it does

1. The person types, pastes or speaks what the caller said.
2. An instant rules check (in the browser, no network) flags pressure tactics: legal threats, payment demands, requests for codes or remote access, secrecy, claimed authority and urgency.
3. At the same time the text, with long numbers masked, goes to a small serverless function that asks Google Gemini for a plain-words verdict.
4. The final verdict is the more severe of the two: **STOP**, **BE CAREFUL** or **NO CLEAR SCAM SIGNS**, with up to three reasons and three things to do now.
5. One tap calls 1930 (India's cybercrime helpline) or sends a prefilled WhatsApp alert to family.

```mermaid
flowchart LR
  A["Caller's words: typed, pasted or spoken"] --> B["Rules check in the browser"]
  A -->|"digits masked"| C["Serverless /api/analyze (Gemini)"]
  B -->|"instant verdict"| D["Result card"]
  C -->|"plain-words reasons"| D
  D --> E["Read aloud, call 1930, alert family"]
```

## Safety and privacy by design

- The API key lives only in server environment variables. It is never in the repo or the browser.
- Numbers of four or more digits (OTPs, card numbers) are masked before anything leaves the browser.
- The server does not log or store what people type. Google Gemini processes the masked text; on free tiers Google may use prompts to improve its products.
- AI output is shown with `textContent`, never as HTML. The prompt tells the model to treat the transcript as untrusted data.
- If the AI is slow or down, the rules verdict still appears, so the app never shows an error screen.
- It never says a call is "100% safe". Green means "no clear scam signs".
- Warnings such as "never share your OTP" are not mistaken for requests.

## Limits

- Browsers cannot hear a phone call directly. The mic works with the call on speaker, or the person can paste what was said.
- The rules are a starting set, not a complete list of scams. A stranger's call can still be a scam even when the app shows green.
- The interface is English. Gemini can read Hinglish transcripts.

## Run and deploy

```
npm test                # rules tests, no dependencies
npx vercel dev          # run locally with the API function
```

Deploy: import this repo at vercel.com/new and set two environment variables:

- `GEMINI_API_KEY`: a key from https://aistudio.google.com/apikey
- `GEMINI_MODEL`: `gemini-4-hydrogen`

Copy `.env.example` to `.env` for local use. `.env` is gitignored.

## 60-second demo

1. Tap "scam call": it turns red, reads the verdict aloud and lists why.
2. Tap "delivery call": it stays green and does not cry wolf.
3. Tap "bank call": amber, with a reminder to call the official number.
4. Tap "Speak instead" and read the scam script aloud: the banner flips to red while you talk.

## Built with AI tools

Planned and written with AI coding assistance (Claude) during the hackathon. The detection AI is Google Gemini.
