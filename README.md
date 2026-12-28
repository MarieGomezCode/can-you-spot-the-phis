# Can You Spot the Phish?

An interactive phishing detective game & URL anatomy lab built for **Hack Club Explorables**.

> **The email is the bait. The page is the hook.**
> A padlock (HTTPS) does not prove a site is real. The registered domain does.

![Can You Spot the Phish? thumbnail](thumbnail.png)

## Features

- **6 realistic cases (Easy → Hard):**
  - **NovaBank** *(Phishing · Easy)* — Urgent lockout threat, subdomain decoy (`novabank.example.secure-login.test`), password + OTP theft, failing SPF/DKIM/DMARC.
  - **ParcelAlert** *(Phishing · Easy)* — Tiny `$1.99` fee + countdown, hyphenated sender (`parcel-alert.test`), card details harvested on `track-fee.test`.
  - **CloudBox** *(Legitimate · Easy)* — Calm weekly storage digest from `cloudbox.example`, passing auth, form submits to official domain.
  - **CampusPass** *(Phishing · Medium)* — Lookalike typosquat (`campuspa5s.test` swapping `s` for `5`), mismatched `Reply-To`, and a double-extension attachment (`Tuition_Receipt.pdf.exe`).
  - **PulseMail** *(Legitimate · Medium)* — Scary-sounding *real* security alert (*New sign-in from Lisbon*) from the official `pulsemail.example` domain with passing SPF/DKIM/DMARC.
  - **Streamly** *(Phishing · Hard)* — Reward lure with the brand hidden in the **path** (`billing-check.test/streamly.example/claim`) and `SPF: PASS` on the attacker's own domain.
- **Forensic Email Client & Evidence Board:** sidebar folders (*All Mail*, *Unread*, *Reported*, *Marked Safe*), live hover-to-preview link bar, raw email headers viewer (`SPF`, `DKIM`, `DMARC`, `Reply-To`), safe attachment inspection, clickable body clues with *Highlight hints*, and a **Safe-move bonus** when you report phishing without clicking the link.
- **Simulated Browser Sandbox:** address-bar **X-Ray** mode that color-codes `protocol`, `subdomain`, `registered domain`, and `path`; an anchored HTTPS **certificate popover**; an animated **Form Action X-Ray** data-flow diagram; and an intercepted *"You just got phished"* modal with a redacted dummy payload preview.
- **Interactive URL Anatomy Lab:** toggle `HTTPS`, imposter domain, decoy subdomain, and brand-in-path switches to watch the padlock, certificate owner, and live phishing risk meter change in real time — plus a 5-URL **Quick Spot Drill**.
- **Progress, XP & polish:** Detective XP, streaks, ranks, interactive defense checklist, optional Web Audio API sound effects, responsive mobile layout, and `localStorage` persistence.

## Safety & Ethics

- 100% client-side simulation — **zero backend, zero external requests, zero dependencies**.
- All brands are fictional (`NovaBank`, `ParcelAlert`, `CloudBox`, `CampusPass`, `PulseMail`, `Streamly`).
- All domains use reserved `.example` / `.test` TLDs.
- No passwords, emails, or personal inputs are ever captured, stored, or sent.

## Run Locally

```sh
python -m http.server 8080
```

Open `http://localhost:8080`.

## Project Structure

```text
can-you-spot-the-phish/
├── index.html
├── styles.css
├── app.js
├── README.md
├── thumbnail.png
└── .gitignore
```
