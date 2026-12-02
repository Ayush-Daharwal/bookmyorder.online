// Industry-standard, Indian-compliant legal content for BookMyOrder (bookmyorder.online)
// Structured cleanly so Privacy Policy, Terms & Conditions, and Cookie Policy remain distinct with zero duplication.

export const LEGAL_META = {
  brandName: 'BookMyOrder (bookmyorder.online)',
  location: 'Bhopal, Madhya Pradesh, India',
  supportEmail: 'support.bookmyorder.online@gmail.com',
  grievanceOfficer: 'Grievance & Data Protection Officer, BookMyOrder Operations',
  effectiveDate: 'December 1, 2026',
  lastUpdated: 'December 2, 2026',
};

export const PRIVACY_POLICY = {
  id: 'privacy',
  title: 'Privacy Policy',
  route: '/privacy',
  subtitle:
    'Compliant with India’s Digital Personal Data Protection (DPDP) Act 2023, Information Technology Act 2000 & SPDI Rules.',
  sections: [
    {
      heading: '1. Who We Are & Grievance Officer',
      paragraphs: [
        'BookMyOrder (accessible at bookmyorder.online) is a restaurant table reservation and dining pre-order technology platform headquartered in Bhopal, Madhya Pradesh, India.',
        'In accordance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, Consumer Protection (E-Commerce) Rules 2020, and the DPDP Act 2023, our designated Grievance Officer & Data Protection Contact can be reached at support.bookmyorder.online@gmail.com (Operations Desk: Bhopal, MP).',
      ],
    },
    {
      heading: '2. Personal Data We Collect',
      list: [
        'Identity & Contact Data: Full name, 10-digit mobile number, email address, city, and optional profile avatar.',
        'Booking Data: Reservation dates, arrival time slots, party size, seating preferences (corner, window, booth, terrace), and any special dietary or allergy notes you choose to provide.',
        'Food Order Data: Selected menu items, portion quantities, kitchen notes, pickup/dine-in details, and past order history.',
        'Payment Reference Data: Gateway order IDs, transaction IDs, masked payment identifiers, or UPI handles provided by our payment partner. We never collect or store full debit/credit card numbers, CVVs, or UPI PINs—those are handled strictly by Cashfree Payments.',
        'Technical & Usage Data: IP address, browser type, operating system, session tokens, approximate city-level location (when discovering nearby restaurants), and strictly necessary storage state.',
        'Third-Party Login Data: Verified email address, display name, and profile picture received when you authenticate via Google OAuth.',
      ],
    },
    {
      heading: '3. How We Use Your Data',
      list: [
        'Fulfilling table reservations, seating allocations, and food pre-orders with your selected partner restaurant.',
        'Processing payments, generating GST/digital receipts, and resolving customer support queries.',
        'Sending essential transactional confirmations, OTP security codes, and status alerts via email, SMS, or WhatsApp.',
        'Optional promotional offers or dining recommendations only where you have given separate opt-in consent, with a one-click opt-out option.',
        'Preventing fraudulent bookings, abuse, and unauthorized access while improving platform reliability.',
        'Complying with statutory Indian tax, accounting, FSSAI, and regulatory obligations.',
      ],
    },
    {
      heading: '4. Legal Basis & Consent (DPDP Act 2023)',
      paragraphs: [
        'We process your personal data based on your free, specific, informed, and unambiguous consent provided when creating an account, booking a table, or placing a pre-order, as well as to perform requested services and satisfy legal obligations.',
        'Marketing communications require separate optional consent. You have the right to withdraw consent at any time; withdrawal applies prospectively and does not affect prior lawful processing or mandatory statutory records.',
      ],
    },
    {
      heading: '5. How We Share Data & Strict No-Sale Commitment',
      paragraphs: [
        'BookMyOrder strictly DOES NOT sell, rent, or trade your personal data to third-party data brokers or advertisers.',
      ],
      list: [
        'Partner Restaurants: Receive your name, contact number, booking slot, party size, and ordered dishes strictly to honour your dining reservation and prepare food.',
        'Delivery / Pickup Coordination Partners: Receive only order reference and contact details required when delivery/pickup coordination applies.',
        'Payment Gateways: Cashfree Payments processes digital payments securely under PCI-DSS and RBI payment data guidelines.',
        'Communication & Cloud Providers: SMTP email delivery, hosting, database infrastructure, and SMS gateways operating under confidentiality safeguards.',
        'Analytics & Measurement Vendors: Only if explicitly consented via your Cookie Preferences.',
        'Legal Authorities & Business Transfers: Disclosed only when mandated by Indian law/court order, or during a merger/acquisition under equivalent privacy protections.',
      ],
    },
    {
      heading: '6. Cookies & Browser Storage',
      paragraphs: [
        'We use strictly necessary browser tokens to keep your account logged in and preserve checkout/booking flows, and optional preference or analytics technologies only as chosen in your Cookie Settings. For the full inventory of cookies, providers, durations, and opt-out controls, please read our dedicated Cookie Policy.',
      ],
      linkTo: { label: 'Read Full Cookie Policy →', tab: 'cookies' },
    },
    {
      heading: '7. Data Retention',
      paragraphs: [
        'Account profiles and booking histories are retained for as long as your account remains active or as necessary to provide dining services. Financial transaction logs, platform commission records, and GST invoice data are retained for the statutory period mandated under Indian tax and corporate laws (typically up to 8 years), after which data is securely erased or anonymized.',
      ],
    },
    {
      heading: '8. Security, Zero Keystroke Recording & Breach Notice',
      list: [
        'Zero Keystroke Recording: While typing passwords, OTPs, or sensitive inputs on BookMyOrder, no keystrokes are recorded, logged, or tracked.',
        'Encryption & Access Controls: All traffic is encrypted in transit via HTTPS/TLS, authentication tokens are cryptographically signed (JWT), passwords are salted and hashed, and sensitive partner payroll/staff tools are role-protected.',
        'PCI-DSS & RBI Compliance: All card and UPI credentials are entered directly into Cashfree Payments’ PCI-DSS certified environment.',
        'Realistic Safeguard Notice: While we deploy industry-standard safeguards, no internet transmission or storage system can guarantee 100% absolute security. In the unlikely event of a personal data breach affecting you, we will notify you and the Data Protection Board of India as required under the DPDP Act 2023 and CERT-In directives.',
      ],
    },
    {
      heading: '9. Your Privacy Rights & Redressal',
      list: [
        'Access & Summary: Request confirmation and a summary of personal data held about you.',
        'Correction & Updating: Edit inaccurate or outdated profile details directly in your Account Profile or via support.',
        'Erasure & Withdrawal of Consent: Request account deletion or withdraw consent (subject to statutory retention requirements).',
        'Right to Nominate (DPDP Act): Nominate another individual to exercise your data rights in the event of death or incapacity.',
        'Response Timeframe: Write to support.bookmyorder.online@gmail.com; our Grievance Officer acknowledges requests promptly and aims to resolve grievances within 7 to 30 days.',
      ],
    },
    {
      heading: '10. Children’s Personal Data',
      paragraphs: [
        'You must be either 15 years of age or older to use BookMyOrder, or logging in and transacting strictly with your parents’ or legal guardian’s explicit consent. Under India’s DPDP Act 2023, processing personal data of individuals under 18 years requires verifiable parental/guardian consent, and we never knowingly engage in behavioral tracking or targeted advertising directed at children.',
      ],
    },
    {
      heading: '11. International Data Transfers',
      paragraphs: [
        'Core dining data is hosted on secure cloud infrastructure. Where trusted global service vendors (such as Google OAuth, Gmail SMTP, or cloud database clusters) process limited data outside India, transfers occur only to permitted jurisdictions with contractual security safeguards.',
      ],
    },
    {
      heading: '12. Policy Changes & Effective Date',
      paragraphs: [
        'This Privacy Policy is effective as of December 1, 2026 (Last Updated: December 2, 2026). Material updates will be communicated through a visible notice on the platform or via your registered email address.',
      ],
    },
  ],
};

