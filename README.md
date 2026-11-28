![SmartMeter: IoT electricity meter on ESP32](https://d8j0ntlcm91z4.cloudfront.net/user_3MSRZMR6aquZQBJyN4tA3PP09FP/hf_20261128_012056_dcfb988f-6fe2-4191-87b2-ab7aa3948d51.png)

# ⚡ SmartMeter — a cloud IoT energy meter on ESP32

A DIY electricity meter that measures the voltage, current and power of a 220 V mains line, calculates energy and its cost in tenge, streams the data to the cloud and handles billing on its own: it issues bills, accepts payments and keeps the payment history.

**Live site:** https://alimamankulov0000.github.io/smartmeter/

> IoT course project, KBTU, Automation and Control.
> Payments go through a test payment gateway (sandbox): no real money is charged. For production the gateway would be replaced with a bank API. This is a prototype, not a certified utility meter.

---

## Features

| | |
|---|---|
| 📈 **Measurement** | RMS U and I, active P, reactive Q, apparent S, power factor, energy E = Σ P·Δt |
| ☁️ **Cloud** | The ESP32 sends readings to Firebase every 5 seconds and history once a minute |
| 🎬 **Website** | Full-screen video intro, real-time monitoring, 15-minute and 24-hour charts, daily usage, light and dark themes |
| 🔮 **Forecast** | Expected bill for the month with an 80% probability range |
| 🧾 **Billing** | Bills, automatic payment through the MeterPay test gateway via QR code, receipts, payment history, CSV export |
| ⚡ **Auto bill** | On the 1st of each month the ESP32 issues the monthly bill itself |
| 🔌 **Appliance recognition** | Guesses what is switched on by its power; users can save their own appliances |
| 🔋 **Smart alerts** | "Charging finished" and "Appliance switched off", tariff changes, payment day, new and paid bills |
| 📰 **News** | Admin news channel plus automatic Kazakhstan energy news (Google News RSS) |
| ✦ **AI assistant** | Gemini chat (Firebase AI Logic) that sees the user's live readings, bills and events |
| 🚨 **Technical log** | Overvoltage, undervoltage, overload, power loss (admin only) |
| 👤 **Accounts** | Email or Google sign-in, customer profile, "customer" and "administrator" roles |
| 🛠 **Admin panel** | Tariff and limits, customers, action log, news publishing, support contacts, remote meter reset |
| 📡 **Offline mode** | Without internet the ESP32 hosts its own "SmartMeter" Wi-Fi with data at 7.7.7.7 |
| 🖥 **RGB LCD** | U, I, P, Q, E on the display; green backlight under load, red without |

## Architecture

```
220 V mains ──► ACS712 (current) ──┐
           └──► ZMPT101B (voltage) ┴──► ESP32 ──Wi-Fi/HTTPS──► Firebase ◄──── Website (GitHub Pages)
                                         │  core 1: measurement,      Realtime Database      sign-in, bills,
                                         │  LCD, events               + Authentication       payments, admin,
                                         │  core 0: cloud             + AI Logic (Gemini)    AI assistant
                                         └──► LCD1602 RGB
```

## Hardware

| Component | Purpose |
|---|---|
| ESP32 DevKit (ESP-WROOM-32) | Dual-core microcontroller with Wi-Fi |
| ACS712-5A | Hall-effect current sensor in series with the phase |
| ZMPT101B | Isolated voltage sensor |
| 5 kΩ / 10 kΩ divider | Scales the ACS712 output (up to 5 V) to the ESP32 ADC range (3.3 V) |
| LCD1602 RGB (I2C) | Local display |
| 100 W incandescent bulb | Test load |

**Wiring:** ZMPT101B → GPIO34, ACS712 via divider → GPIO35, LCD SDA → GPIO21, SCL → GPIO22.

## How it is calculated

| Quantity | Formula |
|---|---|
| Voltage, current | U = √(1/N · Σ u²), I = √(1/N · Σ i²), N = 1500 samples (~12 cycles at 50 Hz) |
| Active power | P = 1/N · Σ u·i |
| Apparent and reactive | S = U·I, Q = √(S² − P²) |
| Power factor | PF = P / S |
| Energy | E = Σ P·Δt |
| Bill amount | (E₂ − E₁) × tariff |

## Data security

All checks run **on the server** through Firebase security rules ([`firebase/database.rules.json`](firebase/database.rules.json)), so they cannot be bypassed from the browser:

- only the registered device can write readings, and values are checked for physical plausibility;
- timestamps are set by the server, so history cannot be rewritten;
- the bill amount is recalculated by the server, and the opening reading must match the last payment;
- a paid bill is immutable, even for the administrator;
- roles are stored in the database (`admins`, `devices`), and every admin action is logged;
- the AI assistant is protected with Firebase App Check, and no API key is stored in the code.

## Repository structure

```
├── index.html, firebase.js, config.js   — website (GitHub Pages)
├── ai.js                                — AI assistant (Firebase AI Logic, Gemini)
├── pay.html, qr.js                      — MeterPay payment page and QR generator
├── manifest.webmanifest, sw.js, icon-*  — web app manifest and offline cache
├── firmware/SmartMeter_Cloud.ino        — ESP32 firmware
└── firebase/
    └── database.rules.json              — database security rules
```

## Stack

ESP32 · C++ (Arduino) · FreeRTOS · Firebase Realtime Database · Firebase Authentication · Firebase AI Logic (Gemini) · HTML / CSS / JavaScript · GitHub Pages
