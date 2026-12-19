/* ==========================================================================
   SarkariSahaya — Vanilla JavaScript Application
   No external frameworks or libraries required.
   Core functions:
   - loadSchemes()
   - renderCards()
   - applyFilters()
   - checkEligibility()
   - toggleLanguage()
   - saveBookmark()
   ========================================================================== */

"use strict";

// Global application state
const state = {
  schemes: [],
  filteredSchemes: [],
  bookmarks: loadStoredArray("sarkari_bookmarks"),
  compareList: [],
  language: localStorage.getItem("sarkari_lang") || "en",
  theme: localStorage.getItem("sarkari_theme") || "light",
  savedOnly: false,
  selectedLevel: "all",
  lastFocusedElement: null,
};

const MAX_COMPARE = 3;

// Category definitions with simple inline SVG icons
const CATEGORIES = [
  {
    id: "Education",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  },
  {
    id: "Agriculture",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22V12"/><path d="M12 12C12 7 7 4 3 4c0 4 3 8 9 8z"/><path d="M12 12c0-5 5-8 9-8 0 4-3 8-9 8z"/></svg>`,
  },
  {
    id: "Health",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
  },
  {
    id: "Women & Child",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></svg>`,
  },
  {
    id: "Housing",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/></svg>`,
  },
  {
    id: "Employment & Skills",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`,
  },
  {
    id: "Senior Citizens",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>`,
  },
  {
    id: "Business/MSME",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l2-5h14l2 5"/><path d="M4 9v10h16V9"/><path d="M9 19v-5h6v5"/></svg>`,
  },
  {
    id: "Disability",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2"/><path d="M7 9h10l-1 4h-4v7"/><path d="M9 13l-2 7"/></svg>`,
  },
];

