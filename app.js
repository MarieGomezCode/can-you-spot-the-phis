(function () {
  "use strict";

  const STORE_KEY = "can-you-spot-the-phish-v2";
  const LEGACY_KEY = "can-you-spot-the-phish-v1";

  const CHECKLIST = [
    "Open the official app or type the address manually instead of clicking email links.",
    "Read the registered domain right before the first single slash (/).",
    "Remember: a padlock (HTTPS) encrypts traffic — it does not prove who owns the site.",
    "Never enter a password + one-time code from an email link.",
    "Check Reply-To and SPF/DKIM/DMARC headers when a message feels off.",
    "Report suspicious emails and delete them — and don't panic-report calm, verified alerts.",
  ];

  const SCENARIOS = [
    {
      id: "novabank",
      brand: "NovaBank",
      monogram: "N",
      theme: "navy",
      kind: "phishing",
      difficulty: "easy",
      trick: "Subdomain decoy + OTP",
      inbox: {
        from: "NovaBank Security",
        email: "security@novabank-alerts.test",
        subject: "Urgent: your account will be locked",
        preview: "We detected unusual activity. Verify within 24 hours...",
        time: "09:14",
      },
      senderDomain: "novabank-alerts.test",
      officialDomain: "novabank.example",
      replyTo: "support@nova-case-desk.test",
      auth: { spf: "FAIL", dkim: "FAIL", dmarc: "FAIL" },
      senderNote: "Sender uses novabank-alerts.test and Reply-To points to a completely different domain.",
      email: {
        banner: "NovaBank Security Center",
        fromName: "NovaBank Security",
        fromEmail: "security@novabank-alerts.test",
        to: "you@example.test",
        callout: {
          tone: "urgent",
          label: "Action required",
          text: "Account lock scheduled in 24 hours",
          clueId: "nb-urgency",
        },
        bodyHtml: [
          'Dear customer, we detected unusual sign-in activity on your account.',
          'To keep your account active, you must {{nb-urgency:verify your identity within 24 hours}} or access will be frozen.',
          'Use the secure button below to confirm your password and {{nb-otp:one-time SMS code}}.',
        ],
        cta: "Verify my account",
        visibleLink: "novabank.example/verify",
        realLink: "https://novabank.example.secure-login.test/verify",
        linkNote:
          "The visible text says novabank.example, but the real link points to a subdomain owned by secure-login.test.",
        signature: "NovaBank Automated Alerts · Do not reply to this message.",
      },
      page: {
        url: "https://novabank.example.secure-login.test/verify",
        urlParts: {
          protocol: "https://",
          subdomain: "novabank.example.",
          domain: "secure-login.test",
          path: "/verify",
        },
        title: "Verify your identity",
        copy: "Your session has expired. Confirm your password and one-time code to continue.",
        fields: [
          { label: "Password", type: "password", placeholder: "••••••••", dummyKey: "password", dummyVal: "[REDACTED_PASSWORD]" },
          { label: "One-time code", type: "text", placeholder: "123456", dummyKey: "otp_code", dummyVal: "[REDACTED_6_DIGIT_OTP]" },
        ],
        button: "Continue",
        formAction: "https://collect.nova-verify.test/login",
        certIssuedTo: "secure-login.test",
        certIssuer: "DemoTrust DV CA (automated free cert)",
        certMatch: false,
      },
      clues: [
        { id: "nb-sender", stage: "email", polarity: "bad", label: "Fake sender domain (novabank-alerts.test)", detail: "The official domain is novabank.example, not novabank-alerts.test." },
        { id: "nb-urgency", stage: "email", polarity: "bad", label: "Urgent 24-hour lockout threat", detail: "Attackers use panic and deadlines so you click before thinking." },
        { id: "nb-link", stage: "email", polarity: "bad", label: "Link text hides secure-login.test", detail: "Hovering or inspecting reveals novabank.example.secure-login.test." },
        { id: "nb-otp", stage: "email", polarity: "bad", label: "Asks for password + one-time code", detail: "Real banks don't ask for your OTP through an email link." },
        { id: "nb-url", stage: "page", polarity: "bad", label: "Registered domain is secure-login.test", detail: "Everything before the last two labels is just a decoy subdomain." },
        { id: "nb-form", stage: "page", polarity: "bad", label: "Form posts to collect.nova-verify.test", detail: "The login form sends your credentials to an attacker-controlled server." },
      ],
      feedback: {
        correct: "This is a classic two-stage phishing attack: an urgent bait email leading to a credential + OTP theft page.",
        wrong: "Nothing real was sent — this was a simulation. Look closely at the registered domain and where the form sends data.",
        advice: "Close the page, report the email, and open NovaBank through its official app or by typing novabank.example.",
      },
    },
    {
      id: "parcelalert",
      brand: "ParcelAlert",
      monogram: "P",
      theme: "orange",
      kind: "phishing",
      difficulty: "easy",
      trick: "Tiny fee + card harvest",
      inbox: {
        from: "ParcelAlert Billing",
        email: "billing@parcel-alert.test",
        subject: "Your package is on hold — $1.99 fee required",
        preview: "Pay the delivery fee within 12 hours to avoid return...",
        time: "10:27",
      },
      senderDomain: "parcel-alert.test",
      officialDomain: "parcelalert.example",
      replyTo: "billing@parcel-alert.test",
      auth: { spf: "FAIL", dkim: "NONE", dmarc: "NONE" },
      senderNote: "Hyphenated imposter domain parcel-alert.test does not match parcelalert.example.",
      email: {
        banner: "ParcelAlert Delivery Notice",
        fromName: "ParcelAlert Billing",
        fromEmail: "billing@parcel-alert.test",
        to: "you@example.test",
        callout: {
          tone: "urgent",
          label: "Parcel #PA-88412",
          text: "$1.99 fee due within 12 hours",
          clueId: "pa-fee",
        },
        bodyHtml: [
          'Your parcel is waiting at the local depot because of an unpaid customs adjustment.',
          'Please {{pa-fee:pay the $1.99 delivery fee within 12 hours}} or your package will be returned to the sender.',
          'Use the link below to enter your payment card and schedule redelivery.',
        ],
        cta: "Pay $1.99 delivery fee",
        visibleLink: "parcelalert.example/track",
        realLink: "https://parcel-alert.example.track-fee.test/pay",
        linkNote: "The real destination is track-fee.test — not parcelalert.example.",
        signature: "ParcelAlert Logistics · Automated notice",
      },
      page: {
        url: "https://parcel-alert.example.track-fee.test/pay",
        urlParts: {
          protocol: "https://",
          subdomain: "parcel-alert.example.",
          domain: "track-fee.test",
          path: "/pay",
        },
        title: "Pay delivery fee",
        copy: "Enter your full card details to release Parcel #PA-88412.",
        fields: [
          { label: "Card number", type: "text", placeholder: "4242 4242 4242 4242", dummyKey: "card_number", dummyVal: "[REDACTED_CARD]" },
          { label: "Expiry", type: "text", placeholder: "12/34", dummyKey: "expiry", dummyVal: "XX/XX" },
          { label: "CVC", type: "text", placeholder: "123", dummyKey: "cvc", dummyVal: "XXX" },
        ],
        button: "Pay $1.99",
        formAction: "https://pay.parcel-fee.test/charge",
        certIssuedTo: "track-fee.test",
        certIssuer: "DemoTrust DV CA (automated free cert)",
        certMatch: false,
      },
      clues: [
        { id: "pa-sender", stage: "email", polarity: "bad", label: "Hyphenated sender (parcel-alert.test)", detail: "Adding a hyphen is a common way to mimic official domains." },
        { id: "pa-fee", stage: "email", polarity: "bad", label: "Tiny $1.99 fee + 12-hour countdown", detail: "Small fees lower your guard so you type in your full card number." },
        { id: "pa-link", stage: "email", polarity: "bad", label: "Link hides track-fee.test", detail: "The real owner is track-fee.test, not parcelalert.example." },
        { id: "pa-url", stage: "page", polarity: "bad", label: "Registered domain is track-fee.test", detail: "The parcel-alert.example text is only a subdomain." },
        { id: "pa-form", stage: "page", polarity: "bad", label: "Card form posts to pay.parcel-fee.test", detail: "A delivery fee shouldn't submit card numbers to a third-party domain." },
      ],
      feedback: {
        correct: "Small fees and short countdowns are classic social engineering to steal your card details.",
        wrong: "Nothing real was sent. Look at the hyphenated domain, the $1.99 pressure tactic, and pay.parcel-fee.test.",
        advice: "Track packages directly from the store where you ordered or inside the official courier app.",
      },
    },
    {
      id: "cloudbox",
      brand: "CloudBox",
      monogram: "C",
      theme: "teal",
      kind: "legit",
      difficulty: "easy",
      trick: "Legitimate summary",
      inbox: {
        from: "CloudBox",
        email: "no-reply@cloudbox.example",
        subject: "Your weekly storage summary",
        preview: "You are using 4.2 GB of 15 GB. No action is needed...",
        time: "08:02",
      },
      senderDomain: "cloudbox.example",
      officialDomain: "cloudbox.example",
      replyTo: "no-reply@cloudbox.example",
      auth: { spf: "PASS", dkim: "PASS", dmarc: "PASS" },
      senderNote: "Exact match with cloudbox.example, and SPF/DKIM/DMARC all pass.",
      email: {
        banner: "CloudBox Weekly Digest",
        fromName: "CloudBox",
        fromEmail: "no-reply@cloudbox.example",
        to: "you@example.test",
        callout: {
          tone: "calm",
          label: "Storage usage",
          text: "4.2 GB used of 15 GB (28%)",
          clueId: "cb-calm",
        },
        bodyHtml: [
          'Here is your regular weekly summary for your CloudBox workspace.',
          'You are currently using 4.2 GB of your 15 GB plan. {{cb-calm:No action is needed.}}',
          'If you ever want to review your files, you can open your dashboard in Settings.',
        ],
        cta: "Open CloudBox",
        visibleLink: "app.cloudbox.example/login",
        realLink: "https://app.cloudbox.example/login",
        linkNote: "Link text and real destination both point to the official cloudbox.example domain.",
        signature: "CloudBox Team · Sent from cloudbox.example",
      },
      page: {
        url: "https://app.cloudbox.example/login",
        urlParts: {
          protocol: "https://",
          subdomain: "app.",
          domain: "cloudbox.example",
          path: "/login",
        },
        title: "Sign in to CloudBox",
        copy: "Enter your email and password to view your storage dashboard.",
        fields: [
          { label: "Email", type: "text", placeholder: "you@example.test", dummyKey: "email", dummyVal: "you@example.test" },
          { label: "Password", type: "password", placeholder: "••••••••", dummyKey: "password", dummyVal: "[REDACTED_PASSWORD]" },
        ],
        button: "Sign in",
        formAction: "https://app.cloudbox.example/session",
        certIssuedTo: "app.cloudbox.example",
        certIssuer: "DemoTrust Verified CA",
        certMatch: true,
      },
      clues: [
        { id: "cb-sender", stage: "email", polarity: "good", label: "Exact official sender + SPF/DKIM/DMARC PASS", detail: "no-reply@cloudbox.example matches and passes authentication." },
        { id: "cb-calm", stage: "email", polarity: "good", label: "No urgency — “No action is needed”", detail: "Legitimate digests rarely threaten to lock your account." },
        { id: "cb-link", stage: "email", polarity: "good", label: "Link matches official app.cloudbox.example", detail: "Both the visible text and destination use cloudbox.example." },
        { id: "cb-url", stage: "page", polarity: "good", label: "Registered domain is cloudbox.example", detail: "app. is a normal subdomain on the official domain." },
        { id: "cb-form", stage: "page", polarity: "good", label: "Form submits to app.cloudbox.example/session", detail: "Credentials stay on the same verified official domain." },
      ],
      feedback: {
        correct: "This one is genuinely safe: matching domain, passing authentication, calm tone, and matching form target.",
        wrong: "False alarm! Over-reporting safe emails can make you miss real updates. Always check the domain before deciding.",
        advice: "Even for safe emails, typing the bookmark or opening the app directly is still the strongest habit.",
      },
    },
    {
      id: "campuspass",
      brand: "CampusPass",
      monogram: "CP",
      theme: "indigo",
      kind: "phishing",
      difficulty: "medium",
      trick: "Lookalike + double extension",
      inbox: {
        from: "CampusPass Bursar",
        email: "finance@campuspa5s.test",
        subject: "Overdue tuition balance — receipt attached",
        preview: "Review Tuition_Receipt.pdf.exe before Friday registration...",
        time: "13:42",
      },
      senderDomain: "campuspa5s.test",
      officialDomain: "campuspass.example",
      replyTo: "records-help@external-mail.test",
      auth: { spf: "FAIL", dkim: "FAIL", dmarc: "NONE" },
      senderNote: "Spot the digit '5' pretending to be 's' in campuspa5s.test — plus a mismatched Reply-To!",
      email: {
        banner: "CampusPass Student Finance",
        fromName: "CampusPass Bursar",
        fromEmail: "finance@campuspa5s.test",
        to: "you@example.test",
        callout: {
          tone: "urgent",
          label: "Registration hold",
          text: "Review the attached receipt immediately",
          clueId: "cp-attach",
        },
        attachment: {
          name: "Tuition_Receipt.pdf.exe",
          size: "418 KB",
          type: "Windows Executable (.exe disguised as .pdf)",
          clueId: "cp-attach",
          dangerNote: "Double extension alert! Even though it says .pdf in the middle, the real file extension is .exe — a runnable program, not a document.",
        },
        bodyHtml: [
          'Student account flagged for an unconfirmed lab fee.',
          'Please open the attached {{cp-attach:Tuition_Receipt.pdf.exe}} file right away or sign in below to stop a registration hold.',
          'If you have questions, {{cp-reply:just hit Reply}} to reach our finance desk.',
        ],
        cta: "Open student portal",
        visibleLink: "campuspass.example/billing",
        realLink: "https://portal.campuspa5s.test/billing",
        linkNote: "Lookalike domain: the second 's' was swapped with the number '5' (campuspa5s.test).",
        signature: "CampusPass Office of Student Accounts",
      },
      page: {
        url: "https://portal.campuspa5s.test/billing",
        urlParts: {
          protocol: "https://",
          subdomain: "portal.",
          domain: "campuspa5s.test",
          path: "/billing",
        },
        title: "CampusPass Sign In",
        copy: "Log in with your student ID and password to clear the hold.",
        fields: [
          { label: "Student Email", type: "text", placeholder: "student@example.test", dummyKey: "student_email", dummyVal: "student@example.test" },
          { label: "Password", type: "password", placeholder: "••••••••", dummyKey: "password", dummyVal: "[REDACTED_PASSWORD]" },
        ],
        button: "Sign in to portal",
        formAction: "https://harvest.campuspa5s.test/auth",
        certIssuedTo: "portal.campuspa5s.test",
        certIssuer: "DemoTrust DV CA (automated free cert)",
        certMatch: false,
      },
      clues: [
        { id: "cp-sender", stage: "email", polarity: "bad", label: "Typosquat domain (campuspa5s.test)", detail: "The number '5' replaces the letter 's' — classic lookalike trick." },
        { id: "cp-reply", stage: "email", polarity: "bad", label: "Reply-To redirects to external-mail.test", detail: "Replies go to an attacker's unrelated inbox." },
        { id: "cp-attach", stage: "email", polarity: "bad", label: "Double-extension file (.pdf.exe)", detail: "Tuition_Receipt.pdf.exe is an executable program disguised as a PDF." },
        { id: "cp-link", stage: "email", polarity: "bad", label: "Link goes to campuspa5s.test", detail: "Visible text says campuspass.example, real link has a '5'." },
        { id: "cp-url", stage: "page", polarity: "bad", label: "Registered domain has digit 5", detail: "Always read domains character by character for 0/o, 1/l, 5/s swaps." },
      ],
      feedback: {
        correct: "Sharp eye! Lookalike characters (5 vs s) and .pdf.exe attachments are huge red flags.",
        wrong: "That 's' was actually a '5' (campuspa5s.test), Reply-To went elsewhere, and .pdf.exe is an executable file!",
        advice: "Never run unexpected attachments with double extensions, and always inspect the exact letters in the domain.",
      },
    },
    {
      id: "pulsemail",
      brand: "PulseMail",
      monogram: "PM",
      theme: "sky",
      kind: "legit",
      difficulty: "medium",
      trick: "Real urgent alert",
      inbox: {
        from: "PulseMail Security",
        email: "security@pulsemail.example",
        subject: "New sign-in to your account from Lisbon",
        preview: "We noticed a sign-in on Chrome · macOS. Review if unfamiliar...",
        time: "16:08",
      },
      senderDomain: "pulsemail.example",
      officialDomain: "pulsemail.example",
      replyTo: "no-reply@pulsemail.example",
      auth: { spf: "PASS", dkim: "PASS", dmarc: "PASS" },
      senderNote: "Real official domain pulsemail.example with SPF, DKIM, and DMARC all passing.",
      email: {
        banner: "PulseMail Security Alert",
        fromName: "PulseMail Security",
        fromEmail: "security@pulsemail.example",
        to: "you@example.test",
        callout: {
          tone: "info",
          label: "Security notice",
          text: "Chrome on macOS · Lisbon, PT · Today 16:07",
          clueId: "pm-tone",
        },
        bodyHtml: [
          'A new device just signed in to your PulseMail account.',
          '{{pm-tone:If this was you, you can safely ignore this email.}} No account suspension or fee is required.',
          'If you do not recognize this sign-in, review your active sessions in Account Security.',
        ],
        cta: "Review active sessions",
        visibleLink: "auth.pulsemail.example/sessions",
        realLink: "https://auth.pulsemail.example/sessions",
        linkNote: "Link matches the exact official domain auth.pulsemail.example.",
        signature: "PulseMail Security · pulsemail.example",
      },
      page: {
        url: "https://auth.pulsemail.example/sessions",
        urlParts: {
          protocol: "https://",
          subdomain: "auth.",
          domain: "pulsemail.example",
          path: "/sessions",
        },
        title: "Confirm your identity",
        copy: "Sign in to view and sign out of active devices.",
        fields: [
          { label: "Email", type: "text", placeholder: "you@example.test", dummyKey: "email", dummyVal: "you@example.test" },
          { label: "Password", type: "password", placeholder: "••••••••", dummyKey: "password", dummyVal: "[REDACTED_PASSWORD]" },
        ],
        button: "View sessions",
        formAction: "https://auth.pulsemail.example/sessions/verify",
        certIssuedTo: "auth.pulsemail.example",
        certIssuer: "DemoTrust Verified CA",
        certMatch: true,
      },
      clues: [
        { id: "pm-sender", stage: "email", polarity: "good", label: "Official sender + SPF/DKIM/DMARC PASS", detail: "security@pulsemail.example matches and passes all checks." },
        { id: "pm-tone", stage: "email", polarity: "good", label: "Calm reassurance: “If this was you, ignore it”", detail: "Real security alerts inform you without threatening instant lockouts." },
        { id: "pm-link", stage: "email", polarity: "good", label: "Link goes to auth.pulsemail.example", detail: "Exact domain match with no decoy subdomains or typos." },
        { id: "pm-url", stage: "page", polarity: "good", label: "Registered domain is pulsemail.example", detail: "Verified certificate issued directly to auth.pulsemail.example." },
        { id: "pm-form", stage: "page", polarity: "good", label: "Form submits to pulsemail.example", detail: "Same domain, same company — no external data collector." },
      ],
      feedback: {
        correct: "Great judgment! Not every security alert is phishing. Verifying the domain and headers lets you tell real from fake.",
        wrong: "Surprise! This was a REAL security alert. Urgency alone isn't proof — always verify the domain, headers, and form target.",
        advice: "When a real security alert sounds scary, don't panic-report it — check the domain or open the app directly to verify.",
      },
    },
    {
      id: "streamly",
      brand: "Streamly",
      monogram: "S",
      theme: "plum",
      kind: "phishing",
      difficulty: "hard",
      trick: "Brand hidden in path",
      inbox: {
        from: "Streamly Rewards",
        email: "rewards@streamly-perk.test",
        subject: "Claim 3 free months of Student Plus",
        preview: "Your annual perk expires tonight. Activate now...",
        time: "19:55",
      },
      senderDomain: "streamly-perk.test",
      officialDomain: "streamly.example",
      replyTo: "noreply@billing-check.test",
      auth: { spf: "PASS", dkim: "NONE", dmarc: "NONE" },
      senderNote: "Careful! SPF says PASS — because the attacker owns streamly-perk.test! SPF only checks the sender's own domain, NOT whether it's the real Streamly.",
      email: {
        banner: "Streamly Student Perks",
        fromName: "Streamly Rewards",
        fromEmail: "rewards@streamly-perk.test",
        to: "you@example.test",
        callout: {
          tone: "urgent",
          label: "Bonus perk",
          text: "3 free months expires at midnight!",
          clueId: "st-bait",
        },
        bodyHtml: [
          'Congrats! Your student email was selected for {{st-bait:3 free months of Streamly Plus (expires tonight)}}.',
          'Sign in through our partner link to lock in your reward before midnight.',
          'Notice the link contains <code>streamly.example</code> — look closer at where it actually sits in the URL!',
        ],
        cta: "Claim 3 free months",
        visibleLink: "streamly.example/rewards",
        realLink: "https://billing-check.test/streamly.example/claim",
        linkNote: "Sneaky trick! streamly.example is inside the PATH (after the first single slash). The real owner is billing-check.test!",
        signature: "Streamly Rewards Team",
      },
      page: {
        url: "https://billing-check.test/streamly.example/claim",
        urlParts: {
          protocol: "https://",
          subdomain: "",
          domain: "billing-check.test",
          path: "/streamly.example/claim",
        },
        title: "Claim your Student Plus",
        copy: "Sign in with your Streamly account to activate 3 free months.",
        fields: [
          { label: "Email", type: "text", placeholder: "you@example.test", dummyKey: "email", dummyVal: "you@example.test" },
          { label: "Password", type: "password", placeholder: "••••••••", dummyKey: "password", dummyVal: "[REDACTED_PASSWORD]" },
        ],
        button: "Activate reward",
        formAction: "https://api.perk-drop.test/steal-session",
        certIssuedTo: "billing-check.test",
        certIssuer: "DemoTrust DV CA (automated free cert)",
        certMatch: false,
      },
      clues: [
        { id: "st-sender", stage: "email", polarity: "bad", label: "SPF PASS on fake domain (streamly-perk.test)", detail: "Attackers can pass SPF on domains they bought — always check WHO owns it!" },
        { id: "st-bait", stage: "email", polarity: "bad", label: "Too-good-to-be-true reward + midnight limit", detail: "Free perks with tight deadlines exploit excitement instead of fear." },
        { id: "st-link", stage: "email", polarity: "bad", label: "Brand hidden in path (/streamly.example/claim)", detail: "Anything after the first single slash is just a folder name on billing-check.test." },
        { id: "st-url", stage: "page", polarity: "bad", label: "Real domain is billing-check.test", detail: "Read LEFT of the first single slash to find who actually owns the page." },
        { id: "st-form", stage: "page", polarity: "bad", label: "Form posts to api.perk-drop.test", detail: "It doesn't even submit to billing-check.test, let alone streamly.example." },
      ],
      feedback: {
        correct: "Master move! Putting the real brand inside the URL path AND passing SPF on a fake domain fools a lot of people.",
        wrong: "Tricky one! streamly.example was after the slash (just a folder name), and SPF PASS only meant the attacker authorized their own fake domain.",
        advice: "Always stop at the first single slash (/). Everything after it is controlled by the domain before it.",
      },
    },
  ];

  const LAB_PRESETS = [
    {
      id: "subdomain",
      name: "Subdomain decoy",
      protocol: "https://",
      subdomain: "novabank.example.",
      domain: "secure-login.test",
      path: "/verify",
      isFake: true,
      note: "Attackers put the real brand name in the subdomain so it looks familiar at first glance. The real owner is always right before the first single slash (/).",
    },
    {
      id: "typosquat",
      name: "Lookalike typo",
      protocol: "https://",
      subdomain: "login.",
      domain: "n0vabank.test",
      path: "/account",
      isFake: true,
      note: "Swapping 'o' for '0' (or 's' for '5', 'l' for '1') makes a totally different domain look almost identical.",
    },
    {
      id: "hyphen",
      name: "Hyphen imposter",
      protocol: "https://",
      subdomain: "",
      domain: "novabank-security.test",
      path: "/signin",
      isFake: true,
      note: "Adding words like '-security' or '-alerts' creates an unrelated domain anyone can register.",
    },
    {
      id: "path",
      name: "Brand in path",
      protocol: "https://",
      subdomain: "",
      domain: "billing-check.test",
      path: "/novabank.example/login",
      isFake: true,
      note: "Anything after the first single slash is just a folder name on billing-check.test. Putting novabank.example there means nothing.",
    },
    {
      id: "legit",
      name: "Official site",
      protocol: "https://",
      subdomain: "app.",
      domain: "novabank.example",
      path: "/login",
      isFake: false,
      note: "Here novabank.example sits directly before the first single slash, and HTTPS encrypts the connection. This is the real owner.",
    },
  ];

  const SPOT_QUIZ = [
    {
      url: "https://novabank.example.verify-session.test/login",
      options: ["novabank.example", "verify-session.test", "login"],
      answer: "verify-session.test",
      explain: "Look right before the first single slash (/). Everything before verify-session.test is just a subdomain decoy.",
    },
    {
      url: "https://cdn-assets.test/cloudbox.example/files/share",
      options: ["cloudbox.example", "cdn-assets.test", "files/share"],
      answer: "cdn-assets.test",
      explain: "cloudbox.example is in the path (after the slash). Only cdn-assets.test owns this address.",
    },
    {
      url: "https://auth.pulsemail.example/sessions",
      options: ["auth.pulsemail", "pulsemail.example", "sessions"],
      answer: "pulsemail.example",
      explain: "Right before the slash is pulsemail.example, with a normal subdomain auth. — this is official!",
    },
    {
      url: "https://parcelalert.example.delivery-pay.test/pay?item=99",
      options: ["parcelalert.example", "delivery-pay.test", "item=99"],
      answer: "delivery-pay.test",
      explain: "Even with a long chain of dots, the last two parts before the single slash decide the real owner: delivery-pay.test.",
    },
    {
      url: "https://portal.campuspa5s.test/billing",
      options: ["campuspass.example", "campuspa5s.test", "portal.campus"],
      answer: "campuspa5s.test",
      explain: "Watch the characters! That's a number '5' instead of an 's', owned by campuspa5s.test.",
    },
  ];

  const app = document.getElementById("app");
  const modalRoot = document.getElementById("modal-root");
  const tooltipEl = document.getElementById("link-tooltip");
  const toastRoot = document.getElementById("toast-root");

  let store = loadStore();
  let audioCtx = null;

  let state = {
    screen: "home",
    folder: "all",
    order: SCENARIOS.map(function (_, i) { return i; }),
    scenarioIndex: null,
    results: {}, // { id: { correct, verdict, cluesFound: [], xpEarned, safeMove } }
    foundClues: {}, // { id: true } for current scenario
    streak: 0,
    maxStreak: 0,
    openedBrowser: false,
    inspectSender: false,
    inspectLink: false,
    inspectHeaders: false,
    inspectAttach: false,
    inspectUrl: false,
    inspectCert: false,
    inspectForm: false,
    xrayBody: false,
    modal: false,
    heroDemoFake: true,
    heroDemoCaption: "Click any colored chunk above to inspect how a URL works.",
    lab: {
      presetId: "subdomain",
      https: true,
      decoySub: true,
      fakeDomain: true,
      fakeDomainName: "secure-login.test",
      brandInPath: false,
      segmentNote: "Click any part of the URL bar above to decode it.",
      quizIndex: 0,
      quizChoice: null,
      quizScore: 0,
    },
    checklistChecked: {},
  };

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        return {
          bestScore: Number(data.bestScore) || 0,
          bestXp: Number(data.bestXp) || 0,
          plays: Number(data.plays) || 0,
          sound: data.sound !== false,
        };
      }
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const data = JSON.parse(legacy);
        return {
          bestScore: Number(data.bestScore) || 0,
          bestXp: 0,
          plays: Number(data.plays) || 0,
          sound: true,
        };
      }
    } catch (err) { /* ignore */ }
    return { bestScore: 0, bestXp: 0, plays: 0, sound: true };
  }

  function saveStore() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch (err) { /* private mode */ }
  }

  function playTone(kind) {
    if (!store.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (kind === "clue") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(587, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (kind === "ok") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523, now);
        osc.frequency.setValueAtTime(659, now + 0.08);
        osc.frequency.setValueAtTime(784, now + 0.16);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (kind === "bad") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.22);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.27);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(420, now);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    } catch (err) { /* ignore audio errors */ }
  }

  function showToast(text, tone) {
    if (!toastRoot) return;
    while (toastRoot.children.length >= 1) {
      toastRoot.removeChild(toastRoot.firstChild);
    }
    const el = document.createElement("div");
    el.className = "toast" + (tone ? " is-" + tone : "");
    el.textContent = text;
    toastRoot.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) {
        el.style.opacity = "0";
        el.style.transition = "opacity 0.2s ease";
        window.setTimeout(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 220);
      }
    }, 1800);
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.hidden = true;
  }

  function showTooltip(url) {
    if (!tooltipEl) return;
    tooltipEl.innerHTML = "<span>Real link</span>" + escapeHtml(url);
    tooltipEl.hidden = false;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function currentScenario() {
    return SCENARIOS[state.scenarioIndex];
  }

  function resetInspect() {
    state.inspectSender = false;
    state.inspectLink = false;
    state.inspectHeaders = false;
    state.inspectAttach = false;
    state.inspectUrl = false;
    state.inspectCert = false;
    state.inspectForm = false;
    state.xrayBody = false;
    state.openedBrowser = false;
    state.foundClues = {};
  }

  function discoverClue(clueId) {
    const sc = currentScenario();
    if (!sc || state.foundClues[clueId]) return;
    const clue = sc.clues.find(function (c) { return c.id === clueId; });
    if (!clue) return;
    state.foundClues[clueId] = true;
    playTone("clue");
    showToast("Clue logged: " + clue.label, clue.polarity === "bad" ? "bad" : "good");
  }

  function findClueByPrefix(stage, keyword) {
    const sc = currentScenario();
    if (!sc) return null;
    const found = sc.clues.find(function (c) {
      return c.id.endsWith("-" + keyword) || (c.stage === stage && c.id.includes(keyword));
    });
    return found ? found.id : null;
  }

  function correctCount() {
    return Object.values(state.results).filter(function (r) { return r.correct; }).length;
  }

  function totalXp() {
    return Object.values(state.results).reduce(function (sum, r) { return sum + (r.xpEarned || 0); }, 0);
  }

  function totalCluesFound() {
    return Object.values(state.results).reduce(function (sum, r) { return sum + (r.cluesFound ? r.cluesFound.length : 0); }, 0);
  }

  function totalPossibleClues() {
    return SCENARIOS.reduce(function (sum, s) { return sum + s.clues.length; }, 0);
  }

  function allDone() {
    return Object.keys(state.results).length === SCENARIOS.length;
  }

  function rankFor(score, total) {
    const ratio = score / total;
    if (ratio === 1) return { title: "Master Phish Hunter", icon: "🛡" };
    if (ratio >= 0.83) return { title: "Signal Analyst", icon: "🔍" };
    if (ratio >= 0.6) return { title: "Inbox Scout", icon: "🧭" };
    return { title: "Rookie Sleuth", icon: "🕵" };
  }

  function iconLock() {
    return (
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="5" y="11" width="14" height="10" rx="2"></rect>' +
      '<path d="M8 11V7a4 4 0 0 1 8 0v4"></path>' +
      "</svg>"
    );
  }

  function iconUnlock() {
    return (
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="5" y="11" width="14" height="10" rx="2"></rect>' +
      '<path d="M8 11V7a4 4 0 0 1 7.6-1.6"></path>' +
      "</svg>"
    );
  }

  function updateChrome() {
    const bestEl = document.getElementById("best-score");
    if (bestEl) {
      if (store.bestScore > 0) {
        bestEl.hidden = false;
        bestEl.textContent = "Best " + store.bestScore + "/" + SCENARIOS.length + (store.bestXp ? " · " + store.bestXp + " XP" : "");
      } else {
        bestEl.hidden = true;
      }
    }

    const unreadEl = document.getElementById("nav-unread");
    if (unreadEl) {
      const remaining = SCENARIOS.length - Object.keys(state.results).length;
      if (remaining > 0) {
        unreadEl.hidden = false;
        unreadEl.textContent = String(remaining);
      } else {
        unreadEl.hidden = true;
      }
    }

    document.querySelectorAll(".nav-pill[data-nav]").forEach(function (btn) {
      const nav = btn.dataset.nav;
      const active = (nav === "lab" && state.screen === "lab") ||
        (nav === "inbox" && ["inbox", "email", "browser", "feedback", "summary"].includes(state.screen));
      btn.classList.toggle("is-active", active);
    });

    const soundBtn = document.getElementById("sound-toggle");
    if (soundBtn) {
      soundBtn.classList.toggle("is-muted", !store.sound);
      soundBtn.setAttribute("aria-pressed", String(store.sound));
      soundBtn.title = store.sound ? "Sound effects: ON" : "Sound effects: OFF";
    }
  }

  function render() {
    updateChrome();
    hideTooltip();
    if (toastRoot && (state.screen === "summary" || state.screen === "home" || state.screen === "inbox" || state.screen === "lab")) {
      toastRoot.innerHTML = "";
    }

    let html = "";
    if (state.screen === "home") html = renderHome();
    else if (state.screen === "inbox") html = renderInbox();
    else if (state.screen === "email") html = renderEmail();
    else if (state.screen === "browser") html = renderBrowser();
    else if (state.screen === "feedback") html = renderFeedback();
    else if (state.screen === "summary") html = renderSummary();
    else if (state.screen === "lab") html = renderLab();

    app.innerHTML = '<div class="screen-enter">' + html + "</div>";
    renderModal();
  }

  function renderKeepScroll() {
    const y = window.scrollY;
    updateChrome();
    if (state.screen === "home") app.innerHTML = renderHome();
    else if (state.screen === "inbox") app.innerHTML = renderInbox();
    else if (state.screen === "email") app.innerHTML = renderEmail();
    else if (state.screen === "browser") app.innerHTML = renderBrowser();
    else if (state.screen === "lab") app.innerHTML = renderLab();
    renderModal();
    window.scrollTo(0, y);
  }

  /* HOME */

  function renderHome() {
    const isFake = state.heroDemoFake;
    const demoSub = isFake ? "novabank.example." : "app.";
    const demoDomain = isFake ? "secure-login.test" : "novabank.example";
    const demoDomainClass = isFake ? "url-seg seg-domain" : "url-seg seg-domain is-safe";

    return (
      '<section class="home-hero">' +
        '<div>' +
          '<div class="eyebrow">Hack Club Explorable · Cybersecurity</div>' +
          "<h1>Can You Spot<br>the Phish?</h1>" +
          '<p class="lead">The email is the bait. The page is the hook. Inspect both before you trust a padlock.</p>' +
          '<p class="intro">Investigate <strong>6 realistic emails</strong> — from urgent bank warnings and lookalike typos to a <em>real</em> security alert — flag the clues inside each message, follow links into a safe browser sandbox, and experiment in the interactive <strong>URL Lab</strong>.</p>' +
          '<div class="hero-actions">' +
            '<button type="button" class="btn btn-primary" data-action="start">Open the inbox (6 cases)</button>' +
            '<button type="button" class="btn btn-dark" data-action="open-lab">Try the URL Lab</button>' +
          "</div>" +
          '<div class="hero-meta">' +
            "<span>🛡 100% simulated</span>" +
            "<span>🔍 Interactive clue hunting</span>" +
            "<span>🧪 Live URL X-Ray</span>" +
          "</div>" +
        "</div>" +
        '<div class="hero-demo" aria-label="Interactive URL preview">' +
          '<div class="demo-top">' +
            "<span>Try it right now</span>" +
            '<span class="demo-pill">' + (isFake ? "FAKE SITE" : "OFFICIAL SITE") + "</span>" +
          "</div>" +
          '<div class="demo-url-box">' +
            '<span class="demo-lock" title="Both have HTTPS!">' + iconLock() + "</span>" +
            '<button type="button" class="url-seg seg-proto" data-demo-seg="proto">https://</button>' +
            '<button type="button" class="url-seg seg-sub" data-demo-seg="sub">' + demoSub + "</button>" +
            '<button type="button" class="' + demoDomainClass + '" data-demo-seg="domain">' + demoDomain + "</button>" +
            '<button type="button" class="url-seg seg-path" data-demo-seg="path">/login</button>' +
          "</div>" +
          '<p class="demo-caption">' + state.heroDemoCaption + "</p>" +
          '<div class="demo-toggle-row">' +
            '<button type="button" class="demo-toggle' + (isFake ? " is-active" : "") + '" data-action="hero-fake">Fake (subdomain trick)</button>' +
            '<button type="button" class="demo-toggle' + (!isFake ? " is-active" : "") + '" data-action="hero-real">Real (official domain)</button>' +
          "</div>" +
        "</div>" +
      "</section>" +
      '<section class="home-steps">' +
        '<article class="step-card"><span class="step-num">1</span><h2>Hunt clues in the email</h2><p>Hover links to preview real destinations, inspect SPF/DKIM/DMARC headers, and click suspicious or reassuring lines to pin evidence.</p></article>' +
        '<article class="step-card"><span class="step-num">2</span><h2>X-Ray the login page</h2><p>Decode the URL right inside the address bar, open the padlock certificate popover, and trace where the form actually sends data.</p></article>' +
        '<article class="step-card"><span class="step-num">3</span><h2>Experiment in the URL Lab</h2><p>Toggle HTTPS, decoy subdomains, and misleading paths yourself — then beat the quick domain-owner quiz.</p></article>' +
      "</section>" +
      '<div class="home-note"><strong>Core rule:</strong> A padlock (HTTPS) only proves the connection is encrypted. <u>The registered domain right before the first single slash</u> proves who owns the site.</div>'
    );
  }

  /* INBOX */

  function renderInbox() {
    const doneCount = Object.keys(state.results).length;
    const pct = Math.round((doneCount / SCENARIOS.length) * 100);
    const sc = correctCount();
    const xp = totalXp();

    const filtered = state.order.map(function (idx) {
      return { idx: idx, scenario: SCENARIOS[idx] };
    }).filter(function (item) {
      const r = state.results[item.scenario.id];
      if (state.folder === "unread") return !r;
      if (state.folder === "phishing") return r && r.verdict === "phishing";
      if (state.folder === "safe") return r && r.verdict === "legit";
      return true;
    });

    const unreadCount = SCENARIOS.length - doneCount;
    const reportedCount = Object.values(state.results).filter(function (r) { return r.verdict === "phishing"; }).length;
    const safeCount = Object.values(state.results).filter(function (r) { return r.verdict === "legit"; }).length;

    const cards = filtered.length
      ? filtered.map(function (item) {
          const scenario = item.scenario;
          const result = state.results[scenario.id];
          const done = Boolean(result);
          const status = done
            ? '<span class="email-status ' + (result.correct ? "ok" : "bad") + '">' +
              (result.correct ? "Correct" : "Missed") + "</span>"
            : '<span class="email-status unread">Unread</span>';
          const clueMeta = done
            ? '<span class="email-mini-clues">Clues ' + result.cluesFound.length + "/" + scenario.clues.length + "</span>"
            : '<span class="email-mini-clues">' + scenario.clues.length + " clues</span>";

          return (
            '<button type="button" class="email-card' + (done ? " is-done" : " is-unread") + '" ' +
            'data-action="open-email" data-index="' + item.idx + '"' + (done ? " disabled" : "") + ">" +
              '<span class="email-avatar brand-' + scenario.theme + '">' + scenario.monogram + "</span>" +
              '<span class="email-main">' +
                '<span class="email-top">' +
                  '<span class="email-sender-wrap"><strong>' + escapeHtml(scenario.inbox.from) + '</strong>' +
                  '<span class="diff-tag diff-' + scenario.difficulty + '">' + scenario.difficulty + "</span></span>" +
                  '<span class="email-time">' + scenario.inbox.time + "</span>" +
                "</span>" +
                '<span class="email-subject">' + escapeHtml(scenario.inbox.subject) + "</span>" +
                '<span class="email-preview">' + escapeHtml(scenario.inbox.preview) + "</span>" +
              "</span>" +
              '<span class="email-right">' + status + clueMeta + "</span>" +
            "</button>"
          );
        }).join("")
      : '<div class="inbox-empty">No messages in this folder yet. Switch back to <strong>All Mail</strong> to continue investigating.</div>';

    return (
      '<div class="view-head">' +
        '<div class="view-head-row">' +
          "<div>" +
            '<div class="eyebrow">Detective Inbox</div>' +
            "<h1>Investigate all 6 messages</h1>" +
            '<p class="lead">Watch out — some are clever phishing traps, and <strong>not every urgent email is fake</strong>.</p>' +
          "</div>" +
          (allDone()
            ? '<button type="button" class="btn btn-primary" data-action="see-results">View Final Report →</button>'
            : '<button type="button" class="btn btn-ghost" data-action="shuffle-run">Shuffle &amp; Restart</button>') +
        "</div>" +
      "</div>" +
      '<div class="mail-app">' +
        '<aside class="mail-sidebar">' +
          '<div class="sidebar-score">' +
            '<div class="sidebar-score-label">Case Progress</div>' +
            '<div class="sidebar-score-val">' + doneCount + "/" + SCENARIOS.length + " <small>" + xp + " XP</small></div>" +
            '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="sidebar-stats"><span>Accuracy: ' + (doneCount ? Math.round((sc / doneCount) * 100) : 0) + '%</span><span>Streak: ' + state.streak + "</span></div>" +
          "</div>" +
          '<div class="folder-list" role="tablist" aria-label="Mailbox folders">' +
            folderBtn("all", "All Mail", SCENARIOS.length) +
            folderBtn("unread", "Unread", unreadCount) +
            folderBtn("phishing", "Reported", reportedCount) +
            folderBtn("safe", "Marked Safe", safeCount) +
          "</div>" +
          '<div class="sidebar-tip"><strong>Pro Tip</strong>Hover over buttons inside an email to preview the real link before opening it.</div>' +
        "</aside>" +
        '<div class="mail-list-pane">' +
          '<div class="mail-list-bar">' +
            "<span>Showing <strong>" + filtered.length + "</strong> message" + (filtered.length === 1 ? "" : "s") + "</span>" +
            "<span>Sorted: Easy → Hard</span>" +
          "</div>" +
          '<div class="inbox">' + cards + "</div>" +
        "</div>" +
      "</div>" +
      (allDone()
        ? '<div class="inbox-footer"><button type="button" class="btn btn-primary" data-action="see-results">See Full Case Report</button><button type="button" class="btn btn-dark" data-action="open-lab">Practice in URL Lab</button></div>'
        : "")
    );
  }

  function folderBtn(id, label, count) {
    return (
      '<button type="button" class="folder-btn' + (state.folder === id ? " is-active" : "") + '" data-action="set-folder" data-folder="' + id + '">' +
        '<span class="folder-btn-left">' + label + '</span>' +
        '<span class="folder-count">' + count + "</span>" +
      "</button>"
    );
  }

  /* SHARED INVESTIGATION BAR & EVIDENCE BOARD */

  function renderCaseBar(stage) {
    const scenario = currentScenario();
    const foundCount = scenario.clues.filter(function (c) { return state.foundClues[c.id]; }).length;
    const dots = scenario.clues.map(function (c) {
      const found = Boolean(state.foundClues[c.id]);
      const cls = found ? " is-found " + (c.polarity === "bad" ? "is-bad" : "is-good") : "";
      return '<span class="evidence-dot' + cls + '" title="' + (found ? escapeHtml(c.label) : "Unfound clue") + '"></span>';
    }).join("");

    return (
      '<div class="case-bar">' +
        '<div class="case-stages">' +
          '<button type="button" class="stage-pill' + (stage === "email" ? " is-active" : " is-done") + '" data-action="back-email">1. Email (Bait)</button>' +
          '<span class="stage-arrow">→</span>' +
          '<button type="button" class="stage-pill' + (stage === "browser" ? " is-active" : (state.openedBrowser ? " is-done" : "")) + '" data-action="open-link">2. Page (Hook)</button>' +
          '<span class="stage-arrow">→</span>' +
          '<span class="stage-pill">3. Verdict</span>' +
        "</div>" +
        '<div class="evidence-meter">' +
          "<span>Clues: " + foundCount + "/" + scenario.clues.length + "</span>" +
          '<span class="evidence-dots">' + dots + "</span>" +
        "</div>" +
      "</div>"
    );
  }

  function renderEvidenceBoard(stage) {
    const scenario = currentScenario();
    const chips = scenario.clues.map(function (c) {
      const found = Boolean(state.foundClues[c.id]);
      const cls = found ? (c.polarity === "bad" ? "found-bad" : "found-good") : "";
      const icon = found ? (c.polarity === "bad" ? "!" : "✓") : "?";
      return (
        '<div class="clue-chip ' + cls + '">' +
          '<span class="clue-chip-icon">' + icon + "</span>" +
          "<span>" + (found ? escapeHtml(c.label) : "Inspect " + (c.stage === "email" ? "the email" : "the page") + " to uncover") + "</span>" +
        "</div>"
      );
    }).join("");

    const hint = stage === "email"
      ? "You can report right from the email (+25 XP safe-move bonus!) or safely inspect the page first."
      : "Make your final call once you've checked the domain and form.";

    return (
      '<aside class="evidence-board">' +
        '<h3><span>Evidence Board</span><span>' + scenario.brand + "</span></h3>" +
        '<p class="evidence-board-sub">Use the forensic tools or click lines in the message to pin clues.</p>' +
        '<div class="clue-chip-list">' + chips + "</div>" +
        '<div class="board-decision">' +
          '<button type="button" class="btn btn-danger" data-action="report-phishing">Report phishing</button>' +
          '<button type="button" class="btn btn-success" data-action="this-is-safe">This is safe</button>' +
        "</div>" +
        '<p class="board-hint">' + hint + "</p>" +
      "</aside>"
    );
  }

  /* EMAIL */

  function renderBodyText(text) {
    // Convert {{clueId:label}} into interactive clue hotspots
    return text.replace(/\{\{([^:}]+):([^}]+)\}\}/g, function (_, id, label) {
      const sc = currentScenario();
      const clue = sc.clues.find(function (c) { return c.id === id; });
      const found = Boolean(state.foundClues[id]);
      const cls = found ? (clue && clue.polarity === "good" ? " is-flagged-good" : " is-flagged-bad") : "";
      return '<button type="button" class="clue-hotspot' + cls + '" data-clue="' + escapeHtml(id) + '" title="Click to flag this clue">' + label + "</button>";
    });
  }

  function renderEmail() {
    const scenario = currentScenario();
    const em = scenario.email;
    const match = scenario.senderDomain === scenario.officialDomain;
    const replyMatch = scenario.replyTo.endsWith("@" + scenario.officialDomain);

    const senderPanel = state.inspectSender
      ? '<div class="inspect-panel sender-panel">' +
          '<div class="panel-title"><span>Sender Check</span><span class="match-pill ' + (match ? "match-ok" : "match-bad") + '">' + (match ? "Matches Official" : "Domain Mismatch") + "</span></div>" +
          '<dl class="kv">' +
            "<dt>From</dt><dd class=\"mono\">" + escapeHtml(em.fromEmail) + "</dd>" +
            "<dt>Reply-To</dt><dd class=\"mono\">" + escapeHtml(scenario.replyTo) + (replyMatch ? "" : " ⚠") + "</dd>" +
            "<dt>Sender domain</dt><dd class=\"mono\">" + escapeHtml(scenario.senderDomain) + "</dd>" +
            "<dt>Official domain</dt><dd class=\"mono\">" + escapeHtml(scenario.officialDomain) + "</dd>" +
          "</dl>" +
          '<div class="auth-badges">' +
            authBadge("SPF", scenario.auth.spf) +
            authBadge("DKIM", scenario.auth.dkim) +
            authBadge("DMARC", scenario.auth.dmarc) +
          "</div>" +
          '<p class="panel-note" style="margin-top:8px">' + escapeHtml(scenario.senderNote) + "</p>" +
        "</div>"
      : "";

    const linkPanel = state.inspectLink
      ? '<div class="inspect-panel link-panel">' +
          '<div class="panel-title"><span>Link Inspection</span><span class="match-pill ' + (match ? "match-ok" : "match-bad") + '">' + (em.realLink.includes(scenario.officialDomain) && match ? "Official" : "Misleading") + "</span></div>" +
          '<dl class="kv">' +
            "<dt>Visible text</dt><dd class=\"mono\">" + escapeHtml(em.visibleLink) + "</dd>" +
            "<dt>Real href</dt><dd class=\"mono\">" + escapeHtml(em.realLink) + "</dd>" +
          "</dl>" +
          '<p class="panel-note">' + escapeHtml(em.linkNote) + "</p>" +
        "</div>"
      : "";

    const headerPanel = state.inspectHeaders
      ? '<div class="inspect-panel is-dark">' +
          '<div class="panel-title"><span>Raw Email Headers</span></div>' +
          '<div class="raw-headers">' +
            '<span class="hl-key">From:</span> ' + escapeHtml(em.fromName) + " &lt;" + escapeHtml(em.fromEmail) + "&gt;\n" +
            '<span class="hl-key">Reply-To:</span> ' + (replyMatch ? escapeHtml(scenario.replyTo) : '<span class="hl-fail">' + escapeHtml(scenario.replyTo) + "</span>") + "\n" +
            '<span class="hl-key">Return-Path:</span> &lt;bounce@' + escapeHtml(scenario.senderDomain) + "&gt;\n" +
            '<span class="hl-key">Authentication-Results:</span>\n' +
            "  spf=" + colorAuth(scenario.auth.spf) + " smtp.mailfrom=" + escapeHtml(scenario.senderDomain) + ";\n" +
            "  dkim=" + colorAuth(scenario.auth.dkim) + ";\n" +
            "  dmarc=" + colorAuth(scenario.auth.dmarc) + "\n" +
            '<span class="hl-key">X-Expected-Brand-Domain:</span> ' + escapeHtml(scenario.officialDomain) +
          "</div>" +
          '<p class="panel-note">Tip: Even if SPF says PASS, check which domain it passed for — attackers can set up SPF on their own fake domains.</p>' +
        "</div>"
      : "";

    const attachPanel = (state.inspectAttach && em.attachment)
      ? '<div class="inspect-panel attach-panel">' +
          '<div class="panel-title"><span>Attachment Inspection (Never Opened)</span><span class="match-pill match-bad">Danger</span></div>' +
          '<dl class="kv">' +
            "<dt>Filename</dt><dd class=\"mono\">" + escapeHtml(em.attachment.name) + "</dd>" +
            "<dt>Real file type</dt><dd>" + escapeHtml(em.attachment.type) + "</dd>" +
            "<dt>Size</dt><dd>" + escapeHtml(em.attachment.size) + "</dd>" +
          "</dl>" +
          '<p class="panel-note">' + escapeHtml(em.attachment.dangerNote) + "</p>" +
        "</div>"
      : "";

    const calloutHtml = em.callout
      ? '<div class="email-callout-box is-' + em.callout.tone + '">' +
          "<strong>" + escapeHtml(em.callout.label) + "</strong>" +
          "<span>" + escapeHtml(em.callout.text) + "</span>" +
        "</div>"
      : "";

    const attachHtml = em.attachment
      ? '<button type="button" class="attachment-chip' + (state.foundClues[em.attachment.clueId] ? " is-flagged-bad" : "") + '" data-action="inspect-attach">' +
          "<span>📎</span>" +
          '<span class="mono">' + escapeHtml(em.attachment.name) + "</span>" +
          '<span class="muted">(' + escapeHtml(em.attachment.size) + " · Click to inspect safely)</span>" +
        "</button>"
      : "";

    return (
      '<button type="button" class="back-link" data-action="back-inbox">← Back to Inbox</button>' +
      renderCaseBar("email") +
      '<div class="investigate-grid">' +
        '<article class="email-shell brand-' + scenario.theme + (state.xrayBody ? " clue-xray" : "") + '">' +
          '<div class="email-toolbar">' +
            '<span class="toolbar-title">Mail Client · ' + scenario.brand + '</span>' +
            '<button type="button" class="btn btn-small' + (state.xrayBody ? " active" : "") + '" data-action="toggle-xray-body">' +
              (state.xrayBody ? "Hints: ON" : "Highlight hints") +
            "</button>" +
          "</div>" +
          '<div class="email-head">' +
            '<h1 class="email-subject-line">' + escapeHtml(scenario.inbox.subject) + "</h1>" +
            '<div class="email-sender-row">' +
              '<span class="email-avatar brand-' + scenario.theme + '">' + scenario.monogram + "</span>" +
              '<div class="email-from-info">' +
                '<div class="email-from-line">' +
                  "<strong>" + escapeHtml(em.fromName) + "</strong>" +
                  '<button type="button" class="inspectable-inline" data-action="inspect-sender" title="Click to inspect sender">' +
                    "&lt;" + escapeHtml(em.fromEmail) + "&gt;" +
                  "</button>" +
                "</div>" +
                '<div class="email-meta-line">To: ' + escapeHtml(em.to) + " · " + scenario.inbox.time + " · Official brand domain: <code>" + escapeHtml(scenario.officialDomain) + "</code></div>" +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="email-banner"><span class="email-banner-mark">' + scenario.monogram + "</span><span>" + escapeHtml(em.banner) + "</span></div>" +
          '<div class="email-body">' +
            calloutHtml +
            em.bodyHtml.map(function (p) { return "<p>" + renderBodyText(p) + "</p>"; }).join("") +
            attachHtml +
            '<div class="email-cta-wrap">' +
              '<button type="button" class="email-cta" data-action="open-link" data-preview-url="' + escapeHtml(em.realLink) + '">' + escapeHtml(em.cta) + " →</button>" +
            "</div>" +
            '<p class="email-link-hint">Hover button to preview real URL · Visible text: <span class="mono">' + escapeHtml(em.visibleLink) + "</span></p>" +
            '<div class="email-sig">' + escapeHtml(em.signature) + "</div>" +
          "</div>" +
          '<div class="inspect-row">' +
            '<button type="button" class="btn btn-small' + (state.inspectSender ? " active" : "") + '" data-action="inspect-sender">Inspect sender</button>' +
            '<button type="button" class="btn btn-small' + (state.inspectLink ? " active" : "") + '" data-action="inspect-link">Inspect link</button>' +
            '<button type="button" class="btn btn-small' + (state.inspectHeaders ? " active" : "") + '" data-action="inspect-headers">Raw headers</button>' +
          "</div>" +
          senderPanel +
          linkPanel +
          headerPanel +
          attachPanel +
          '<div class="email-actions">' +
            '<button type="button" class="btn btn-primary" data-action="open-link" data-preview-url="' + escapeHtml(em.realLink) + '">Open link in sandbox →</button>' +
            '<span class="action-note">In real life, skip clicking and open the official app.</span>' +
          "</div>" +
        "</article>" +
        renderEvidenceBoard("email") +
      "</div>"
    );
  }

  function authBadge(name, val) {
    const cls = val === "PASS" ? "auth-pass" : (val === "FAIL" ? "auth-fail" : "auth-none");
    return '<span class="auth-badge ' + cls + '">' + name + ": " + val + "</span>";
  }

  function colorAuth(val) {
    if (val === "PASS") return '<span class="hl-pass">pass</span>';
    if (val === "FAIL") return '<span class="hl-fail">fail</span>';
    return '<span class="hl-warn">none</span>';
  }

  /* BROWSER SANDBOX */

  function renderBrowser() {
    const scenario = currentScenario();
    const page = scenario.page;
    const parts = page.urlParts;
    const isSafe = scenario.kind === "legit";

    const urlInner = state.inspectUrl
      ? '<span class="url-seg seg-proto">' + escapeHtml(parts.protocol) + "</span>" +
        (parts.subdomain ? '<span class="url-seg seg-sub">' + escapeHtml(parts.subdomain) + "</span>" : "") +
        '<span class="url-seg seg-domain' + (isSafe ? " is-safe" : "") + '">' + escapeHtml(parts.domain) + "</span>" +
        '<span class="url-seg seg-path' + (!isSafe && parts.path.includes(scenario.officialDomain) ? " is-trick" : "") + '">' + escapeHtml(parts.path) + "</span>"
      : escapeHtml(page.url);

    const certPopover = state.inspectCert
      ? '<div class="cert-popover" role="dialog" aria-label="Certificate details">' +
          '<div class="cert-popover-head">' +
            '<div class="cert-status-line">' + iconLock() + " Connection is encrypted (HTTPS)</div>" +
            '<button type="button" class="cert-close" data-action="inspect-cert" aria-label="Close certificate popover">✕</button>' +
          "</div>" +
          '<div class="cert-row">' +
            '<div class="cert-row-label">Certificate issued to</div>' +
            '<div class="mono"><strong>' + escapeHtml(page.certIssuedTo) + "</strong></div>" +
          "</div>" +
          '<div class="cert-row">' +
            '<div class="cert-row-label">Issued by</div>' +
            "<div>" + escapeHtml(page.certIssuer) + "</div>" +
          "</div>" +
          '<div class="cert-row ' + (page.certMatch ? "is-ok" : "is-warn") + '">' +
            '<div class="cert-row-label">Matches official ' + escapeHtml(scenario.officialDomain) + "?</div>" +
            "<div><strong>" + (page.certMatch ? "YES — Verified official domain" : "NO — Issued to a different site!") + "</strong></div>" +
          "</div>" +
          '<p class="panel-note">Anyone can get a free HTTPS padlock for a fake domain. Always read <strong>Issued to</strong>.</p>' +
        "</div>"
      : "";

    const urlPanel = state.inspectUrl
      ? '<div class="inspect-panel is-dark browser-panel url-panel">' +
          '<div class="panel-title"><span>URL Anatomy Breakdown</span></div>' +
          '<dl class="kv">' +
            "<dt>Protocol</dt><dd class=\"mono\">" + escapeHtml(parts.protocol) + " (encrypted tunnel only)</dd>" +
            "<dt>Subdomain</dt><dd class=\"mono\">" + (parts.subdomain ? escapeHtml(parts.subdomain) + " (decoy / prefix)" : "(none)") + "</dd>" +
            "<dt>Registered domain</dt><dd><span class=\"domain-highlight" + (isSafe ? " is-safe" : "") + "\">" + escapeHtml(parts.domain) + "</span> ← REAL OWNER</dd>" +
            "<dt>Path</dt><dd class=\"mono\">" + escapeHtml(parts.path) + " (just a folder on the owner's server)</dd>" +
          "</dl>" +
          '<p class="panel-note">Expected official domain for ' + escapeHtml(scenario.brand) + ": <code>" + escapeHtml(scenario.officialDomain) + "</code></p>" +
        "</div>"
      : "";

    const formPanel = state.inspectForm
      ? '<div class="inspect-panel is-dark browser-panel form-panel">' +
          '<div class="panel-title"><span>Form Action X-Ray (Where your data travels)</span></div>' +
          '<div class="data-flow">' +
            '<div class="flow-node"><span>Your browser input</span><strong>' + page.fields.map(function (f) { return escapeHtml(f.label); }).join(" + ") + "</strong></div>" +
            '<div class="flow-arrow ' + (isSafe ? "is-good" : "is-bad") + '">━━►</div>' +
            '<div class="flow-node ' + (isSafe ? "is-good" : "is-bad") + '"><span>POST destination</span><strong>' + escapeHtml(page.formAction) + "</strong></div>" +
          "</div>" +
          '<p class="panel-note">' + (isSafe
            ? "Good sign: this form submits directly to the official " + escapeHtml(scenario.officialDomain) + " domain."
            : "Red flag: this form posts your private input to an unrelated external server!") + "</p>" +
        "</div>"
      : "";

    const fields = page.fields.map(function (field) {
      return (
        '<label class="field">' +
          "<span>" + escapeHtml(field.label) + "</span>" +
          '<input type="' + field.type + '" placeholder="' + escapeHtml(field.placeholder) + '" autocomplete="off" spellcheck="false">' +
        "</label>"
      );
    }).join("");

    return (
      '<button type="button" class="back-link" data-action="back-email">← Back to Email</button>' +
      renderCaseBar("browser") +
      '<div class="investigate-grid">' +
        "<div>" +
          '<div class="browser">' +
            '<div class="browser-top">' +
              '<div class="browser-dots" aria-hidden="true"><span></span><span></span><span></span></div>' +
              '<div class="browser-address' + (state.inspectUrl ? " is-xray" : "") + '">' +
                '<button type="button" class="lock-btn" data-action="inspect-cert" aria-label="Inspect certificate" title="Click to inspect HTTPS certificate">' + iconLock() + "</button>" +
                '<span class="url-text" data-action="inspect-url" title="Click to X-Ray this URL">' + urlInner + "</span>" +
                '<button type="button" class="xray-chip' + (state.inspectUrl ? " is-active" : "") + '" data-action="inspect-url">X-Ray</button>' +
              "</div>" +
              certPopover +
            "</div>" +
            '<div class="browser-viewport brand-' + scenario.theme + '">' +
              '<div class="page-card">' +
                '<div class="page-brand"><span class="page-monogram">' + scenario.monogram + "</span><span>" + escapeHtml(scenario.brand) + "</span></div>" +
                "<h2>" + escapeHtml(page.title) + "</h2>" +
                '<p class="page-copy">' + escapeHtml(page.copy) + "</p>" +
                '<form id="fake-form" class="page-form" novalidate>' +
                  fields +
                  '<button type="submit" class="fake-submit">' + escapeHtml(page.button) + "</button>" +
                "</form>" +
                '<p class="page-note">Sandbox simulation — nothing you type is ever captured or sent.</p>' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="inspect-row browser-inspect">' +
            '<button type="button" class="btn btn-small' + (state.inspectUrl ? " active" : "") + '" data-action="inspect-url">Inspect URL</button>' +
            '<button type="button" class="btn btn-small' + (state.inspectCert ? " active" : "") + '" data-action="inspect-cert">Certificate</button>' +
            '<button type="button" class="btn btn-small' + (state.inspectForm ? " active" : "") + '" data-action="inspect-form">Inspect form</button>' +
          "</div>" +
          urlPanel +
          formPanel +
        "</div>" +
        renderEvidenceBoard("browser") +
      "</div>"
    );
  }

  /* FEEDBACK DEBRIEF */

  function renderFeedback() {
    const scenario = currentScenario();
    const result = state.results[scenario.id];
    const correct = result.correct;
    const isPhishing = scenario.kind === "phishing";
    const verdictLabel = isPhishing ? "Phishing" : "Legitimate";
    const title = correct
      ? (isPhishing ? "You caught the phish!" : "Correct — this one is legit.")
      : (isPhishing ? "You took the bait." : "False alarm.");
    const subtitle = correct ? scenario.feedback.correct : scenario.feedback.wrong;

    const xpChips = [
      result.correct ? '<span class="xp-chip">+100 XP Correct verdict</span>' : '<span class="xp-chip">+0 XP Verdict</span>',
      '<span class="xp-chip">+' + (result.cluesFound.length * 20) + " XP (" + result.cluesFound.length + "/" + scenario.clues.length + " clues)</span>",
    ];
    if (result.safeMove) xpChips.push('<span class="xp-chip is-bonus">+25 XP Safe-move bonus (didn\'t click!)</span>');
    if (result.streakBonus > 0) xpChips.push('<span class="xp-chip is-bonus">+' + result.streakBonus + " XP Streak bonus</span>");

    function renderSignalGroup(stage) {
      return scenario.clues.filter(function (c) { return c.stage === stage; }).map(function (c) {
        const caught = result.cluesFound.includes(c.id);
        return (
          "<li>" +
            "<div><strong>" + escapeHtml(c.label) + "</strong><br><span class=\"muted\">" + escapeHtml(c.detail) + "</span></div>" +
            '<span class="clue-badge ' + (caught ? "caught" : "missed") + '">' + (caught ? "Caught" : "Missed") + "</span>" +
          "</li>"
        );
      }).join("");
    }

    return (
      '<div class="feedback ' + (correct ? "is-correct" : "is-wrong") + '">' +
        '<div class="feedback-head">' +
          '<div class="feedback-icon">' + (correct ? "✓" : "✕") + "</div>" +
          "<div>" +
            '<div class="eyebrow">' + escapeHtml(scenario.brand) + " · " + verdictLabel + " · " + escapeHtml(scenario.trick) + "</div>" +
            "<h1>" + title + "</h1>" +
            '<p class="lead">' + escapeHtml(subtitle) + "</p>" +
            '<div class="xp-gain-row">' + xpChips.join("") + "</div>" +
          "</div>" +
        "</div>" +
        '<div class="chain-strip">' +
          '<div class="chain-step"><span>1. Email Sender (Bait)</span><strong>' + escapeHtml(scenario.email.fromEmail) + "</strong></div>" +
          '<div class="chain-sep">→</div>' +
          '<div class="chain-step"><span>2. Real Landing Domain</span><strong>' + escapeHtml(scenario.page.urlParts.domain) + "</strong></div>" +
          '<div class="chain-sep">→</div>' +
          '<div class="chain-step"><span>3. Form Sends Data To</span><strong>' + escapeHtml(scenario.page.formAction) + "</strong></div>" +
        "</div>" +
        '<div class="feedback-grid">' +
          '<section class="signal-card"><h2>Email clues</h2><ul class="signal-list">' + renderSignalGroup("email") + "</ul></section>" +
          '<section class="signal-card"><h2>Page clues</h2><ul class="signal-list">' + renderSignalGroup("page") + "</ul></section>" +
        "</div>" +
        '<div class="advice-card">' +
          "<strong>What to do in real life</strong>" +
          "<p>" + escapeHtml(scenario.feedback.advice) + "</p>" +
        "</div>" +
        '<div class="feedback-actions">' +
          '<button type="button" class="btn btn-ghost" data-action="back-inbox">← Inbox overview</button>' +
          '<button type="button" class="btn btn-primary" data-action="' + (allDone() ? "see-results" : "next-case") + '">' +
            (allDone() ? "See Final Report →" : "Next Message →") +
          "</button>" +
        "</div>" +
      "</div>"
    );
  }

  /* SUMMARY REPORT */

  function renderSummary() {
    const total = SCENARIOS.length;
    const sc = correctCount();
    const xp = totalXp();
    const rank = rankFor(sc, total);
    const cluesFound = totalCluesFound();
    const cluesMax = totalPossibleClues();

    const rows = SCENARIOS.map(function (scenario) {
      const result = state.results[scenario.id];
      const ok = result && result.correct;
      return (
        '<div class="result-row ' + (ok ? "ok" : "bad") + '">' +
          '<span class="result-icon">' + (ok ? "✓" : "✕") + "</span>" +
          '<span class="result-brand">' + escapeHtml(scenario.brand) + "</span>" +
          '<span class="result-trick">' + escapeHtml(scenario.trick) + "</span>" +
          '<span class="result-clues">' + (result ? result.cluesFound.length : 0) + "/" + scenario.clues.length + " clues</span>" +
          '<span class="result-status">' + (ok ? "Correct" : "Missed") + "</span>" +
        "</div>"
      );
    }).join("");

    const checkItems = CHECKLIST.map(function (item, i) {
      const checked = Boolean(state.checklistChecked[i]);
      return (
        '<label><input type="checkbox" data-check="' + i + '"' + (checked ? " checked" : "") + "><span>" + escapeHtml(item) + "</span></label>"
      );
    }).join("");

    return (
      '<div class="summary">' +
        '<div class="summary-hero">' +
          '<div class="summary-score-ring"><div><strong>' + sc + "/" + total + "</strong><small>Cases solved</small></div></div>" +
          "<div>" +
            '<span class="rank-badge">' + rank.icon + " " + rank.title + "</span>" +
            "<h1>Investigation Complete</h1>" +
            '<p class="lead">You earned <strong>' + xp + " Detective XP</strong> and spotted <strong>" + cluesFound + "/" + cluesMax + "</strong> clues across all 6 emails.</p>" +
          "</div>" +
        "</div>" +
        '<div class="summary-stats">' +
          '<div class="summary-stat"><span>Total XP</span><strong>' + xp + "</strong></div>" +
          '<div class="summary-stat"><span>Clues Spotted</span><strong>' + cluesFound + "/" + cluesMax + "</strong></div>" +
          '<div class="summary-stat"><span>Best Streak</span><strong>' + state.maxStreak + "</strong></div>" +
        "</div>" +
        '<div class="result-list">' + rows + "</div>" +
        '<div class="advice-card">' +
          "<strong>Your personal defense checklist (click to check off!)</strong>" +
          '<div class="checklist checklist-interactive">' + checkItems + "</div>" +
        "</div>" +
        '<div class="hero-actions" style="justify-content:center">' +
          '<button type="button" class="btn btn-primary" data-action="shuffle-run">Play again (shuffled)</button>' +
          '<button type="button" class="btn btn-dark" data-action="open-lab">Explore URL Lab</button>' +
          '<button type="button" class="btn btn-ghost" data-action="reset-progress">Reset saved stats</button>' +
        "</div>" +
      "</div>"
    );
  }

  /* INTERACTIVE URL LAB (Explorable Sandbox) */

  function renderLab() {
    const lab = state.lab;
    const proto = lab.https ? "https://" : "http://";
    const sub = lab.decoySub ? "novabank.example." : (lab.presetSub !== undefined ? lab.presetSub : "app.");
    const dom = lab.fakeDomain ? (lab.fakeDomainName || "secure-login.test") : "novabank.example";
    const path = lab.brandInPath ? "/novabank.example/login" : "/login";

    let risk = 0;
    if (lab.fakeDomain) risk += 60;
    if (lab.decoySub && lab.fakeDomain) risk += 20;
    if (lab.brandInPath && lab.fakeDomain) risk += 15;
    if (!lab.https) risk += 15;
    risk = Math.min(100, risk);

    const trustColor = risk >= 50 ? "#ef4444" : (risk > 0 ? "#f59e0b" : "#10b981");
    const verdict = lab.fakeDomain
      ? "⚠ PHISHING — Real owner is " + dom + ", NOT novabank.example" + (lab.https ? " (even with HTTPS padlock ON!)." : ".")
      : (lab.https
          ? "✓ TRUSTED OWNER — novabank.example owns this site and HTTPS encrypts it."
          : "⚠ UNENCRYPTED — Right owner (novabank.example), but HTTP means traffic isn't encrypted.");

    const presetsHtml = LAB_PRESETS.map(function (p) {
      return '<button type="button" class="preset-btn' + (lab.presetId === p.id ? " is-active" : "") + '" data-lab-preset="' + p.id + '">' + p.name + "</button>";
    }).join("");

    const quiz = SPOT_QUIZ[lab.quizIndex];
    const quizBtns = quiz.options.map(function (opt) {
      let cls = "";
      if (lab.quizChoice !== null) {
        if (opt === quiz.answer) cls = " is-correct";
        else if (opt === lab.quizChoice) cls = " is-wrong";
      }
      return (
        '<button type="button" class="spot-opt' + cls + '" data-quiz-opt="' + escapeHtml(opt) + '"' + (lab.quizChoice !== null ? " disabled" : "") + ">" +
          escapeHtml(opt) +
        "</button>"
      );
    }).join("");

    return (
      '<section class="lab-hero">' +
        '<div class="eyebrow">Interactive Explorable Sandbox</div>' +
        "<h1>URL Anatomy Lab</h1>" +
        '<p class="lead">Toggle the switches or pick a preset trick to see <strong>why a padlock never proves trust</strong> and how attackers disguise domains.</p>' +
        '<div class="lab-presets">' + presetsHtml + "</div>" +
        '<div class="lab-bar" aria-label="Interactive URL builder">' +
          '<span class="demo-lock" style="color:' + (lab.https ? "#34d399" : "#fca5a5") + ";background:" + (lab.https ? "rgba(16,185,129,.18)" : "rgba(239,68,68,.2)") + '">' + (lab.https ? iconLock() : iconUnlock()) + "</span>" +
          '<button type="button" class="url-seg seg-proto" data-lab-seg="proto">' + proto + "</button>" +
          (sub ? '<button type="button" class="url-seg seg-sub" data-lab-seg="sub">' + sub + "</button>" : "") +
          '<button type="button" class="url-seg seg-domain' + (lab.fakeDomain ? "" : " is-safe") + '" data-lab-seg="domain">' + dom + "</button>" +
          '<button type="button" class="url-seg seg-path' + (lab.brandInPath ? " is-trick" : "") + '" data-lab-seg="path">' + path + "</button>" +
        "</div>" +
        '<div class="lab-legend">' +
          '<span class="legend-item"><span class="url-seg seg-proto">https://</span> encryption</span>' +
          '<span class="legend-item"><span class="url-seg seg-sub">subdomain.</span> prefix / decoy</span>' +
          '<span class="legend-item"><span class="url-seg seg-domain">domain.test</span> REAL OWNER</span>' +
          '<span class="legend-item"><span class="url-seg seg-path">/path</span> folder name</span>' +
        "</div>" +
        '<p class="demo-caption" style="margin-top:10px">' + escapeHtml(lab.segmentNote) + "</p>" +
        '<div class="lab-grid">' +
          '<div class="lab-controls">' +
            "<h3>Experiment with the URL</h3>" +
            '<div class="toggle-list">' +
              labSwitch("https", "HTTPS Padlock", "Encrypts connection — anyone can get one", lab.https) +
              labSwitch("fakeDomain", "Imposter Registered Domain", "Switch between secure-login.test and novabank.example", lab.fakeDomain) +
              labSwitch("decoySub", "Brand Name in Subdomain", "Adds novabank.example. before the real domain", lab.decoySub) +
              labSwitch("brandInPath", "Brand Name in Path", "Adds /novabank.example/ after the first single slash", lab.brandInPath) +
            "</div>" +
          "</div>" +
          '<div class="lab-readout">' +
            "<div>" +
              '<div class="panel-title" style="color:#94a3b8;margin-bottom:4px"><span>Live Phishing Risk</span><span>' + risk + "%</span></div>" +
              '<div class="risk-meter"><div class="risk-fill" style="width:' + Math.max(risk, 6) + "%;background:" + trustColor + '"></div></div>' +
              '<dl class="kv" style="margin-top:12px">' +
                "<dt style=\"color:#94a3b8\">Certificate issued to</dt><dd class=\"mono\" style=\"color:#f8fafc\">" + (lab.https ? escapeHtml(dom) : "None (HTTP)") + "</dd>" +
                "<dt style=\"color:#94a3b8\">Real site owner</dt><dd class=\"mono\" style=\"color:#fde047\">" + escapeHtml(dom) + "</dd>" +
              "</dl>" +
            "</div>" +
            '<div class="lab-verdict ' + (lab.fakeDomain || !lab.https ? "is-danger" : "is-safe") + '">' + escapeHtml(verdict) + "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +
      '<section class="spot-quiz-card">' +
        '<div class="view-head-row">' +
          "<div>" +
            '<div class="eyebrow">Quick Spot Drill · ' + (lab.quizIndex + 1) + "/" + SPOT_QUIZ.length + "</div>" +
            "<h2>Who actually owns this URL?</h2>" +
          "</div>" +
          '<span class="score-pill">Quiz score: ' + lab.quizScore + "/" + SPOT_QUIZ.length + "</span>" +
        "</div>" +
        '<div class="spot-quiz-url">' + escapeHtml(quiz.url) + "</div>" +
        '<div class="spot-options">' + quizBtns + "</div>" +
        (lab.quizChoice !== null
          ? '<div class="spot-feedback ' + (lab.quizChoice === quiz.answer ? "is-correct" : "is-wrong") + '">' +
              "<strong>" + (lab.quizChoice === quiz.answer ? "Spot on!" : "Not quite — the real owner is " + escapeHtml(quiz.answer) + ".") + "</strong> " +
              escapeHtml(quiz.explain) +
              '<div style="margin-top:10px"><button type="button" class="btn btn-primary btn-small" data-action="quiz-next">' +
                (lab.quizIndex < SPOT_QUIZ.length - 1 ? "Next URL →" : "Restart Drill") +
              "</button></div>" +
            "</div>"
          : "") +
      "</section>" +
      '<div class="inbox-footer"><button type="button" class="btn btn-primary" data-action="start">Play the 6-Email Game →</button></div>'
    );
  }

  function labSwitch(key, title, desc, checked) {
    return (
      '<label class="switch-row">' +
        "<span><strong>" + title + "</strong><small>" + desc + "</small></span>" +
        '<input type="checkbox" class="switch-input" data-lab-toggle="' + key + '"' + (checked ? " checked" : "") + ">" +
      "</label>"
    );
  }

  /* MODAL */

  function renderModal() {
    if (!state.modal) {
      modalRoot.innerHTML = "";
      return;
    }

    const scenario = currentScenario();
    const isPhishing = scenario.kind === "phishing";
    const dummyLines = scenario.page.fields.map(function (f) {
      return '  "' + escapeHtml(f.dummyKey) + '": "' + escapeHtml(f.dummyVal) + '"';
    }).join(",\n");

    modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<div class="modal' + (isPhishing ? " is-shake" : "") + '" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
          '<div class="modal-icon ' + (isPhishing ? "bad" : "ok") + '">' + (isPhishing ? "!" : "✓") + "</div>" +
          '<h2 id="modal-title">' + (isPhishing ? "Intercepted! You just got phished." : "Safe demo submission.") + "</h2>" +
          "<p>" + (isPhishing
            ? "This is a simulation — nothing was collected or sent. In real life, hitting that button would have sent your info to an attacker:"
            : "This page is legitimate, and this is still just a demo — no data left your browser.") + "</p>" +
          '<div class="payload-preview">' +
            '<span class="p-label">POST</span> <span class="' + (isPhishing ? "p-bad" : "p-ok") + '">' + escapeHtml(scenario.page.formAction) + "</span>\n" +
            "{\n" + dummyLines + "\n}" +
          "</div>" +
          '<button type="button" class="btn btn-primary" data-action="close-modal">Back to the investigation</button>' +
        "</div>" +
      "</div>";

    const btn = modalRoot.querySelector("button");
    if (btn) btn.focus();
  }

  /* NAVIGATION & ACTIONS */

  function startRun(shuffle) {
    state.results = {};
    state.folder = "all";
    state.streak = 0;
    state.maxStreak = 0;
    state.scenarioIndex = null;
    state.checklistChecked = {};
    const idxs = SCENARIOS.map(function (_, i) { return i; });
    if (shuffle) {
      for (let i = idxs.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = idxs[i];
        idxs[i] = idxs[j];
        idxs[j] = tmp;
      }
    }
    state.order = idxs;
    resetInspect();
    state.screen = "inbox";
    render();
    window.scrollTo(0, 0);
  }

  function openEmail(index) {
    const sc = SCENARIOS[index];
    if (!sc || state.results[sc.id]) return;
    state.scenarioIndex = index;
    resetInspect();
    state.screen = "email";
    playTone("click");
    render();
    window.scrollTo(0, 0);
  }

  function openNextCase() {
    const nextIdx = state.order.find(function (idx) {
      return !state.results[SCENARIOS[idx].id];
    });
    if (typeof nextIdx === "number") openEmail(nextIdx);
    else goSummary();
  }

  function decide(verdict) {
    const scenario = currentScenario();
    const correct = verdict === scenario.kind;
    if (correct) {
      state.streak += 1;
      state.maxStreak = Math.max(state.maxStreak, state.streak);
      playTone("ok");
    } else {
      state.streak = 0;
      playTone("bad");
    }
    const cluesFound = scenario.clues.filter(function (c) { return state.foundClues[c.id]; }).map(function (c) { return c.id; });
    const safeMove = correct && scenario.kind === "phishing" && !state.openedBrowser;
    const streakBonus = correct && state.streak > 1 ? 15 * (state.streak - 1) : 0;
    const xpEarned = (correct ? 100 : 0) + (cluesFound.length * 20) + (safeMove ? 25 : 0) + streakBonus;

    state.results[scenario.id] = {
      correct: correct,
      verdict: verdict,
      cluesFound: cluesFound,
      safeMove: safeMove,
      streakBonus: streakBonus,
      xpEarned: xpEarned,
    };
    state.modal = false;
    state.screen = "feedback";
    render();
    window.scrollTo(0, 0);
  }

  function goSummary() {
    const sc = correctCount();
    const xp = totalXp();
    store.plays += 1;
    store.bestScore = Math.max(store.bestScore, sc);
    store.bestXp = Math.max(store.bestXp, xp);
    saveStore();
    state.screen = "summary";
    render();
    window.scrollTo(0, 0);
  }

  function resetProgress() {
    if (!window.confirm("Reset your saved best score and XP?")) return;
    store = { bestScore: 0, bestXp: 0, plays: 0, sound: store.sound };
    saveStore();
    state.results = {};
    state.streak = 0;
    state.maxStreak = 0;
    state.scenarioIndex = null;
    resetInspect();
    state.screen = "home";
    render();
    window.scrollTo(0, 0);
  }

  /* EVENTS */

  document.querySelector(".topbar").addEventListener("click", function (event) {
    const nav = event.target.closest("[data-nav]");
    if (nav) {
      const dest = nav.dataset.nav;
      playTone("click");
      if (dest === "home") state.screen = "home";
      else if (dest === "inbox") state.screen = "inbox";
      else if (dest === "lab") state.screen = "lab";
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (event.target.closest("#sound-toggle")) {
      store.sound = !store.sound;
      saveStore();
      updateChrome();
      if (store.sound) playTone("clue");
    }
  });

  app.addEventListener("click", function (event) {
    // Hero interactive URL segments
    const demoSeg = event.target.closest("[data-demo-seg]");
    if (demoSeg) {
      const s = demoSeg.dataset.demoSeg;
      const fake = state.heroDemoFake;
      if (s === "proto") state.heroDemoCaption = "<strong>https://</strong> only encrypts the connection. Attackers use HTTPS too!";
      else if (s === "sub") state.heroDemoCaption = fake ? "<strong>Subdomain decoy!</strong> Putting novabank.example. here does NOT mean NovaBank owns the site." : "<strong>app.</strong> is a normal subdomain on the real company's domain.";
      else if (s === "domain") state.heroDemoCaption = fake ? "<strong>REAL OWNER: secure-login.test</strong> — the registered domain right before the first slash decides who you're talking to." : "<strong>REAL OWNER: novabank.example</strong> — matches the official bank domain!";
      else state.heroDemoCaption = "<strong>/login</strong> is just a path/folder name on the owner's server.";
      playTone("click");
      renderKeepScroll();
      return;
    }

    // Lab URL segments
    const labSeg = event.target.closest("[data-lab-seg]");
    if (labSeg) {
      const s = labSeg.dataset.labSeg;
      if (s === "proto") state.lab.segmentNote = state.lab.https ? "HTTPS encrypts data in transit, but attackers get free HTTPS certificates easily." : "HTTP sends everything unencrypted — never log in over HTTP.";
      else if (s === "sub") state.lab.segmentNote = "Subdomains sit to the left of the registered domain. Attackers can name them anything — even a bank's name.";
      else if (s === "domain") state.lab.segmentNote = "This is the REGISTERED DOMAIN — the single part that actually tells you who owns the website.";
      else state.lab.segmentNote = "The path starts at the first single slash (/). Putting a brand name here is purely decorative.";
      playTone("click");
      renderKeepScroll();
      return;
    }

    // Lab presets
    const presetBtn = event.target.closest("[data-lab-preset]");
    if (presetBtn) {
      const preset = LAB_PRESETS.find(function (p) { return p.id === presetBtn.dataset.labPreset; });
      if (preset) {
        state.lab.presetId = preset.id;
        state.lab.https = preset.protocol === "https://";
        state.lab.decoySub = preset.subdomain === "novabank.example.";
        state.lab.presetSub = preset.subdomain;
        state.lab.fakeDomain = preset.isFake;
        state.lab.fakeDomainName = preset.isFake ? preset.domain : "secure-login.test";
        state.lab.brandInPath = preset.path.includes("novabank.example");
        state.lab.segmentNote = preset.note;
        playTone("click");
        renderKeepScroll();
      }
      return;
    }

    // Lab quiz answer
    const quizOpt = event.target.closest("[data-quiz-opt]");
    if (quizOpt) {
      const choice = quizOpt.dataset.quizOpt;
      const quiz = SPOT_QUIZ[state.lab.quizIndex];
      state.lab.quizChoice = choice;
      if (choice === quiz.answer) {
        state.lab.quizScore += 1;
        playTone("ok");
      } else {
        playTone("bad");
      }
      renderKeepScroll();
      return;
    }

    // Email body clue hotspots
    const clueEl = event.target.closest("[data-clue]");
    if (clueEl) {
      discoverClue(clueEl.dataset.clue);
      renderKeepScroll();
      return;
    }

    const target = event.target.closest("[data-action]");
    if (!target || target.disabled) return;
    const action = target.dataset.action;

    if (action === "start") {
      startRun(false);
    } else if (action === "shuffle-run") {
      startRun(true);
    } else if (action === "open-lab") {
      state.screen = "lab";
      render();
      window.scrollTo(0, 0);
    } else if (action === "hero-fake") {
      state.heroDemoFake = true;
      state.heroDemoCaption = "Notice the green padlock is ON — yet the real owner is <strong>secure-login.test</strong>!";
      playTone("click");
      renderKeepScroll();
    } else if (action === "hero-real") {
      state.heroDemoFake = false;
      state.heroDemoCaption = "Here <strong>novabank.example</strong> sits directly before the first single slash. That's the official owner.";
      playTone("click");
      renderKeepScroll();
    } else if (action === "set-folder") {
      state.folder = target.dataset.folder;
      playTone("click");
      renderKeepScroll();
    } else if (action === "open-email") {
      openEmail(Number(target.dataset.index));
    } else if (action === "back-inbox") {
      if (allDone()) goSummary();
      else {
        state.screen = "inbox";
        resetInspect();
        render();
        window.scrollTo(0, 0);
      }
    } else if (action === "next-case") {
      openNextCase();
    } else if (action === "toggle-xray-body") {
      state.xrayBody = !state.xrayBody;
      playTone("click");
      renderKeepScroll();
    } else if (action === "inspect-sender") {
      state.inspectSender = !state.inspectSender;
      const cid = findClueByPrefix("email", "sender");
      if (cid && state.inspectSender) discoverClue(cid);
      renderKeepScroll();
    } else if (action === "inspect-link") {
      state.inspectLink = !state.inspectLink;
      const cid = findClueByPrefix("email", "link");
      if (cid && state.inspectLink) discoverClue(cid);
      renderKeepScroll();
    } else if (action === "inspect-headers") {
      state.inspectHeaders = !state.inspectHeaders;
      const cid = findClueByPrefix("email", "reply") || findClueByPrefix("email", "sender");
      if (cid && state.inspectHeaders) discoverClue(cid);
      renderKeepScroll();
    } else if (action === "inspect-attach") {
      state.inspectAttach = !state.inspectAttach;
      const cid = findClueByPrefix("email", "attach");
      if (cid && state.inspectAttach) discoverClue(cid);
      renderKeepScroll();
    } else if (action === "open-link") {
      state.openedBrowser = true;
      state.screen = "browser";
      playTone("click");
      render();
      window.scrollTo(0, 0);
    } else if (action === "back-email") {
      state.screen = "email";
      render();
      window.scrollTo(0, 0);
    } else if (action === "inspect-url") {
      state.inspectUrl = !state.inspectUrl;
      const cid = findClueByPrefix("page", "url");
      if (cid && state.inspectUrl) discoverClue(cid);
      renderKeepScroll();
    } else if (action === "inspect-cert") {
      state.inspectCert = !state.inspectCert;
      const cid = findClueByPrefix("page", "url");
      if (cid && state.inspectCert) discoverClue(cid);
      renderKeepScroll();
    } else if (action === "inspect-form") {
      state.inspectForm = !state.inspectForm;
      const cid = findClueByPrefix("page", "form");
      if (cid && state.inspectForm) discoverClue(cid);
      renderKeepScroll();
    } else if (action === "report-phishing") {
      decide("phishing");
    } else if (action === "this-is-safe") {
      decide("legit");
    } else if (action === "see-results") {
      goSummary();
    } else if (action === "reset-progress") {
      resetProgress();
    } else if (action === "quiz-next") {
      if (state.lab.quizIndex < SPOT_QUIZ.length - 1) {
        state.lab.quizIndex += 1;
      } else {
        state.lab.quizIndex = 0;
        state.lab.quizScore = 0;
      }
      state.lab.quizChoice = null;
      renderKeepScroll();
    }
  });

  app.addEventListener("change", function (event) {
    const toggle = event.target.closest("[data-lab-toggle]");
    if (toggle) {
      const key = toggle.dataset.labToggle;
      state.lab[key] = toggle.checked;
      state.lab.presetId = "";
      if (key === "decoySub" && !toggle.checked) state.lab.presetSub = undefined;
      if (key === "fakeDomain" && toggle.checked && !state.lab.fakeDomainName) state.lab.fakeDomainName = "secure-login.test";
      playTone("click");
      renderKeepScroll();
      return;
    }
    const chk = event.target.closest("[data-check]");
    if (chk) {
      state.checklistChecked[chk.dataset.check] = chk.checked;
      playTone("clue");
    }
  });

  app.addEventListener("mouseover", function (event) {
    const el = event.target.closest("[data-preview-url]");
    if (el) showTooltip(el.dataset.previewUrl);
  });

  app.addEventListener("mouseout", function (event) {
    const el = event.target.closest("[data-preview-url]");
    if (el) hideTooltip();
  });

  app.addEventListener("focusin", function (event) {
    const el = event.target.closest("[data-preview-url]");
    if (el) showTooltip(el.dataset.previewUrl);
  });

  app.addEventListener("focusout", function (event) {
    const el = event.target.closest("[data-preview-url]");
    if (el) hideTooltip();
  });

  app.addEventListener("submit", function (event) {
    if (event.target && event.target.id === "fake-form") {
      event.preventDefault();
      state.modal = true;
      const sc = currentScenario();
      playTone(sc.kind === "phishing" ? "bad" : "ok");
      renderModal();
    }
  });

  modalRoot.addEventListener("click", function (event) {
    if (event.target.matches("[data-action='close-modal']")) {
      state.modal = false;
      renderModal();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (state.modal) {
        state.modal = false;
        renderModal();
      } else if (state.inspectCert && state.screen === "browser") {
        state.inspectCert = false;
        renderKeepScroll();
      }
    }
  });

  render();
})();