export const TERMS_AND_CONDITIONS = {
  id: 'terms',
  title: 'Terms & Conditions',
  route: '/terms',
  subtitle:
    'Binding platform usage rules, intermediary disclosures, booking terms, non-refundable payments, and Indian governing law.',
  sections: [
    {
      heading: '1. Introduction, Acceptance & Age Eligibility',
      paragraphs: [
        'These Terms & Conditions govern your access to and use of bookmyorder.online (“Platform”). By registering, logging in, booking a table, or placing a food pre-order, you agree to be legally bound by these Terms.',
        'Eligibility: You confirm that you are either 18 years of age or older capable of forming a binding contract, OR you are at least 15 years of age or older accessing and logging into the Platform with your parents’ or legal guardian’s explicit consent and financial supervision.',
      ],
    },
    {
      heading: '2. Our Role as a Technology Intermediary',
      paragraphs: [
        'BookMyOrder operates solely as an online technology intermediary and marketplace facilitator connecting diners with independent partner restaurants under the Information Technology Act 2000 and Consumer Protection (E-Commerce) Rules 2020. We do not own, operate kitchens for, or prepare food at listed restaurants. Each restaurant partner is the direct seller of meals and dining hospitality services.',
      ],
    },
    {
      heading: '3. Account Registration & Use',
      list: [
        'You agree to maintain accurate, current account details (phone number, name, or email) and maintain one personal account per individual.',
        'You are solely responsible for safeguarding access to your OTPs, passwords, and logged-in devices.',
        'We reserve the right to suspend or terminate accounts involved in impersonation, fake reservations, payment abuse, or security tampering.',
      ],
    },
    {
      heading: '4. Table Booking Rules',
      list: [
        'Confirmation: Table bookings are confirmed in real time against live partner seating capacity (including corner, window, booth, center, or terrace allocations where offered).',
        'Grace Period & No-Shows: Reserved tables are held for a maximum grace period of 15 minutes past the booked slot. Late arrival beyond 15 minutes may result in automatic table release or reassignment without refund.',
        'Restaurant Discretion & Group Bookings: Partner restaurants retain operational discretion for group bookings, emergency closures, or seating reallocation due to unforeseen circumstances.',
      ],
    },
    {
      heading: '5. Food Pre-Ordering, Pricing & Allergen Disclaimer',
      list: [
        'Order Acceptance & Availability: Pre-orders are transmitted to the restaurant’s Kitchen Display System (KDS). Item availability and preparation timelines depend on the partner kitchen.',
        'Allergens & Dietary Info: Partner restaurants are solely responsible for menu descriptions, ingredient lists, veg/non-veg classifications, FSSAI hygiene, and allergen disclosures. Diners with severe food allergies must confirm directly with restaurant staff before consumption.',
        'Taxes & Fees: Applicable GST, packaging charges (for pickup), and transparent platform service fees are displayed clearly before payment.',
      ],
    },
    {
      heading: '6. Payments & Gateway Terms',
      paragraphs: [
        'Online payments are accepted via UPI, debit/credit cards, and netbanking through Cashfree Payments. If a payment fails or remains pending at your bank, the booking or order will not be confirmed until gateway settlement completes. All displayed prices include itemised GST and applicable platform convenience charges.',
      ],
    },
    {
      heading: '7. Cancellations & Non-Refundable Payment Policy',
      paragraphs: [
        'STRICT NON-REFUNDABLE POLICY: Any payment done to this platform is completely non-refundable under any circumstances. This applies to table booking fees, seat reservation charges, advance food pre-orders, platform service fees, taxes, and convenience charges. Because partner kitchens allocate table inventory and begin food preparation based on confirmed bookings, payments are final upon confirmation with zero refunds for user cancellations, schedule changes, or no-shows.',
        'Disputes & Technical Errors: In the event of verified duplicate bank debits caused by a payment gateway glitch, or quality/missing-item complaints regarding delivered/served food, contact support.bookmyorder.online@gmail.com with your receipt ID so our team can coordinate technical reconciliation with Cashfree or operational resolution with the restaurant partner.',
      ],
    },
    {
      heading: '8. User Conduct & Review Rules',
      list: [
        'Users must not place fraudulent or speculative bookings, harass restaurant staff, bypass payment controls, scrape platform data, or attempt unauthorized access.',
        'Submitted ratings, reviews, and AI queries must be honest, lawful, and free of defamatory, obscene, or misleading content.',
      ],
    },
    {
      heading: '9. Intellectual Property',
      paragraphs: [
        'All platform software, UI design, Sushi AI features, trademarks, and BookMyOrder branding belong exclusively to BookMyOrder. Restaurant logos, outlet photos, and dish descriptions remain the property of their respective restaurant partners. By posting reviews or feedback, you grant BookMyOrder a non-exclusive, royalty-free license to display them on the Platform.',
      ],
    },
    {
      heading: '10. Third-Party Links & Services',
      paragraphs: [
        'The Platform integrates external services such as Cashfree Payments, Google OAuth, and map location helpers. BookMyOrder is not responsible for the uptime, independent policies, or content of external websites or restaurant-operated off-platform services.',
      ],
    },
    {
      heading: '11. Disclaimers',
      paragraphs: [
        'The Platform is provided on an “AS IS” and “AS AVAILABLE” basis without warranties of uninterrupted availability. Culinary quality, portion accuracy, temperature, hygiene, and valid FSSAI licensing remain the direct legal responsibility of the fulfilling restaurant partner.',
      ],
    },
    {
      heading: '12. Limitation of Liability & Indemnity',
      paragraphs: [
        'To the maximum extent permitted under Indian law, BookMyOrder’s aggregate liability arising out of any booking or transaction shall not exceed the platform service fee received by BookMyOrder for that specific transaction. You agree to indemnify and hold BookMyOrder harmless against claims arising from your misuse of the Platform or breach of these Terms.',
      ],
    },
    {
      heading: '13. Force Majeure',
      paragraphs: [
        'Neither BookMyOrder nor partner restaurants shall be liable for delays or service failures caused by events beyond reasonable control, including internet/telecom outages, severe weather, strikes, public health emergencies, or government restrictions.',
      ],
    },
    {
      heading: '14. Termination',
      paragraphs: [
        'You may stop using the Platform anytime, and BookMyOrder may terminate or suspend accounts violating these Terms. Obligations regarding completed payments, intellectual property, liability limits, and dispute jurisdiction survive termination.',
      ],
    },
    {
      heading: '15. Governing Law & Dispute Resolution',
      paragraphs: [
        'These Terms are governed by the laws of India. Before initiating formal proceedings, parties agree to seek good-faith resolution via our Grievance Desk. Subject to applicable consumer laws, courts in Bhopal, Madhya Pradesh, India shall have exclusive jurisdiction.',
      ],
    },
    {
      heading: '16. Changes to Terms & Contact Details',
      paragraphs: [
        'Effective Date: December 1, 2026 (Last Updated: December 2, 2026). Material revisions will be posted on bookmyorder.online/terms and notified via platform notice. Questions or partner/legal notices may be sent to support.bookmyorder.online@gmail.com.',
      ],
    },
  ],
};