// Simple bilingual dictionary for English (en) and Kannada (kn)
const translations = {
  en: {
    skipToMain: "Skip to main content",
    brandName: "SarkariSahaya",
    navBrowse: "Browse",
    navEligibility: "Eligibility",
    navHowToApply: "How to Apply",
    navFaq: "FAQ",
    navSavedLabel: "Saved Schemes",
    headerCta: "Check Eligibility",
    utilityNote: "Independent citizen guide · Always verify on official .gov.in portals",
    themeDark: "Dark mode",
    themeLight: "Light mode",
    heroEyebrow: "Central & Karnataka Public Welfare Guide",
    heroTitle: "Find the right government scheme for you and your family.",
    heroSubtitle:
      "Plain-language guides covering benefits, eligibility, required documents, and direct official links — in English and Kannada.",
    searchLabel: "Search government schemes",
    searchBtn: "Search",
    heroCaption: "Built for students, farmers, women, workers, seniors, and small businesses.",
    statTotal: "Listed Schemes",
    statBreakdown: "Coverage",
    statCategories: "Categories",
    statPortals: "Application Mode",
    statOfficial: "Official .gov.in Portals",
    categoriesTitle: "Browse by category",
    categoriesDesc: "Pick a life area to see relevant Central and Karnataka State schemes.",
    schemesTitle: "Explore government schemes",
    savedOnlyBtn: "Saved Only",
    resetFilters: "Reset filters",
    filterSearch: "Search",
    filterCategory: "Category",
    filterBeneficiary: "Beneficiary",
    filterHelpType: "Help Type",
    filterLevel: "Government Level",
    optAllCategories: "All categories",
    optAllPeople: "Everyone",
    optAllHelp: "All types",
    levelAll: "All",
    levelCentral: "Central",
    levelState: "State (Karnataka)",
    emptyTitle: "No matching schemes found",
    emptyDesc: 'Try clearing a filter or searching with a broader word like "loan", "farmer", or "student".',
    eligEyebrow: "Quick Self-Check",
    eligTitle: "Am I Eligible?",
    eligDesc:
      "Enter basic details below to see schemes you may qualify for, along with a clear reason for each match. No data leaves your device.",
    eligAge: "Age (years)",
    eligGender: "Gender",
    optPreferNot: "Prefer not to say / Any",
    optFemale: "Female",
    optMale: "Male",
    optOther: "Other / Transgender",
    eligOccupation: "Occupation",
    eligIncome: "Annual Family Income (₹)",
    eligCategory: "Category",
    eligState: "State",
    eligSubmit: "Show matching schemes",
    eligClear: "Clear results",
    eligDisclaimer:
      "This is a preliminary guide only. Final eligibility is verified by the concerned government department.",
    eligResultsTitle: "Your matched schemes",
    eligPrompt: 'Fill in your details and click "Show matching schemes" to see personalized suggestions.',
    guideTitle: "How to apply in 4 simple steps",
    guideDesc: "Most Central and Karnataka schemes follow the same straightforward process.",
    step1Title: "Check eligibility first",
    step1Text: "Read the scheme's income, age, and state rules carefully before collecting documents or applying.",
    step2Title: "Keep key documents ready",
    step2Text: "Ensure your name and date of birth match across Aadhaar, bank passbook, and ration or income certificates.",
    step3Title: "Apply only on official portals",
    step3Text: "Use official .gov.in / .nic.in websites or authorized Grama One, Karnataka One, or CSC centres.",
    step4Title: "Save receipt & track status",
    step4Text: "Keep your acknowledgment number safe to check approval updates and Aadhaar-linked DBT transfers.",
    commonDocsTitle: "Common documents you may need",
    docAadhaar: "Aadhaar Card",
    docAadhaarDesc: "Linked with an active mobile number for OTP and e-KYC.",
    docBank: "Bank Passbook",
    docBankDesc: "Aadhaar-seeded (DBT enabled) savings account in beneficiary's name.",
    docRation: "Ration Card",
    docRationDesc: "BPL, APL, or Antyodaya card showing family members.",
    docIncome: "Income Certificate",
    docIncomeDesc: "Issued by Tahsildar / Nada Kacheri with valid RD number.",
    docCaste: "Caste / Disability Certificate",
    docCasteDesc: "Required for reserved category scholarships, quotas, or UDID benefits.",
    docLand: "Land or Study Records",
    docLandDesc: "RTC/Pahani for farm schemes; mark sheets and fee receipts for scholarships.",
    scamTitle: "Scam warning: Never pay anyone to apply",
    scamText:
      'Government scheme applications are free on official .gov.in and .nic.in portals. Never share your OTP, ATM PIN, or bank password with strangers calling about "guaranteed approval" or "bonus transfers."',
    faqTitle: "Frequently asked questions",
    faq1Q: "Do I need to pay any fee or agent commission to apply?",
    faq1A:
      "No. Applying online on official portals is free. If you visit an authorized Grama One, Karnataka One, or CSC centre for help filling forms, only pay the small government-prescribed service fee and always ask for a printed receipt.",
    faq2Q: "How do I check if a website is genuinely official?",
    faq2A:
      "Official Indian government portals almost always end in .gov.in or .nic.in. Beware of suspicious links received on WhatsApp, SMS, or social media asking for upfront registration fees or card details.",
    faq3Q: "What is Aadhaar-seeding (DBT) and why does it matter?",
    faq3A:
      "Most cash benefits such as PM-KISAN, Gruha Lakshmi, and scholarships are sent directly using your Aadhaar number mapped to your bank account via NPCI. Ask your bank branch to confirm Aadhaar-DBT seeding if payments fail.",
    faq4Q: "Are the amounts and deadlines on SarkariSahaya always final?",
    faq4A:
      'Governments periodically revise income ceilings, interest rates, and application windows. Use the "Last verified" date as a reference and always confirm current rules on the official portal link provided in each scheme.',
    faq5Q: "How are my saved bookmarks stored?",
    faq5A:
      "Bookmarks are saved privately inside your own browser using localStorage. We do not require an account, password, or Aadhaar number to use SarkariSahaya.",
    footerDisclaimer:
      "SarkariSahaya is an independent informational guide built to help citizens discover government welfare schemes easily. It is not affiliated with any government department or agency.",
    footerPortals: "Official Portals",
    footerFeedback: "Contact / Suggest a correction",
    feedbackLabel: "Your feedback or scheme update",
    feedbackBtn: "Send note",
    footerCopy: "© 2026 SarkariSahaya. Informational use only — verify details on official portals.",
    backToTop: "Back to top ↑",
    clearBtn: "Clear",
    compareNowBtn: "Compare side by side",
    compareModalTitle: "Compare schemes side by side",
    catAgriculture: "Agriculture",
    catEducation: "Education",
    catHealth: "Health",
    catWomen: "Women & Child",
    catHousing: "Housing",
    catBusiness: "Business/MSME",
    viewDetails: "View details",
    benefitLabel: "Benefit",
    compareBtn: "Compare",
    comparedBtn: "Added",
    shareBtn: "Share",
    bookmarkAdd: "Save scheme",
    bookmarkRemove: "Remove saved scheme",
    officialPortal: "Official portal",
    helplineLabel: "Helpline",
    verifiedLabel: "Last verified",
    overviewHeading: "Overview",
    benefitsHeading: "Benefits",
    eligibilityHeading: "Who is eligible",
    documentsHeading: "Documents required",
    howToApplyHeading: "How to apply (step by step)",
    schemeCountSuffix: "schemes",
    showingPrefix: "Showing",
    ofText: "of",
    savedToastAdded: "Saved to your bookmarks.",
    savedToastRemoved: "Removed from bookmarks.",
    compareMaxToast: "You can compare up to 3 schemes at a time.",
    feedbackThanks: "Thank you — your note has been recorded locally for review.",
    feedbackError: "Please enter at least 6 characters.",
    whyMatch: "Why you match:",
    categoryMap: {
      Education: "Education",
      Agriculture: "Agriculture",
      Health: "Health",
      "Women & Child": "Women & Child",
      Housing: "Housing",
      "Employment & Skills": "Employment & Skills",
      "Senior Citizens": "Senior Citizens",
      "Business/MSME": "Business/MSME",
      Disability: "Disability",
    },
    helpTypeMap: {
      money: "Direct money",
      loan: "Loan",
      subsidy: "Subsidy",
      insurance: "Insurance",
      pension: "Pension",
      scholarship: "Scholarship",
      housing: "Housing",
      food: "Food support",
      "skill training": "Skill training",
    },
  },
  kn: {
    skipToMain: "ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ",
    brandName: "ಸರ್ಕಾರಿ ಸಹಾಯ",
    navBrowse: "ಯೋಜನೆಗಳು",
    navEligibility: "ಅರ್ಹತೆ",
    navHowToApply: "ಅರ್ಜಿ ವಿಧಾನ",
    navFaq: "ಪ್ರಶ್ನೋತ್ತರ",
    navSavedLabel: "ಉಳಿಸಿದ ಯೋಜನೆಗಳು",
    headerCta: "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ",
    utilityNote: "ಸ್ವತಂತ್ರ ನಾಗರಿಕ ಮಾರ್ಗದರ್ಶಿ · ಯಾವಾಗಲೂ ಅಧಿಕೃತ .gov.in ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದೃಢಪಡಿಸಿ",
    themeDark: "ಡಾರ್ಕ್ ಮೋಡ್",
    themeLight: "ಲೈಟ್ ಮೋಡ್",
    heroEyebrow: "ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ ಸಾರ್ವಜನಿಕ ಕಲ್ಯಾಣ ಮಾರ್ಗದರ್ಶಿ",
    heroTitle: "ನಿಮಗೆ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ಸರಿಯಾದ ಸರ್ಕಾರಿ ಯೋಜನೆಯನ್ನು ಹುಡುಕಿ.",
    heroSubtitle:
      "ಸೌಲಭ್ಯಗಳು, ಅರ್ಹತೆ, ಬೇಕಾಗುವ ದಾಖಲೆಗಳು ಮತ್ತು ಅಧಿಕೃತ ಲಿಂಕ್‌ಗಳ ಸರಳ ಮಾಹಿತಿ — ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ.",
    searchLabel: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ",
    searchBtn: "ಹುಡುಕಿ",
    heroCaption: "ವಿದ್ಯಾರ್ಥಿಗಳು, ರೈತರು, ಮಹಿಳೆಯರು, ಕಾರ್ಮಿಕರು, ಹಿರಿಯ ನಾಗರಿಕರು ಮತ್ತು ಸಣ್ಣ ವ್ಯಾಪಾರಿಗಳಿಗಾಗಿ.",
    statTotal: "ಪಟ್ಟಿ ಮಾಡಿದ ಯೋಜನೆಗಳು",
    statBreakdown: "ವ್ಯಾಪ್ತಿ",
    statCategories: "ವಿಭಾಗಗಳು",
    statPortals: "ಅರ್ಜಿ ವಿಧಾನ",
    statOfficial: "ಅಧಿಕೃತ .gov.in ಪೋರ್ಟಲ್",
    categoriesTitle: "ವಿಭಾಗದ ಪ್ರಕಾರ ಹುಡುಕಿ",
    categoriesDesc: "ಸಂಬಂಧಿತ ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ ರಾಜ್ಯ ಯೋಜನೆಗಳನ್ನು ನೋಡಲು ಒಂದು ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    schemesTitle: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ",
    savedOnlyBtn: "ಉಳಿಸಿದವು ಮಾತ್ರ",
    resetFilters: "ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ",
    filterSearch: "ಹುಡುಕಿ",
    filterCategory: "ವಿಭಾಗ",
    filterBeneficiary: "ಫಲಾನುಭವಿ",
    filterHelpType: "ಸಹಾಯದ ಪ್ರಕಾರ",
    filterLevel: "ಸರ್ಕಾರದ ಮಟ್ಟ",
    optAllCategories: "ಎಲ್ಲಾ ವಿಭಾಗಗಳು",
    optAllPeople: "ಎಲ್ಲರೂ",
    optAllHelp: "ಎಲ್ಲಾ ಪ್ರಕಾರಗಳು",
    levelAll: "ಎಲ್ಲಾ",
    levelCentral: "ಕೇಂದ್ರ",
    levelState: "ಕರ್ನಾಟಕ ರಾಜ್ಯ",
    emptyTitle: "ಯಾವುದೇ ಯೋಜನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ",
    emptyDesc: "ದಯವಿಟ್ಟು ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ ಅಥವಾ ಬೇರೆ ಪದವನ್ನು ಬಳಸಿ ಹುಡುಕಿ.",
    eligEyebrow: "ತ್ವರಿತ ಸ್ವಯಂ-ಪರಿಶೀಲನೆ",
    eligTitle: "ನಾನು ಅರ್ಹನೇ?",
    eligDesc:
      "ನಿಮಗೆ ಹೊಂದಾಣಿಕೆಯಾಗುವ ಯೋಜನೆಗಳನ್ನು ಮತ್ತು ಕಾರಣವನ್ನು ತಿಳಿಯಲು ಕೆಳಗಿನ ಮೂಲ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.",
    eligAge: "ವಯಸ್ಸು (ವರ್ಷಗಳು)",
    eligGender: "ಲಿಂಗ",
    optPreferNot: "ಯಾವುದಾದರೂ",
    optFemale: "ಮಹಿಳೆ",
    optMale: "ಪುರುಷ",
    optOther: "ಇತರೆ / ತೃತೀಯಲಿಂಗಿ",
    eligOccupation: "ವೃತ್ತಿ",
    eligIncome: "ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ (₹)",
    eligCategory: "ವರ್ಗ",
    eligState: "ರಾಜ್ಯ",
    eligSubmit: "ಹೊಂದಾಣಿಕೆಯ ಯೋಜನೆಗಳನ್ನು ತೋರಿಸಿ",
    eligClear: "ತೆರವುಗೊಳಿಸಿ",
    eligDisclaimer: "ಇದು ಪ್ರಾಥಮಿಕ ಮಾರ್ಗದರ್ಶಿ ಮಾತ್ರ. ಅಂತಿಮ ಅರ್ಹತೆಯನ್ನು ಸಂಬಂಧಿತ ಸರ್ಕಾರಿ ಇಲಾಖೆಯು ಪರಿಶೀಲಿಸುತ್ತದೆ.",
    eligResultsTitle: "ನಿಮಗೆ ಹೊಂದಾಣಿಕೆಯಾಗುವ ಯೋಜನೆಗಳು",
    eligPrompt: "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ ಮತ್ತು ಹೊಂದಾಣಿಕೆಯ ಯೋಜನೆಗಳನ್ನು ನೋಡಲು ಬಟನ್ ಒತ್ತಿ.",
    guideTitle: "4 ಸರಳ ಹಂತಗಳಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ",
    guideDesc: "ಬಹುತೇಕ ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ ಯೋಜನೆಗಳು ಇದೇ ಸರಳ ಪ್ರಕ್ರಿಯೆಯನ್ನು ಅನುಸರಿಸುತ್ತವೆ.",
    step1Title: "ಮೊದಲು ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ",
    step1Text: "ದಾಖಲೆಗಳನ್ನು ಸಂಗ್ರಹಿಸುವ ಮೊದಲು ಆದಾಯ, ವಯಸ್ಸು ಮತ್ತು ರಾಜ್ಯದ ನಿಯಮಗಳನ್ನು ಓದಿ.",
    step2Title: "ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ",
    step2Text: "ಆಧಾರ್, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಮತ್ತು ರೇಷನ್/ಆದಾಯ ಪ್ರಮಾಣಪತ್ರದಲ್ಲಿ ಹೆಸರು ಒಂದೇ ರೀತಿ ಇರಲಿ.",
    step3Title: "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಮಾತ್ರ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ",
    step3Text: "ಅಧಿಕೃತ .gov.in / .nic.in ವೆಬ್‌ಸೈಟ್ ಅಥವಾ ಗ್ರಾಮ ಒನ್ / ಕರ್ನಾಟಕ ಒನ್ / ಸಿಎಸ್‌ಸಿ ಕೇಂದ್ರಗಳನ್ನು ಬಳಸಿ.",
    step4Title: "ರಶೀದಿ ಉಳಿಸಿ ಮತ್ತು ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ",
    step4Text: "ಅನುಮೋದನೆ ಮತ್ತು ಡಿಬಿಟಿ ಪಾವತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಸ್ವೀಕೃತಿ ಸಂಖ್ಯೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿಡಿ.",
    commonDocsTitle: "ಸಾಮಾನ್ಯವಾಗಿ ಬೇಕಾಗುವ ದಾಖಲೆಗಳು",
    docAadhaar: "ಆಧಾರ್ ಕಾರ್ಡ್",
    docAadhaarDesc: "ಓಟಿಪಿ ಮತ್ತು ಇ-ಕೆವೈಸಿಗಾಗಿ ಸಕ್ರಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಲಿಂಕ್ ಆಗಿರಬೇಕು.",
    docBank: "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್",
    docBankDesc: "ಫಲಾನುಭವಿಯ ಹೆಸರಿನಲ್ಲಿರುವ ಆಧಾರ್-ಸೀಡೆಡ್ (ಡಿಬಿಟಿ) ಬ್ಯಾಂಕ್ ಖಾತೆ.",
    docRation: "ರೇಷನ್ ಕಾರ್ಡ್",
    docRationDesc: "ಕುಟುಂಬದ ಸದಸ್ಯರ ವಿವರಗಳನ್ನು ಹೊಂದಿರುವ ಬಿಪಿಎಲ್, ಎಪಿಎಲ್ ಅಥವಾ ಅಂತ್ಯೋದಯ ಕಾರ್ಡ್.",
    docIncome: "ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ",
    docIncomeDesc: "ಮಾನ್ಯ ಆರ್‌ಡಿ ಸಂಖ್ಯೆ ಇರುವ ತಹಶೀಲ್ದಾರ್ / ನಾಡಕಚೇರಿ ಪ್ರಮಾಣಪತ್ರ.",
    docCaste: "ಜಾತಿ / ಅಂಗವಿಕಲತೆ ಪ್ರಮಾಣಪತ್ರ",
    docCasteDesc: "ಮೀಸಲಾತಿ ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಯುಡಿಐಡಿ ಸೌಲಭ್ಯಗಳಿಗಾಗಿ.",
    docLand: "ಭೂಮಿ ಅಥವಾ ವಿದ್ಯಾಭ್ಯಾಸ ದಾಖಲೆಗಳು",
    docLandDesc: "ಕೃಷಿ ಯೋಜನೆಗೆ ಪಹಣಿ (RTC); ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಅಂಕಪಟ್ಟಿ ಮತ್ತು ಶುಲ್ಕ ರಶೀದಿ.",
    scamTitle: "ವಂಚನೆ ಎಚ್ಚರಿಕೆ: ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಯಾರಿಗೂ ಹಣ ನೀಡಬೇಡಿ",
    scamText:
      "ಅಧಿಕೃತ .gov.in ಮತ್ತು .nic.in ಪೋರ್ಟಲ್‌ಗಳಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಕೆ ಉಚಿತವಾಗಿದೆ. ಅಪರಿಚಿತರೊಂದಿಗೆ ನಿಮ್ಮ OTP, ATM PIN ಅಥವಾ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.",
    faqTitle: "ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು",
    faq1Q: "ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಏಜೆಂಟ್ ಶುಲ್ಕ ನೀಡಬೇಕೇ?",
    faq1A:
      "ಇಲ್ಲ. ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗಳಲ್ಲಿ ಆನ್‌ಲೈನ್ ಅರ್ಜಿ ಉಚಿತ. ಗ್ರಾಮ ಒನ್, ಕರ್ನಾಟಕ ಒನ್ ಅಥವಾ ಸಿಎಸ್‌ಸಿ ಕೇಂದ್ರಗಳಲ್ಲಿ ಕೇವಲ ನಿಗದಿತ ಸೇವಾ ಶುಲ್ಕ ನೀಡಿ ರಶೀದಿ ಪಡೆಯಿರಿ.",
    faq2Q: "ವೆಬ್‌ಸೈಟ್ ಅಧಿಕೃತವೇ ಎಂದು ಹೇಗೆ ತಿಳಿಯುವುದು?",
    faq2A:
      "ಅಧಿಕೃತ ಭಾರತ ಸರ್ಕಾರದ ವೆಬ್‌ಸೈಟ್‌ಗಳು .gov.in ಅಥವಾ .nic.in ನಲ್ಲಿ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ. ವಾಟ್ಸಾಪ್ ಅಥವಾ ಎಸ್‌ಎಂಎಸ್‌ನಲ್ಲಿ ಬರುವ ಅಪರಿಚಿತ ಲಿಂಕ್‌ಗಳನ್ನು ನಂಬಬೇಡಿ.",
    faq3Q: "ಆಧಾರ್-ಸೀಡಿಂಗ್ (DBT) ಎಂದರೇನು?",
    faq3A:
      "ಪಿಎಂ-ಕಿಸಾನ್, ಗೃಹ ಲಕ್ಷ್ಮೀ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನದ ಹಣವು ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೇರವಾಗಿ ಜಮೆಯಾಗುತ್ತದೆ. ಪಾವತಿ ವಿಫಲವಾದರೆ ಬ್ಯಾಂಕಿನಲ್ಲಿ ಎನ್‌ಪಿಸಿಐ ಸೀಡಿಂಗ್ ಪರಿಶೀಲಿಸಿ.",
    faq4Q: "ಇಲ್ಲಿನ ಮೊತ್ತ ಮತ್ತು ದಿನಾಂಕಗಳು ಅಂತಿಮವೇ?",
    faq4A:
      "ಸರ್ಕಾರವು ನಿಯಮಗಳು ಮತ್ತು ಮೊತ್ತವನ್ನು ಬದಲಾಯಿಸಬಹುದು. ಯಾವಾಗಲೂ ಪ್ರತಿ ಯೋಜನೆಯ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಲಿಂಕ್‌ನಲ್ಲಿ ಇತ್ತೀಚಿನ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
    faq5Q: "ನಾನು ಉಳಿಸಿದ ಯೋಜನೆಗಳು ಎಲ್ಲಿ ಸಂಗ್ರಹವಾಗುತ್ತವೆ?",
    faq5A:
      "ಉಳಿಸಿದ ಯೋಜನೆಗಳು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನ localStorage ನಲ್ಲಿ ಖಾಸಗಿಯಾಗಿ ಉಳಿಯುತ್ತವೆ. ಯಾವುದೇ ಖಾತೆ ಅಥವಾ ಆಧಾರ್ ಸಂಖ್ಯೆ ಅಗತ್ಯವಿಲ್ಲ.",
    footerDisclaimer:
      "ಸರ್ಕಾರಿ ಸಹಾಯ ಒಂದು ಸ್ವತಂತ್ರ ಮಾಹಿತಿ ಮಾರ್ಗದರ್ಶಿಯಾಗಿದ್ದು, ಯಾವುದೇ ಸರ್ಕಾರಿ ಇಲಾಖೆಗೆ ಸಂಬಂಧಿಸಿಲ್ಲ.",
    footerPortals: "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗಳು",
    footerFeedback: "ಸಂಪರ್ಕ / ತಿದ್ದುಪಡಿ ಸೂಚಿಸಿ",
    feedbackLabel: "ನಿಮ್ಮ ಸಲಹೆ ಅಥವಾ ಮಾಹಿತಿ",
    feedbackBtn: "ಕಳುಹಿಸಿ",
    footerCopy: "© 2026 ಸರ್ಕಾರಿ ಸಹಾಯ. ಮಾಹಿತಿ ಉದ್ದೇಶಕ್ಕಾಗಿ ಮಾತ್ರ — ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದೃಢಪಡಿಸಿ.",
    backToTop: "ಮೇಲಕ್ಕೆ ಹೋಗಿ ↑",
    clearBtn: "ತೆರವುಗೊಳಿಸಿ",
    compareNowBtn: "ಹೋಲಿಕೆ ಮಾಡಿ",
    compareModalTitle: "ಯೋಜನೆಗಳನ್ನು ಪಕ್ಕಪಕ್ಕದಲ್ಲಿ ಹೋಲಿಸಿ",
    catAgriculture: "ಕೃಷಿ",
    catEducation: "ಶಿಕ್ಷಣ",
    catHealth: "ಆರೋಗ್ಯ",
    catWomen: "ಮಹಿಳೆ ಮತ್ತು ಮಕ್ಕಳು",
    catHousing: "ವಸತಿ",
    catBusiness: "ವ್ಯಾಪಾರ / ಎಂಎಸ್‌ಎಂಇ",
    viewDetails: "ವಿವರಗಳನ್ನು ನೋಡಿ",
    benefitLabel: "ಸೌಲಭ್ಯ",
    compareBtn: "ಹೋಲಿಸಿ",
    comparedBtn: "ಸೇರಿಸಲಾಗಿದೆ",
    shareBtn: "ಹಂಚಿಕೊಳ್ಳಿ",
    bookmarkAdd: "ಯೋಜನೆ ಉಳಿಸಿ",
    bookmarkRemove: "ಉಳಿಸಿದ ಪಟ್ಟಿಯಿಂದ ತೆಗೆಯಿರಿ",
    officialPortal: "ಅಧಿಕೃತ ಪೋರ್ಟಲ್",
    helplineLabel: "ಸಹಾಯವಾಣಿ",
    verifiedLabel: "ಕೊನೆಯದಾಗಿ ಪರಿಶೀಲಿಸಿದ್ದು",
    overviewHeading: "ಸಾರಾಂಶ",
    benefitsHeading: "ಸೌಲಭ್ಯಗಳು",
    eligibilityHeading: "ಯಾರು ಅರ್ಹರು",
    documentsHeading: "ಬೇಕಾಗುವ ದಾಖಲೆಗಳು",
    howToApplyHeading: "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಹಂತಗಳು",
    schemeCountSuffix: "ಯೋಜನೆಗಳು",
    showingPrefix: "ತೋರಿಸುತ್ತಿರುವುದು",
    ofText: "ಒಟ್ಟು",
    savedToastAdded: "ನಿಮ್ಮ ಉಳಿಸಿದ ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗಿದೆ.",
    savedToastRemoved: "ಉಳಿಸಿದ ಪಟ್ಟಿಯಿಂದ ತೆಗೆಯಲಾಗಿದೆ.",
    compareMaxToast: "ಒಮ್ಮೆ ಗರಿಷ್ಠ 3 ಯೋಜನೆಗಳನ್ನು ಮಾತ್ರ ಹೋಲಿಸಬಹುದು.",
    feedbackThanks: "ಧನ್ಯವಾದಗಳು — ನಿಮ್ಮ ಸಲಹೆಯನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ.",
    feedbackError: "ದಯವಿಟ್ಟು ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳನ್ನು ನಮೂದಿಸಿ.",
    whyMatch: "ಹೊಂದಾಣಿಕೆ ಕಾರಣ:",
    categoryMap: {
      Education: "ಶಿಕ್ಷಣ",
      Agriculture: "ಕೃಷಿ",
      Health: "ಆರೋಗ್ಯ",
      "Women & Child": "ಮಹಿಳೆ ಮತ್ತು ಮಕ್ಕಳು",
      Housing: "ವಸತಿ",
      "Employment & Skills": "ಉದ್ಯೋಗ ಮತ್ತು ಕೌಶಲ್ಯ",
      "Senior Citizens": "ಹಿರಿಯ ನಾಗರಿಕರು",
      "Business/MSME": "ವ್ಯಾಪಾರ / ಎಂಎಸ್‌ಎಂಇ",
      Disability: "ಅಂಗವಿಕಲತೆ",
    },
    helpTypeMap: {
      money: "ನೇರ ಹಣ",
      loan: "ಸಾಲ",
      subsidy: "ಸಬ್ಸಿಡಿ",
      insurance: "ವಿಮೆ",
      pension: "ಪಿಂಚಣಿ",
      scholarship: "ವಿದ್ಯಾರ್ಥಿವೇತನ",
      housing: "ವಸತಿ",
      food: "ಆಹಾರ ಸಹಾಯ",
      "skill training": "ಕೌಶಲ್ಯ ತರಬೇತಿ",
    },
  },
};

