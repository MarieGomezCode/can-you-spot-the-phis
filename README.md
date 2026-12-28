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

## Hack Club submission checklist (from the announcement)

- Public **Play link** that opens without login (Vercel or GitHub Pages).
- Public **Source link** (GitHub repo).
- **Thumbnail**: still image (not video/GIF), 1200×630.
- English **Description**, **Inspiration**, and **Tags**.
- Submit before **Monday, Dec 28** for the free T-shirt and other prizes.
- The top 50 US participants are invited to the in-person San Francisco hackathon; teens worldwide can win prizes.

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

---

## Textos en inglés para pegar en Hack Club

### Title

```text
Can You Spot the Phish?
```

### What could you talk about for an hour?

```text
How can you spot a phishing email and the fake login page it leads to?
```

### Description

```text
Can You Spot the Phish? is an interactive phishing detective game and URL anatomy lab. Investigate 6 realistic emails (from urgent bank warnings and lookalike typos to a real security alert), hover links to preview their real destinations, check SPF/DKIM/DMARC headers, follow links into a safe browser sandbox, and inspect certificates and form targets. Then experiment in the interactive URL Lab by toggling HTTPS, decoy subdomains, and brand-in-path tricks yourself — plus a quick domain-owner drill. Everything is simulated; zero data is collected and no link leaves the page.
```

### Inspiration

```text
I kept seeing phishing emails that looked almost real — even with the HTTPS padlock turned on — and I wanted a safe, hands-on way to practice spotting them before clicking. I built this explorable so players investigate both stages (the email bait and the fake page hook), hunt clues themselves, and play with real URL tricks until reading the registered domain becomes second nature.
```

### Tags

```text
phishing
cybersecurity
email
security
interactive
javascript
```

### Source link

```text
https://github.com/MarieGomezCode/can-you-spot-the-phis
```

### Play link

Cuando termines el deploy en Vercel, pega la URL de producción (`https://TU-PROYECTO.vercel.app/`). Asegúrate de probarla en incógnito sin login (desactiva **Deployment Protection** para producción en Vercel si pide cuenta).

### Thumbnail

Sube `thumbnail.png` (`1200 × 630` px), ya incluida en la raíz del proyecto.

---

## Checklist final antes de Ship it

- [x] Juego completo con 6 casos + URL Anatomy Lab.
- [x] `README.md` actualizado con los textos en inglés.
- [x] Thumbnail `1200×630` generado (`thumbnail.png`).
- [ ] Repo público subido a GitHub.
- [ ] Deploy en Vercel funcionando en incógnito.
- [ ] Pegar Play link, Source link, thumbnail, descripción, inspiración y tags en Hack Club y hacer **Ship it**.
- [ ] Revisé las submission guidelines de Hack Club.