export const COOKIE_POLICY = {
  id: 'cookies',
  title: 'Cookie Policy',
  route: '/cookies',
  subtitle:
    'Transparent disclosure of cookies, local storage tokens, consent categories, third-party tools, and preference controls.',
  sections: [
    {
      heading: '1. Introduction',
      paragraphs: [
        'Cookies are small text files stored by your browser when you visit websites, alongside modern equivalents such as Local Storage and Session Storage. This Cookie Policy explains what cookies and browser storage BookMyOrder uses across bookmyorder.online, why we use them, and how you can accept, reject, or customize them.',
        'Effective Date: December 1, 2026 | Last Updated: December 2, 2026. For broader details on how personal information is handled, please view our Privacy Policy.',
      ],
      linkTo: { label: 'View Privacy Policy →', tab: 'privacy' },
    },
    {
      heading: '2. Who Is Responsible',
      paragraphs: [
        'BookMyOrder (bookmyorder.online), operating in Bhopal, Madhya Pradesh, India, is responsible for first-party cookies and browser storage placed by this Platform. Cookie or privacy questions can be sent to support.bookmyorder.online@gmail.com.',
      ],
    },
    {
      heading: '3. Types of Cookies & Similar Technologies Used',
      list: [
        'Strictly Necessary: Required for login sessions, reservation/cart flow, security protection, and Cashfree payment checkout. These run automatically and do not require consent.',
        'Functional / Preference: Remembers your chosen city (e.g., Bhopal, MP), UI dining mode (Table Booking vs. Dish Pre-Order), and search preferences.',
        'Analytics / Performance: Measures page load speed, error diagnostics, and aggregate feature usage only if you consent.',
        'Marketing / Advertising: Optional campaign measurement or retargeting pixels—disabled by default and never loaded unless explicitly accepted.',
        'Local Storage & Session Storage: Used by our React web application for fast restaurant caching, JWT login tokens, and remembering your Cookie Consent record.',
      ],
    },
    {
      heading: '4. Cookie & Browser Storage Table',
      table: {
        headers: ['Name', 'Provider', 'Purpose', 'Duration', 'Category'],
        rows: [
          [
            'bmo_token',
            'First-Party (BookMyOrder)',
            'Stores signed JWT session token so you remain authenticated across reloads.',
            'Up to 30 days (or until Logout)',
            'Strictly Necessary',
          ],
          [
            'bmo_cookie_consent_v1',
            'First-Party (BookMyOrder)',
            'Saves your Accept / Reject / granular cookie choices and consent timestamp.',
            '6 months (re-prompted every 6 months)',
            'Strictly Necessary',
          ],
          [
            'bmo_user_prefs / restaurants_* cache',
            'First-Party (BookMyOrder)',
            'Caches selected city and restaurant listing responses for instant browsing.',
            '1 minute – Session',
            'Functional',
          ],
          [
            'Cashfree Checkout Session',
            'Third-Party (Cashfree Payments)',
            'Maintains secure payment order session and fraud checks during checkout.',
            'Session',
            'Strictly Necessary',
          ],
          [
            'Google GIS / OAuth State',
            'Third-Party (Google Identity)',
            'Supports secure Google Account popup authentication when you click Continue with Google.',
            'Session / Short-lived',
            'Strictly Necessary (on click)',
          ],
          [
            'bmo_analytics_optin',
            'First / Analytics (Optional)',
            'Tracks aggregate page performance and UI error metrics only if consented.',
            '6 months',
            'Analytics',
          ],
          [
            'bmo_marketing_optin',
            'Third-Party / Ads (Optional)',
            'Tracks referral campaign attribution only when Marketing is explicitly enabled.',
            '90 days',
            'Marketing',
          ],
        ],
      },
    },
    {
      heading: '5. Third-Party Cookies',
      paragraphs: [
        'Certain embedded services set their own cookies when activated: Cashfree Payments (checkout & RBI/PCI fraud prevention), Google Identity Services (when using Google Login), and Google Fonts (font delivery). Each third party governs its cookies under its own privacy policy, and BookMyOrder does not control external third-party cookie behaviour.',
      ],
    },
    {
      heading: '6. Why We Use Cookies',
      list: [
        'Keeping you signed in securely and carrying table reservations and food carts smoothly through checkout.',
        'Protecting forms and payment flows against automated abuse and CSRF/session tampering.',
        'Remembering your preferred city and dining mode so you do not have to re-select them every visit.',
        'Measuring performance and campaign effectiveness only where you explicitly opt in.',
      ],
    },
    {
      heading: '7. Consent & Zero Dark Patterns',
      paragraphs: [
        'We do not store or prompt optional cookie consent during anonymous Home page browsing. Instead, upon user login—when no prior preference has been recorded for your account—our bottom Cookie Consent popup provides equally clear "Accept All", "Reject Non-Essential", and "Preferences" choices with zero pre-ticked optional toggles. Consent records are saved with a timestamp once you choose and re-confirmed every 6 months in line with India’s DPDP Act 2023 and ePrivacy standards.',
      ],
    },
    {
      heading: '8. How to Manage or Withdraw Consent',
      list: [
        'Platform Cookie Settings: Click "Cookie Settings" in our website footer anytime to change or withdraw consent.',
        'Browser Controls: You can clear or block cookies/site data via Settings → Privacy & Security in Chrome, Edge, Safari, or Firefox.',
        'Mobile Devices: Reset or limit your advertising ID inside Android/iOS Privacy settings.',
        'Important Warning: Blocking Strictly Necessary cookies or Local Storage will prevent login sessions, table holds, and Cashfree checkout from functioning properly.',
      ],
    },
    {
      heading: '9. Do Not Track (DNT) & Global Privacy Control (GPC)',
      paragraphs: [
        'When your browser broadcasts a Global Privacy Control (navigator.globalPrivacyControl) or Do Not Track signal, BookMyOrder automatically treats non-essential Marketing and Analytics preferences as rejected by default.',
      ],
    },
    {
      heading: '10. Data Collected Through Cookies',
      paragraphs: [
        'Browser storage and cookies may temporarily associate session identifiers, browser viewport details, and selected city preferences. Strictly necessary session tokens expire on logout or after 30 days; non-essential preference records expire or reset when you withdraw consent.',
      ],
    },
    {
      heading: '11. Children & Non-Tracking Commitment',
      paragraphs: [
        'BookMyOrder never knowingly sets advertising, behavioral profiling, or marketing cookies to track children or minors.',
      ],
    },
    {
      heading: '12. Updates to This Cookie Policy',
      paragraphs: [
        'Whenever we add new tools or update cookie categories, we update the Last Updated date above and re-trigger the Cookie Consent banner where consent renewal is required.',
      ],
    },
    {
      heading: '13. Cookie & Privacy Contact',
      paragraphs: [
        'To ask questions about our cookie table or withdraw consent manually, email support.bookmyorder.online@gmail.com (BookMyOrder Operations, Bhopal, MP, India).',
      ],
    },
  ],
};

export const LEGAL_DOCUMENTS = {
  privacy: PRIVACY_POLICY,
  terms: TERMS_AND_CONDITIONS,
  cookies: COOKIE_POLICY,
};
