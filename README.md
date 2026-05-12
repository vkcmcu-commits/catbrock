# 🐱 CatBlock – Cute Break Enforcer

Zyada time social media pe spend kar liya? Ek billi aake screen pe baith jaati hai!

## Setup Kaise Karein

### Step 1 — Build karo

```bash
npm install
npm run build
```

Yeh `dist/` folder banayega.

### Step 2 — Manifest aur scripts copy karo

`public/` folder ke teeno files ko `dist/` mein copy karo:

```bash
cp public/manifest.json dist/
cp public/background.js dist/
cp public/content.js dist/
```

### Step 3 — Chrome mein load karo

1. Chrome mein jao: `chrome://extensions`
2. Top-right pe **"Developer mode"** ON karo
3. **"Load unpacked"** click karo
4. `dist/` folder select karo

Extension ab ready hai! 🎉

---

## Icons Banana (Optional)

`dist/` mein teen PNG icons chahiye:
- `cat16.png` (16×16)
- `cat48.png` (48×48)  
- `cat128.png` (128×128)

Koi bhi cat emoji screenshot le lo ya favicon generator use karo.
Agar icons nahi hain toh extension kaam karega, bas icon nahi dikhega.

---

## Features

- ⏱️ **Timer Tracking** — Sirf target sites pe time count hota hai
- 😺 **Cat Overlay** — Time up hote hi billi screen pe aa jaati hai
- 🎯 **Custom Sites** — Apni marzi ke sites add/remove karo
- ⏰ **Adjustable Limits** — 5 min se 2 ghante tak usage limit set karo
- 🔒 **Break Enforcement** — Countdown khatam hone se pehle screen unlock nahi hoti
- 🌙 **Dark UI** — Sundar purple-dark popup

---

## Project Structure

```
cat-extension/
├── public/
│   ├── manifest.json     # Extension config
│   ├── background.js     # Timer logic (service worker)
│   └── content.js        # Cat overlay inject karta hai
├── src/
│   ├── main.jsx          # React entry
│   └── popup/
│       └── App.jsx       # Popup UI
├── index.html
├── vite.config.js
└── package.json
```

---

## Kaise Kaam Karta Hai

1. **background.js** — Background mein chalta rehta hai, har second ek tick karta hai
2. Jab active tab kisi target site pe ho, timer count karta hai
3. Timer limit pe pahunche → **SHOW_OVERLAY** message bhejta hai
4. **content.js** — Har page pe inject hota hai, overlay banata hai
5. Break khatam hone pe overlay hat jaata hai, timer reset