/* Helper: safely escape text before inserting into HTML */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadStoredArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function t(key) {
  const dict = translations[state.language] || translations.en;
  return dict[key] ?? translations.en[key] ?? key;
}

function getSchemeName(scheme) {
  return state.language === "kn" && scheme.nameKannada ? scheme.nameKannada : scheme.name;
}

function getLevelLabel(level) {
  return level === "state" ? t("levelState") : t("levelCentral");
}

function getCategoryLabel(category) {
  return t("categoryMap")[category] || category;
}

function getHelpTypeLabel(helpType) {
  return t("helpTypeMap")[helpType] || helpType;
}

function getWhatsAppShareUrl(scheme) {
  const text = `${getSchemeName(scheme)} — ${scheme.benefitBadge || scheme.helpType}. Official portal: ${scheme.officialLink}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

let toastTimer = null;
function showToast(message) {
  const toastEl = document.getElementById("toast");
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

/* ==========================================================================
   1. loadSchemes() — Fetch schemes.json and initialize UI
   ========================================================================== */
async function loadSchemes() {
  const grid = document.getElementById("schemes-grid");
  const summary = document.getElementById("results-summary");

  try {
    const response = await fetch("./schemes.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    state.schemes = Array.isArray(data) ? data : [];
    state.filteredSchemes = [...state.schemes];

    updateSummaryStats();
    renderCategoryGrid();
    applyFilters();
    updateBookmarkCounts();
  } catch (err) {
    console.error("Failed to load schemes.json:", err);
    if (grid) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>Could not load scheme data</h3>
          <p>Make sure schemes.json is served over a local web server (e.g., Live Server or Vite).</p>
        </div>
      `;
    }
    if (summary) summary.textContent = "Unable to load schemes.";
  }
}

function updateSummaryStats() {
  const total = state.schemes.length;
  const centralCount = state.schemes.filter((s) => s.level === "central").length;
  const stateCount = state.schemes.filter((s) => s.level === "state").length;

  const totalEl = document.getElementById("stat-total-count");
  const breakdownEl = document.getElementById("stat-breakdown");
  if (totalEl) totalEl.textContent = String(total);
  if (breakdownEl) {
    breakdownEl.textContent =
      state.language === "kn"
        ? `${centralCount} ಕೇಂದ್ರ · ${stateCount} ರಾಜ್ಯ`
        : `${centralCount} Central · ${stateCount} KA`;
  }
}

function renderCategoryGrid() {
  const container = document.getElementById("categories-grid");
  if (!container) return;

  const activeCategory = document.getElementById("filter-category")?.value || "all";

  container.innerHTML = CATEGORIES.map((cat) => {
    const count = state.schemes.filter((s) => s.category === cat.id).length;
    const isActive = activeCategory === cat.id;
    return `
      <button
        type="button"
        class="category-card ${isActive ? "active" : ""}"
        data-category="${escapeHtml(cat.id)}"
        role="listitem"
        aria-pressed="${isActive}"
      >
        <span class="cat-icon-wrap">${cat.icon}</span>
        <span class="cat-name">${escapeHtml(getCategoryLabel(cat.id))}</span>
        <span class="cat-count tabular">${count} ${escapeHtml(t("schemeCountSuffix"))}</span>
      </button>
    `;
  }).join("");

  container.querySelectorAll(".category-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const catSelect = document.getElementById("filter-category");
      if (catSelect) {
        catSelect.value = btn.dataset.category;
      }
      state.savedOnly = false;
      updateSavedToggleUI();
      applyFilters();
      document.getElementById("schemes-section")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

/* ==========================================================================
   2. renderCards() — Render scheme cards grid safely
   ========================================================================== */
function renderCards(list) {
  const grid = document.getElementById("schemes-grid");
  const emptyState = document.getElementById("empty-state");
  const summary = document.getElementById("results-summary");
  if (!grid || !emptyState) return;

  if (summary) {
    summary.textContent = `${t("showingPrefix")} ${list.length} ${t("ofText")} ${state.schemes.length} ${t("schemeCountSuffix")}`;
  }

  if (list.length === 0) {
    grid.innerHTML = "";
    const emptyTitleEl = emptyState.querySelector("h3");
    const emptyDescEl = emptyState.querySelector("p");
    const emptyBtnEl = document.getElementById("empty-reset-btn");
    if (state.savedOnly && state.bookmarks.length === 0) {
      if (emptyTitleEl) {
        emptyTitleEl.textContent =
          state.language === "kn"
            ? "ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಯೋಜನೆಗಳನ್ನು ಉಳಿಸಿಲ್ಲ"
            : "You haven't saved any schemes yet";
      }
      if (emptyDescEl) {
        emptyDescEl.textContent =
          state.language === "kn"
            ? "ನಿಮಗೆ ಬೇಕಾದ ಯೋಜನೆಗಳನ್ನು ನಂತರ ನೋಡಲು ಬುಕ್‌ಮಾರ್ಕ್ ಐಕಾನ್ ಒತ್ತಿ."
            : "Turn off Saved Only to browse all schemes, or click the bookmark icon on any card to save it here.";
      }
      if (emptyBtnEl) {
        emptyBtnEl.textContent = state.language === "kn" ? "ಎಲ್ಲಾ ಯೋಜನೆಗಳನ್ನು ತೋರಿಸಿ" : "Show all schemes";
      }
    } else {
      if (emptyTitleEl) emptyTitleEl.textContent = t("emptyTitle");
      if (emptyDescEl) emptyDescEl.textContent = t("emptyDesc");
      if (emptyBtnEl) emptyBtnEl.textContent = t("resetFilters");
    }
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  grid.innerHTML = list
    .map((scheme) => {
      const isBookmarked = state.bookmarks.includes(scheme.id);
      const isCompared = state.compareList.includes(scheme.id);
      const displayName = getSchemeName(scheme);
      const levelClass = scheme.level === "state" ? "is-state" : "";

      return `
        <article class="scheme-card" data-scheme-id="${escapeHtml(scheme.id)}">
          <div class="card-meta-row">
            <p class="meta-line">
              <span class="meta-level ${levelClass}">${escapeHtml(getLevelLabel(scheme.level))}</span>
              <span aria-hidden="true"> · </span>
              <span>${escapeHtml(getCategoryLabel(scheme.category))}</span>
              <span aria-hidden="true"> · </span>
              <span>${escapeHtml(getHelpTypeLabel(scheme.helpType))}</span>
            </p>
            <div class="card-icon-actions">
              <button
                type="button"
                class="icon-btn bookmark-btn ${isBookmarked ? "active" : ""}"
                data-id="${escapeHtml(scheme.id)}"
                aria-label="${escapeHtml(isBookmarked ? t("bookmarkRemove") : t("bookmarkAdd"))}"
                aria-pressed="${isBookmarked}"
                title="${escapeHtml(isBookmarked ? t("bookmarkRemove") : t("bookmarkAdd"))}"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="${isBookmarked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
              </button>
              <a
                href="${escapeHtml(getWhatsAppShareUrl(scheme))}"
                target="_blank"
                rel="noopener noreferrer"
                class="icon-btn"
                aria-label="Share ${escapeHtml(displayName)} on WhatsApp"
                title="Share on WhatsApp"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </a>
            </div>
          </div>

          <h3 class="scheme-title">${escapeHtml(displayName)}</h3>
          <p class="scheme-desc">${escapeHtml(scheme.shortDescription)}</p>

          <div class="scheme-benefit-row">
            <span class="benefit-label">${escapeHtml(t("benefitLabel"))}</span>
            <span class="benefit-value tabular">${escapeHtml(scheme.benefitBadge || scheme.helpType)}</span>
          </div>

          <div class="card-footer">
            <button type="button" class="btn btn-primary btn-sm view-details-btn" data-id="${escapeHtml(scheme.id)}">
              ${escapeHtml(t("viewDetails"))}
            </button>
            <button
              type="button"
              class="compare-toggle ${isCompared ? "active" : ""}"
              data-id="${escapeHtml(scheme.id)}"
              aria-pressed="${isCompared}"
            >
              <span>${isCompared ? "✓" : "+"}</span>
              <span>${escapeHtml(isCompared ? t("comparedBtn") : t("compareBtn"))}</span>
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  // Bind card action handlers
  grid.querySelectorAll(".view-details-btn").forEach((btn) => {
    btn.addEventListener("click", () => openDetailModal(btn.dataset.id));
  });

  grid.querySelectorAll(".bookmark-btn").forEach((btn) => {
    btn.addEventListener("click", () => saveBookmark(btn.dataset.id));
  });

  grid.querySelectorAll(".compare-toggle").forEach((btn) => {
    btn.addEventListener("click", () => toggleCompare(btn.dataset.id));
  });
}

/* ==========================================================================
   3. applyFilters() — Instant filtering by search, category, beneficiary,
      help type, government level, and saved-only toggle
   ========================================================================== */
function applyFilters() {
  const query = (document.getElementById("filter-search")?.value || "").trim().toLowerCase();
  const category = document.getElementById("filter-category")?.value || "all";
  const beneficiary = document.getElementById("filter-beneficiary")?.value || "all";
  const helpType = document.getElementById("filter-helptype")?.value || "all";
  const level = state.selectedLevel;

  state.filteredSchemes = state.schemes.filter((scheme) => {
    if (state.savedOnly && !state.bookmarks.includes(scheme.id)) return false;
    if (category !== "all" && scheme.category !== category) return false;
    if (level !== "all" && scheme.level !== level) return false;
    if (helpType !== "all" && scheme.helpType !== helpType) return false;

    if (beneficiary !== "all") {
      const list = Array.isArray(scheme.beneficiaries)
        ? scheme.beneficiaries.map((b) => b.toLowerCase())
        : [];
      if (!list.includes(beneficiary.toLowerCase())) return false;
    }

    if (query) {
      const haystack = [
        scheme.name,
        scheme.nameKannada,
        scheme.category,
        scheme.helpType,
        scheme.shortDescription,
        scheme.benefits,
        scheme.benefitBadge,
        ...(scheme.beneficiaries || []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  renderCategoryGrid();
  renderCards(state.filteredSchemes);
}

function resetAllFilters() {
  const searchEl = document.getElementById("filter-search");
  const heroSearchEl = document.getElementById("hero-search-input");
  const catEl = document.getElementById("filter-category");
  const benEl = document.getElementById("filter-beneficiary");
  const helpEl = document.getElementById("filter-helptype");

  if (searchEl) searchEl.value = "";
  if (heroSearchEl) heroSearchEl.value = "";
  if (catEl) catEl.value = "all";
  if (benEl) benEl.value = "all";
  if (helpEl) helpEl.value = "all";

  state.selectedLevel = "all";
  state.savedOnly = false;
  updateLevelButtons();
  updateSavedToggleUI();
  applyFilters();
}

function updateLevelButtons() {
  document.querySelectorAll("#level-segmented .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.level === state.selectedLevel);
  });
}

function updateSavedToggleUI() {
  const btn = document.getElementById("toggle-saved-filter");
  if (btn) btn.setAttribute("aria-pressed", String(state.savedOnly));
}

function exitSavedIfEmpty() {
  if (state.savedOnly && state.bookmarks.length === 0) {
    state.savedOnly = false;
    updateSavedToggleUI();
  }
}

/* ==========================================================================
   4. saveBookmark() — Save or remove schemes in localStorage
   ========================================================================== */
function saveBookmark(schemeId) {
  const idx = state.bookmarks.indexOf(schemeId);
  if (idx >= 0) {
    state.bookmarks.splice(idx, 1);
    showToast(t("savedToastRemoved"));
  } else {
    state.bookmarks.push(schemeId);
    showToast(t("savedToastAdded"));
  }

  localStorage.setItem("sarkari_bookmarks", JSON.stringify(state.bookmarks));
  updateBookmarkCounts();
  applyFilters();

  // Sync button state inside open detail modal if needed
  const modalBookmarkBtn = document.getElementById("modal-bookmark-btn");
  if (modalBookmarkBtn && modalBookmarkBtn.dataset.id === schemeId) {
    const saved = state.bookmarks.includes(schemeId);
    modalBookmarkBtn.textContent = saved ? t("bookmarkRemove") : t("bookmarkAdd");
    modalBookmarkBtn.setAttribute("aria-pressed", String(saved));
  }
}

function updateBookmarkCounts() {
  const count = String(state.bookmarks.length);
  ["nav-saved-count", "mobile-saved-count", "filter-saved-count"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = count;
  });
}

/* ==========================================================================
   5. Compare up to 3 schemes side by side
   ========================================================================== */
function toggleCompare(schemeId) {
  const idx = state.compareList.indexOf(schemeId);
  if (idx >= 0) {
    state.compareList.splice(idx, 1);
  } else {
    if (state.compareList.length >= MAX_COMPARE) {
      showToast(t("compareMaxToast"));
      return;
    }
    state.compareList.push(schemeId);
  }

  updateCompareTray();
  renderCards(state.filteredSchemes);
}

function updateCompareTray() {
  const tray = document.getElementById("compare-tray");
  const countEl = document.getElementById("compare-tray-count");
  const namesEl = document.getElementById("compare-tray-names");
  if (!tray || !countEl || !namesEl) return;

  if (state.compareList.length === 0) {
    tray.hidden = true;
    return;
  }

  tray.hidden = false;
  countEl.textContent = `${state.compareList.length}/${MAX_COMPARE} selected`;
  const names = state.compareList
    .map((id) => state.schemes.find((s) => s.id === id))
    .filter(Boolean)
    .map((s) => getSchemeName(s));
  namesEl.textContent = names.join(" · ");
}

function openCompareModal() {
  const selected = state.compareList
    .map((id) => state.schemes.find((s) => s.id === id))
    .filter(Boolean);
  if (selected.length === 0) return;

  const body = document.getElementById("compare-modal-body");
  if (!body) return;

  const headers = selected.map((s) => `<th>${escapeHtml(getSchemeName(s))}</th>`).join("");

  const buildRow = (label, getter) => `
    <tr>
      <th scope="row">${escapeHtml(label)}</th>
      ${selected.map((s) => `<td>${getter(s)}</td>`).join("")}
    </tr>
  `;

  body.innerHTML = `
    <div class="compare-scroll">
      <table class="compare-table">
        <thead>
          <tr>
            <th scope="col">Feature</th>
            ${headers}
          </tr>
        </thead>
        <tbody>
          ${buildRow(t("filterLevel"), (s) => escapeHtml(getLevelLabel(s.level)))}
          ${buildRow(t("filterCategory"), (s) => escapeHtml(getCategoryLabel(s.category)))}
          ${buildRow(t("filterHelpType"), (s) => escapeHtml(getHelpTypeLabel(s.helpType)))}
          ${buildRow(t("benefitLabel"), (s) => `<strong>${escapeHtml(s.benefitBadge || "")}</strong><br>${escapeHtml(s.benefits)}`)}
          ${buildRow(t("eligibilityHeading"), (s) => escapeHtml((s.eligibility || [])[0] || "Check official site"))}
          ${buildRow(t("documentsHeading"), (s) => escapeHtml((s.documents || []).join(", ")))}
          ${buildRow(t("helplineLabel"), (s) => `<span class="tabular">${escapeHtml(s.helpline || "—")}</span>`)}
          ${buildRow(t("verifiedLabel"), (s) => `<span class="tabular">${escapeHtml(s.lastVerified || "—")}</span>`)}
          ${buildRow(
            t("officialPortal"),
            (s) =>
              `<a href="${escapeHtml(s.officialLink)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                new URL(s.officialLink).hostname
              )} ↗</a>`
          )}
        </tbody>
      </table>
    </div>
  `;

  showModal("compare-modal");
}

/* ==========================================================================
   6. Scheme Detail Modal
   ========================================================================== */
function openDetailModal(schemeId) {
  const scheme = state.schemes.find((s) => s.id === schemeId);
  if (!scheme) return;

  const metaEl = document.getElementById("modal-meta");
  const titleEl = document.getElementById("modal-title");
  const bodyEl = document.getElementById("modal-body");
  const footerEl = document.getElementById("modal-footer");
  if (!metaEl || !titleEl || !bodyEl || !footerEl) return;

  const isBookmarked = state.bookmarks.includes(scheme.id);

  metaEl.innerHTML = `
    <span class="meta-level ${scheme.level === "state" ? "is-state" : ""}">${escapeHtml(getLevelLabel(scheme.level))}</span>
    <span aria-hidden="true"> · </span>
    <span>${escapeHtml(getCategoryLabel(scheme.category))}</span>
    <span aria-hidden="true"> · </span>
    <span>${escapeHtml(getHelpTypeLabel(scheme.helpType))}</span>
  `;
  titleEl.textContent = getSchemeName(scheme);

  const secondaryName =
    state.language === "en" && scheme.nameKannada
      ? `<p class="muted">${escapeHtml(scheme.nameKannada)}</p>`
      : state.language === "kn"
      ? `<p class="muted">${escapeHtml(scheme.name)}</p>`
      : "";

  bodyEl.innerHTML = `
    ${secondaryName}
    <div class="modal-section">
      <h3>${escapeHtml(t("overviewHeading"))}</h3>
      <p>${escapeHtml(scheme.shortDescription)}</p>
    </div>

    <div class="modal-benefit-box">
      <h3>${escapeHtml(t("benefitsHeading"))}</h3>
      <p><strong>${escapeHtml(scheme.benefitBadge || "")}</strong> — ${escapeHtml(scheme.benefits)}</p>
    </div>

    <div class="modal-facts-row">
      <div>
        <span class="fact-label">${escapeHtml(t("helplineLabel"))}</span>
        <span class="fact-value tabular">${escapeHtml(scheme.helpline || "Check official portal")}</span>
      </div>
      <div>
        <span class="fact-label">${escapeHtml(t("verifiedLabel"))}</span>
        <span class="fact-value tabular">${escapeHtml(scheme.lastVerified || "Check official site")}</span>
      </div>
      <div>
        <span class="fact-label">${escapeHtml(t("filterBeneficiary"))}</span>
        <span class="fact-value">${escapeHtml((scheme.beneficiaries || []).join(", "))}</span>
      </div>
    </div>

    <div class="modal-section">
      <h3>${escapeHtml(t("eligibilityHeading"))}</h3>
      <ul class="modal-list">
        ${(scheme.eligibility || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>

    <div class="modal-section">
      <h3>${escapeHtml(t("documentsHeading"))}</h3>
      <ul class="modal-list">
        ${(scheme.documents || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>

    <div class="modal-section">
      <h3>${escapeHtml(t("howToApplyHeading"))}</h3>
      <ol class="modal-list">
        ${(scheme.howToApply || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ol>
    </div>
  `;

  footerEl.innerHTML = `
    <div class="modal-footer-group">
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        id="modal-bookmark-btn"
        data-id="${escapeHtml(scheme.id)}"
        aria-pressed="${isBookmarked}"
      >
        ${escapeHtml(isBookmarked ? t("bookmarkRemove") : t("bookmarkAdd"))}
      </button>
      <a
        href="${escapeHtml(getWhatsAppShareUrl(scheme))}"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-secondary btn-sm"
      >
        ${escapeHtml(t("shareBtn"))} (WhatsApp)
      </a>
    </div>
    <a
      href="${escapeHtml(scheme.officialLink)}"
      target="_blank"
      rel="noopener noreferrer"
      class="btn btn-primary btn-sm"
    >
      ${escapeHtml(t("officialPortal"))} ↗
    </a>
  `;

  document.getElementById("modal-bookmark-btn")?.addEventListener("click", () => saveBookmark(scheme.id));

  showModal("detail-modal");
}

function showModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  state.lastFocusedElement = document.activeElement;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  const closeBtn = modal.querySelector(".icon-close-btn");
  if (closeBtn) closeBtn.focus();
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = "";
  if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
    state.lastFocusedElement.focus();
  }
}

/* ==========================================================================
   7. checkEligibility() — Match user inputs against scheme criteria
   ========================================================================== */
function checkEligibility(event) {
  if (event) event.preventDefault();

  const age = Number(document.getElementById("elig-age")?.value ?? 28);
  const gender = document.getElementById("elig-gender")?.value || "any";
  const occupation = document.getElementById("elig-occupation")?.value || "other";
  const income = Number(document.getElementById("elig-income")?.value ?? 0);
  const category = document.getElementById("elig-category")?.value || "General";
  const userState = document.getElementById("elig-state")?.value || "Karnataka";

  const resultsContainer = document.getElementById("eligibility-results");
  const countEl = document.getElementById("elig-results-count");
  if (!resultsContainer) return;

  const matches = [];

  for (const scheme of state.schemes) {
    const c = scheme.criteria;
    if (!c) continue;

    // State check
    if (!c.states.includes("all") && !c.states.includes(userState)) continue;

    // Age check
    if (age < c.minAge || age > c.maxAge) continue;

    // Gender check (if user chose 'any', keep schemes open to any or show note)
    if (!c.genders.includes("any") && gender !== "any" && !c.genders.includes(gender)) continue;

    // Category check
    if (!c.categories.includes(category)) continue;

    // Income check
    if (c.maxIncome !== null && income > c.maxIncome) continue;

    // Occupation check
    if (!c.occupations.includes("any") && !c.occupations.includes(occupation)) continue;

    // Build a clear "why you match" explanation
    const reasons = [];
    if (c.states.includes("Karnataka") && userState === "Karnataka") {
      reasons.push("open to Karnataka residents");
    } else {
      reasons.push("available across India");
    }
    if (!c.occupations.includes("any")) {
      reasons.push(`fits ${occupation} profile`);
    }
    if (!c.genders.includes("any") && gender === "female") {
      reasons.push("specifically supports women/girl beneficiaries");
    }
    if (c.maxIncome !== null) {
      reasons.push(`your income is within ~₹${c.maxIncome.toLocaleString("en-IN")} guide range`);
    } else {
      reasons.push("no strict income cap listed");
    }
    if (age >= 60 && c.minAge >= 60) {
      reasons.push("designed for senior citizens");
    }

    matches.push({ scheme, reason: reasons.join(" · ") });
  }

  if (countEl) {
    countEl.textContent = `${matches.length} ${t("schemeCountSuffix")}`;
  }

  if (matches.length === 0) {
    resultsContainer.innerHTML = `<p class="muted">No direct matches found for those exact inputs. Try browsing all schemes above or checking with a broader occupation option.</p>`;
    return;
  }

  resultsContainer.innerHTML = matches
    .map(
      ({ scheme, reason }) => `
        <div class="elig-match-card">
          <p class="meta-line">
            <span class="meta-level ${scheme.level === "state" ? "is-state" : ""}">${escapeHtml(getLevelLabel(scheme.level))}</span>
            <span aria-hidden="true"> · </span>
            <span>${escapeHtml(getCategoryLabel(scheme.category))}</span>
          </p>
          <p class="elig-match-title">${escapeHtml(getSchemeName(scheme))}</p>
          <p class="elig-match-reason"><strong>${escapeHtml(t("whyMatch"))}</strong> ${escapeHtml(reason)}.</p>
          <div class="elig-match-footer">
            <span class="benefit-value tabular">${escapeHtml(scheme.benefitBadge || scheme.helpType)}</span>
            <button type="button" class="btn btn-secondary btn-sm elig-view-btn" data-id="${escapeHtml(scheme.id)}">
              ${escapeHtml(t("viewDetails"))}
            </button>
          </div>
        </div>
      `
    )
    .join("");

  resultsContainer.querySelectorAll(".elig-view-btn").forEach((btn) => {
    btn.addEventListener("click", () => openDetailModal(btn.dataset.id));
  });
}

/* ==========================================================================
   8. toggleLanguage() — Switch between English (en) and Kannada (kn)
   ========================================================================== */
function toggleLanguage() {
  state.language = state.language === "en" ? "kn" : "en";
  localStorage.setItem("sarkari_lang", state.language);
  applyLanguage();
}

function applyLanguage() {
  document.documentElement.lang = state.language === "kn" ? "kn" : "en";

  const toggleLabel = document.getElementById("lang-toggle-label");
  if (toggleLabel) {
    toggleLabel.textContent = state.language === "en" ? "ಕನ್ನಡ" : "English";
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (el.id === "nav-saved-link") {
      const label = state.language === "kn" ? "ಉಳಿಸಿದವು" : "Saved";
      el.innerHTML = `${escapeHtml(label)} (<span id="nav-saved-count">${state.bookmarks.length}</span>)`;
      return;
    }
    const translated = t(key);
    if (translated && typeof translated === "string") {
      el.textContent = translated;
    }
  });

  // Update theme toggle label to match current theme in selected language
  const themeLabel = document.getElementById("theme-toggle-label");
  if (themeLabel) {
    themeLabel.textContent = state.theme === "dark" ? t("themeLight") : t("themeDark");
  }

  updateSummaryStats();
  renderCategoryGrid();
  renderCards(state.filteredSchemes);
  updateCompareTray();
}

/* ==========================================================================
   9. Dark / Light Theme Toggle
   ========================================================================== */
function applyTheme(theme) {
  state.theme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", state.theme);
  localStorage.setItem("sarkari_theme", state.theme);

  const label = document.getElementById("theme-toggle-label");
  if (label) {
    label.textContent = state.theme === "dark" ? t("themeLight") : t("themeDark");
  }
}

/* ==========================================================================
   10. Wire up all event listeners when DOM is ready
   ========================================================================== */
function initApp() {
  applyTheme(state.theme);
  applyLanguage();

  // Language & Theme toggles
  document.getElementById("lang-toggle-btn")?.addEventListener("click", toggleLanguage);
  document.getElementById("theme-toggle-btn")?.addEventListener("click", () => {
    applyTheme(state.theme === "light" ? "dark" : "light");
  });

  // Mobile menu drawer toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Hero search synced with filter search
  const heroSearchForm = document.getElementById("hero-search-form");
  const heroSearchInput = document.getElementById("hero-search-input");
  const filterSearchInput = document.getElementById("filter-search");

  heroSearchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (filterSearchInput && heroSearchInput) {
      filterSearchInput.value = heroSearchInput.value;
    }
    exitSavedIfEmpty();
    applyFilters();
    document.getElementById("schemes-section")?.scrollIntoView({ behavior: "smooth" });
  });

  filterSearchInput?.addEventListener("input", () => {
    if (heroSearchInput) heroSearchInput.value = filterSearchInput.value;
    exitSavedIfEmpty();
    applyFilters();
  });

  // Quick chips in hero
  document.querySelectorAll("#hero-quick-chips .chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      const catSelect = document.getElementById("filter-category");
      if (catSelect) catSelect.value = chip.dataset.category;
      state.savedOnly = false;
      updateSavedToggleUI();
      applyFilters();
      document.getElementById("schemes-section")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Filter dropdowns
  ["filter-category", "filter-beneficiary", "filter-helptype"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", () => {
      exitSavedIfEmpty();
      applyFilters();
    });
  });

  // Segmented level buttons
  document.querySelectorAll("#level-segmented .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedLevel = btn.dataset.level;
      updateLevelButtons();
      exitSavedIfEmpty();
      applyFilters();
    });
  });

  // Saved-only toggle & nav links
  document.getElementById("toggle-saved-filter")?.addEventListener("click", () => {
    state.savedOnly = !state.savedOnly;
    updateSavedToggleUI();
    applyFilters();
  });

  ["nav-saved-link", "mobile-saved-link"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", () => {
      state.savedOnly = true;
      updateSavedToggleUI();
      applyFilters();
    });
  });

  // Reset filter buttons
  document.getElementById("reset-filters-btn")?.addEventListener("click", resetAllFilters);
  document.getElementById("empty-reset-btn")?.addEventListener("click", resetAllFilters);

  // Eligibility checker form
  document.getElementById("eligibility-form")?.addEventListener("submit", checkEligibility);
  document.getElementById("elig-clear-btn")?.addEventListener("click", () => {
    const res = document.getElementById("eligibility-results");
    const count = document.getElementById("elig-results-count");
    if (res) res.innerHTML = `<p class="muted">${escapeHtml(t("eligPrompt"))}</p>`;
    if (count) count.textContent = "";
  });

  // Compare tray & modal
  document.getElementById("compare-open-btn")?.addEventListener("click", openCompareModal);
  document.getElementById("compare-clear-btn")?.addEventListener("click", () => {
    state.compareList = [];
    updateCompareTray();
    renderCards(state.filteredSchemes);
  });

  // Modal close handlers
  document.getElementById("detail-close-btn")?.addEventListener("click", () => closeModal("detail-modal"));
  document.getElementById("compare-close-btn")?.addEventListener("click", () => closeModal("compare-modal"));

  ["detail-modal", "compare-modal"].forEach((modalId) => {
    const backdrop = document.getElementById(modalId);
    backdrop?.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(modalId);
    });
  });

  // Keyboard Escape closes open modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal("detail-modal");
      closeModal("compare-modal");
    }
  });

  // Footer feedback validation (no alert boxes)
  document.getElementById("feedback-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("feedback-message");
    const status = document.getElementById("feedback-status");
    if (!input || !status) return;
    const text = input.value.trim();
    if (text.length < 6) {
      status.textContent = t("feedbackError");
      return;
    }
    const existing = loadStoredArray("sarkari_feedback");
    existing.push({ message: text, createdAt: new Date().toISOString() });
    localStorage.setItem("sarkari_feedback", JSON.stringify(existing));
    input.value = "";
    status.textContent = t("feedbackThanks");
  });

  // Load schemes data
  loadSchemes();
}

document.addEventListener("DOMContentLoaded", initApp);
