export type SupportedLanguage = "en" | "fr" | "pt" | "es";

export interface LanguageMeta {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  region: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: "en",
    name: "English",
    nativeName: "English",
    region: "Global / Anglophone Africa",
  },
  {
    code: "fr",
    name: "French",
    nativeName: "Français",
    region: "Afrique Francophone / Global",
  },
  {
    code: "pt",
    name: "Portuguese",
    nativeName: "Português",
    region: "África Lusófona / Global",
  },
  {
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    region: "Guinea Ecuatorial / Global",
  },
];

export const SECTION_TITLES_TRANSLATED: Record<
  SupportedLanguage,
  Record<number, { title: string; short: string }>
> = {
  en: {
    1: { title: "Introduction", short: "Introduction" },
    2: { title: "Scope and Applicability", short: "Scope & Applicability" },
    3: { title: "Information We Collect", short: "Information We Collect" },
    4: { title: "How We Collect Information", short: "How We Collect Data" },
    5: { title: "How We Use Information", short: "How We Use Data" },
    6: { title: "Legal Bases for Processing", short: "Legal Bases" },
    7: {
      title: "Customer Data Ownership and Control",
      short: "Data Ownership & Control",
    },
    8: {
      title: "Information Sharing and Disclosure",
      short: "Information Sharing",
    },
    9: { title: "Data Security", short: "Data Security" },
    10: {
      title: "Cloud Hosting and International Data Transfers",
      short: "Cloud & Data Transfers",
    },
    11: { title: "Data Retention and Deletion", short: "Retention & Deletion" },
    12: {
      title: "Cookies and Tracking Technologies",
      short: "Cookies & Tracking",
    },
    13: { title: "Privacy Rights", short: "Your Privacy Rights" },
    14: {
      title: "Nigeria Data Protection Compliance",
      short: "Nigeria Compliance (NDPA)",
    },
    15: {
      title: "Other African and International Privacy Laws",
      short: "International Privacy Laws",
    },
    16: {
      title: "Payment Processing and Financial Information",
      short: "Payments & Financial Data",
    },
    17: {
      title: "AI Features and Automated Processing",
      short: "AI & Automated Features",
    },
    18: {
      title: "Industry-Specific Privacy",
      short: "Industry Modules Privacy",
    },
    19: {
      title: "Third-Party Applications and Integrations",
      short: "Integrations & APIs",
    },
    20: { title: "Children's Privacy", short: "Children's Privacy" },
    21: {
      title: "Marketing Communications",
      short: "Marketing Communications",
    },
    22: {
      title: "Business Partners and Resellers",
      short: "Partners & Resellers",
    },
    23: {
      title: "Data Breaches and Security Incidents",
      short: "Breach Incident Response",
    },
    24: { title: "Changes to the Privacy Policy", short: "Policy Updates" },
    25: { title: "Contact and Privacy Requests", short: "Contact & DPO" },
  },
  fr: {
    1: { title: "Introduction", short: "Introduction" },
    2: { title: "Portée et Applicabilité", short: "Portée & Applicabilité" },
    3: {
      title: "Informations que Nous Collectons",
      short: "Informations Collectées",
    },
    4: {
      title: "Comment Nous Collectons les Données",
      short: "Modes de Collecte",
    },
    5: { title: "Utilisation des Données", short: "Utilisation des Données" },
    6: { title: "Bases Légales du Traitement", short: "Bases Légales" },
    7: {
      title: "Propriété et Contrôle des Données Client",
      short: "Propriété des Données",
    },
    8: {
      title: "Partage et Divulgation des Données",
      short: "Partage des Données",
    },
    9: {
      title: "Sécurité et Protection des Données",
      short: "Sécurité des Données",
    },
    10: {
      title: "Hébergement Cloud et Transferts Internationaux",
      short: "Cloud & Transferts",
    },
    11: {
      title: "Conservation et Suppression des Données",
      short: "Conservation & Suppression",
    },
    12: {
      title: "Cookies et Technologies de Suivi",
      short: "Cookies & Traceurs",
    },
    13: { title: "Droits des Personnes Concernées", short: "Vos Droits" },
    14: {
      title: "Conformité à la Loi Nigériane (NDPA 2023)",
      short: "Conformité NDPA Nigéria",
    },
    15: {
      title: "Lois Africaines et Internationales (POPIA, GDPR)",
      short: "Lois Africaines & Globales",
    },
    16: {
      title: "Paiements et Données Financières",
      short: "Paiements & Finances",
    },
    17: {
      title: "Fonctionnalités IA et Traitement Automatisé",
      short: "IA & Traitement Auto",
    },
    18: {
      title: "Confidentialité par Module Sectoriel",
      short: "Modules Sectoriels",
    },
    19: {
      title: "Applications Tiers et Intégrations API",
      short: "Intégrations & APIs",
    },
    20: {
      title: "Protection de la Vie Privée des Mineurs",
      short: "Protection des Mineurs",
    },
    21: {
      title: "Communications Marketing et Préférences",
      short: "Communications Marketing",
    },
    22: {
      title: "Partenaires Commerciaux et Revendeurs",
      short: "Partenaires & Revendeurs",
    },
    23: {
      title: "Incidents de Sécurité et Violations",
      short: "Gestion des Violations",
    },
    24: {
      title: "Modifications de la Politique de Confidentialité",
      short: "Mises à Jour",
    },
    25: {
      title: "Contact et Délégué à la Protection des Données",
      short: "Contact & DPO",
    },
  },
  pt: {
    1: { title: "Introdução", short: "Introdução" },
    2: { title: "Escopo e Aplicabilidade", short: "Escopo & Aplicabilidade" },
    3: { title: "Informações que Coletamos", short: "Informações Coletadas" },
    4: { title: "Como Coletamos Informações", short: "Métodos de Coleta" },
    5: {
      title: "Como Utilizamos as Informações",
      short: "Uso das Informações",
    },
    6: { title: "Bases Legais para Processamento", short: "Bases Legais" },
    7: {
      title: "Propriedade e Controle dos Dados do Cliente",
      short: "Propriedade dos Dados",
    },
    8: {
      title: "Compartilhamento e Divulgação de Dados",
      short: "Compartilhamento",
    },
    9: { title: "Segurança e Proteção de Dados", short: "Segurança de Dados" },
    10: {
      title: "Hospedagem em Nuvem e Transferências Internacionais",
      short: "Nuvem & Transferências",
    },
    11: { title: "Retenção e Exclusão de Dados", short: "Retenção & Exclusão" },
    12: {
      title: "Cookies e Tecnologias de Rastreamento",
      short: "Cookies & Rastreio",
    },
    13: {
      title: "Direitos de Privacidade dos Titulares",
      short: "Seus Direitos",
    },
    14: {
      title: "Conformidade com a Lei da Nigéria (NDPA 2023)",
      short: "Conformidade NDPA",
    },
    15: {
      title: "Leis de Privacidade Africanas e Internacionais",
      short: "Leis Internacionais",
    },
    16: {
      title: "Processamento de Pagamentos e Dados Financeiros",
      short: "Pagamentos & Finanças",
    },
    17: {
      title: "Recursos de IA e Processamento Automatizado",
      short: "Recursos de IA",
    },
    18: {
      title: "Privacidade Específica por Setor e Módulo",
      short: "Módulos Setoriais",
    },
    19: {
      title: "Aplicações de Terceiros e Integrações de API",
      short: "Integrações & APIs",
    },
    20: {
      title: "Privacidade de Crianças e Menores",
      short: "Privacidade de Menores",
    },
    21: { title: "Comunicações de Marketing", short: "Comunicações Marketing" },
    22: {
      title: "Parceiros Comerciais e Revendedores",
      short: "Parceiros & Revendedores",
    },
    23: {
      title: "Violações de Dados e Gestão de Incidentes",
      short: "Incidentes de Segurança",
    },
    24: {
      title: "Alterações nesta Política de Privacidade",
      short: "Atualizações da Política",
    },
    25: {
      title: "Contato e Encarregado de Proteção de Dados (DPO)",
      short: "Contato & DPO",
    },
  },
  es: {
    1: { title: "Introducción", short: "Introducción" },
    2: { title: "Alcance y Aplicabilidad", short: "Alcance & Aplicabilidad" },
    3: {
      title: "Información que Recopilamos",
      short: "Información Recopilada",
    },
    4: {
      title: "Cómo Recopilamos la Información",
      short: "Métodos de Recopilación",
    },
    5: {
      title: "Cómo Utilizamos la Información",
      short: "Uso de la Información",
    },
    6: { title: "Bases Legales del Tratamiento", short: "Bases Legales" },
    7: {
      title: "Propiedad y Control de los Datos del Cliente",
      short: "Propiedad de los Datos",
    },
    8: {
      title: "Compartición y Divulgación de Datos",
      short: "Compartición de Datos",
    },
    9: {
      title: "Seguridad y Protección de Datos",
      short: "Seguridad de Datos",
    },
    10: {
      title: "Alojamiento en la Nube y Transferencias Internacionales",
      short: "Nube & Transferencias",
    },
    11: {
      title: "Retención y Supresión de Datos",
      short: "Retención & Supresión",
    },
    12: {
      title: "Cookies y Tecnologías de Rastreo",
      short: "Cookies & Rastreo",
    },
    13: { title: "Derechos de los Titulares de Datos", short: "Sus Derechos" },
    14: {
      title: "Cumplimiento de la Ley de Nigeria (NDPA 2023)",
      short: "Cumplimiento NDPA",
    },
    15: {
      title: "Leyes de Privacidad Africanas e Internacionales",
      short: "Leyes Internacionales",
    },
    16: {
      title: "Procesamiento de Pagos y Datos Financieros",
      short: "Pagos & Finanzas",
    },
    17: {
      title: "Funciones de IA y Procesamiento Automatizado",
      short: "Funciones de IA",
    },
    18: {
      title: "Privacidad por Módulos Sectoriales",
      short: "Módulos Sectoriales",
    },
    19: {
      title: "Aplicaciones de Terceros e Integraciones API",
      short: "Integraciones & APIs",
    },
    20: { title: "Privacidad de Menores", short: "Privacidad de Menores" },
    21: {
      title: "Comunicaciones de Marketing",
      short: "Comunicaciones Marketing",
    },
    22: {
      title: "Socios Comerciales y Distribuidores",
      short: "Socios & Distribuidores",
    },
    23: {
      title: "Violaciones de Datos e Incidentes de Seguridad",
      short: "Incidentes de Seguridad",
    },
    24: {
      title: "Modificaciones a la Política de Privacidad",
      short: "Actualizaciones",
    },
    25: {
      title: "Contacto y Delegado de Protección de Datos (DPO)",
      short: "Contacto & DPO",
    },
  },
};

export const TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    // Header
    "header.banner":
      "Global Registry - Official MsmeBooks Certified Partner Ecosystem for Finance & Tax, Technology & POS, Advisory & Consulting",
    "header.complianceNotice":
      "Nigeria Data Protection Act (NDPA 2023) Aligned",
    "header.navPolicy": "Privacy Policy",
    "header.navRights": "Rights Centre",
    "header.navTrust": "Trust & Security",
    "header.navLegal": "Legal Hub",
    "header.navFaq": "FAQ",
    "header.privacyRequest": "Privacy Request",
    "header.masterPrompt": "Master Prompt",
    "header.searchPolicy": "Search Policy Sections",
    "header.read": "read",
    "header.selectLanguage": "Select Language",

    // Connection & Offline
    "connection.online": "Online",
    "connection.offline": "Offline Mode",
    "connection.cached": "Cached Locally",
    "connection.offlineBanner":
      "Operating in Offline Mode — All 25 policy sections, rights forms, and legal schedules are locally cached and fully accessible.",
    "connection.statusTitle": "Network & Cache Status",
    "connection.statusDesc":
      "MsmeBooks is built for resilience across Pan-African and international networks with comprehensive offline caching.",
    "connection.allSectionsCached": "25 Legal Sections Cached",
    "connection.rightsFormReady": "Offline Rights Queue Active",
    "connection.simulateOffline": "Simulate Offline Mode",
    "connection.reconnected": "Connection Restored · Sync Active",
    "connection.lostConnection": "Connection Lost — Offline Cache Active",

    "hero.kicker": "MsmeBooks Legal Governance",
    "hero.kickerSub": "Enterprise Pan-African SaaS Trust Framework",
    "hero.title1": "Your Privacy.",
    "hero.title2": "Our Responsibility.",
    "hero.subtitle": "MsmeBooks Privacy Policy",
    "hero.quote":
      "At MsmeBooks, we understand that your business information is valuable. We are committed to transparency, responsible data practices and protecting the personal and business information entrusted to our platform.",
    "hero.effective": "Effective:",
    "hero.lastUpdated": "Last Updated:",
    "hero.version": "Version:",
    "hero.downloadBtn": "Download Policy Document",
    "hero.printBtn": "Print Policy",
    "hero.contactDpoBtn": "Contact DPO Office",
    "hero.trustGuarantee": "Data Trust Guarantee",
    "hero.panAfricanSaas": "Pan-African SaaS Architecture",
    "hero.verified": "Verified",
    "hero.p1Title": "Cryptographic Defense",
    "hero.p1Desc":
      "AES-256 ledger encryption at rest & TLS 1.3 protocol with strict forward secrecy in transit.",
    "hero.p2Title": "Sole Customer Ownership",
    "hero.p2Desc":
      "You own 100% of your business data. Continuous export in CSV, Excel, and PDF formats.",
    "hero.p3Title": "Pan-African & Global Compliance",
    "hero.p3Desc":
      "Fully aligned with NDPA 2023 (Nigeria), POPIA (South Africa), Kenya DPA & GDPR.",
    "hero.noSale": "No Selling of Personal Data",
    "hero.zeroAi": "Zero Model Training on PII",

    // Pillars
    "pillars.kicker": "Core Data Governance Principles",
    "pillars.title": "Built on Three Pillars of Trust",
    "pillars.subtitle":
      "Our privacy framework is engineered directly into our accounting, POS, inventory, and payroll systems.",
    "pillars.transparencyTitle": "Transparency",
    "pillars.transparencyTag": "Total Clarity in Processing",
    "pillars.transparencyDesc":
      "Understand how information is collected, used and managed across MsmeBooks services.",
    "pillars.transparencyMetric": "Explicit Lawful Bases",
    "pillars.transparencyAction": "Read Collection Scope",
    "pillars.controlTitle": "Data Control",
    "pillars.controlTag": "Customer Autonomy & Portability",
    "pillars.controlDesc":
      "Explore the choices and rights available to you regarding your personal information.",
    "pillars.controlMetric": "100% Exportable Ledgers",
    "pillars.controlAction": "Review Ownership Terms",
    "pillars.securityTitle": "Security",
    "pillars.securityTag": "Defense-in-Depth Architecture",
    "pillars.securityDesc":
      "Learn about the safeguards used to protect information entrusted to the platform.",
    "pillars.securityMetric": "AES-256 & TLS 1.3",
    "pillars.securityAction": "Inspect Security Controls",

    // Policy
    "policy.toc": "Table of Contents",
    "policy.browseSections": "Browse Sections",
    "policy.closeMenu": "Close Menu",
    "policy.searchSections": "Search 25 policy sections...",
    "policy.clear": "Clear",
    "policy.filterByTopic": "Filter By Topic",
    "policy.all": "All",
    "policy.overview": "Overview",
    "policy.dataDetails": "Data Details",
    "policy.govRights": "Governance & Rights",
    "policy.compModules": "Compliance & Modules",
    "policy.opsContact": "Operations & Contact",
    "policy.sectionsLabel": "Sections",
    "policy.activeOf": "of 25 Active",
    "policy.backToTop": "Back to Top",
    "policy.submitRequest": "Submit Request →",
    "policy.dpoOfficeInquiries": "Privacy Office Inquiries",
    "policy.dpoInquiriesHelp":
      "Need immediate data clarification or legal assistance? Contact our Data Protection Officer:",
    "policy.scheduleTitle": "MsmeBooks Statutory Data Retention Schedule",
    "policy.scheduleSub": "NDPA 2023 & Fiscal Tax Mandates",
    "policy.cookieBannerTitle": "Configure Your Browser Cookies",
    "policy.cookieBannerDesc":
      "Choose which non-essential cookies are active on your device.",
    "policy.cookieBtn": "Cookie Preferences",
    "policy.exerciseRightsTitle": "Exercise Your Privacy Rights",
    "policy.exerciseRightsDesc":
      "Request data access, rectification, or complete tenant erasure with our automated intake workflow.",
    "policy.openRightsBtn": "Open Rights Centre",
    "policy.supervisoryBody":
      "Official Supervisory Body: Nigeria Data Protection Commission (NDPC)",
    "policy.govNotice": "Governance Notice:",

    // Rights Centre
    "rights.kicker": "Interactive Data Subject Portal",
    "rights.title": "Privacy & Data Rights Centre",
    "rights.subtitle":
      "Exercise your statutory rights with zero friction. Every request is logged with an encrypted tracking reference, acknowledged within 24 hours, and resolved within 30 calendar days.",
    "rights.card1Title": "Request a Copy of My Personal Data",
    "rights.card1Sub": "Right to Data Portability & Access",
    "rights.card1Desc":
      "Obtain an encrypted machine-readable export (JSON/CSV/PDF) of your account credentials, login telemetry, and personal records.",
    "rights.card1Btn": "Initiate Access Request",
    "rights.card2Title": "Correct My Personal Information",
    "rights.card2Sub": "Right to Rectification",
    "rights.card2Desc":
      "Notify our compliance desk of outdated or inaccurate personal details, tax identifiers, or corporate profile records.",
    "rights.card2Btn": "Update Information",
    "rights.card3Title": "Request Deletion of Personal Information",
    "rights.card3Sub": "Right to Erasure ('Right to be Forgotten')",
    "rights.card3Desc":
      "Submit a formal request to purge personal identification details from our records, subject to statutory tax retention rules.",
    "rights.card3Btn": "Request Deletion",
    "rights.card4Title": "Manage Cookie Preferences",
    "rights.card4Sub": "Consent Control Center",
    "rights.card4Desc":
      "Review and toggle analytical tags, functional preferences, and marketing beacons active on your browser.",
    "rights.card4Btn": "Configure Cookies",
    "rights.card5Title": "Submit a Privacy Complaint",
    "rights.card5Sub": "Grievance & NDPC Escalation",
    "rights.card5Desc":
      "Escalate concerns regarding unauthorized communications, suspected data misuse, or unmet statutory obligations.",
    "rights.card5Btn": "File Formal Complaint",
    "rights.card6Title": "Contact the Privacy Team & DPO",
    "rights.card6Sub": "Direct Legal Communication",
    "rights.card6Desc":
      "Direct inquiries to our qualified Data Protection Officer and compliance counsel regarding enterprise DPAs or cross-border audits.",
    "rights.card6Btn": "Message Privacy Desk",
    "rights.zeroExposure":
      "Zero Public Data Exposure: Identity verification required prior to record modification or extraction. No sensitive data exposed in public URLs.",
    "rights.sla": "Response SLA: ≤ 30 Days",
    "rights.encrypted": "Encrypted Queue",

    // Legal
    "legal.kicker": "Comprehensive Governance Suite",
    "legal.title": "Legal Information & Trust Resources",
    "legal.subtitle":
      "Our Privacy Policy works in tandem with our Master Services Agreement, Data Processing Agreement (DPA), and cybersecurity whitepapers to provide enterprise-grade commercial clarity.",
    "legal.viewDetails": "View Details",

    // FAQ
    "faq.kicker": "Common Questions Answered",
    "faq.title": "Frequently Asked Privacy Questions",
    "faq.subtitle":
      "Direct, legally verified answers regarding customer records, cloud hosting, AI features, and data ownership.",
    "faq.searchPlaceholder": "Search privacy questions...",
    "faq.calloutTitle":
      "Need specific clarification for your enterprise audit?",
    "faq.calloutDesc":
      "Our Data Protection Officer and compliance counsel are available for direct review.",
    "faq.emailDpo": "Email DPO Team",

    // Footer
    "footer.desc":
      "MsmeBooks is the all-in-one cloud accounting, Point of Sale (POS), inventory, and business management SaaS platform empowering micro, small, and medium enterprises across Africa and globally.",
    "footer.products": "Products & Modules",
    "footer.resources": "Resources & Trust",
    "footer.legal": "Legal Governance",
    "footer.rightsReserved": "All rights reserved.",
    "footer.ndpaCompliant": "Nigeria Data Protection Act 2023 Compliant",
    "footer.submitRequest": "Submit Privacy Request",
    "footer.backToTop": "Back to Top",

    // Live Chat & Support
    "chat.floatingButton": "Live Chat",
    "chat.online": "Online",
    "chat.title": "MsmeBooks Support Desk",
    "chat.subtitle": "Privacy, Compliance & Technical Help",
    "chat.replyTime": "Replies typically under 3 mins",
    "chat.agentsOnline": "2 Support Agents Online",
    "chat.tabChat": "Live Chat",
    "chat.tabChannels": "Direct Channels",
    "chat.tabFaq": "Instant Help",
    "chat.greeting":
      "Welcome to MsmeBooks Support! How can our compliance and technical team assist your business today?",
    "chat.chip1": "Ask about NDPA Data Rights",
    "chat.chip2": "How to export financial ledgers",
    "chat.chip3": "AES-256 Security Details",
    "chat.chip4": "Connect with DPO Office",
    "chat.inputPlaceholder": "Type your inquiry or message...",
    "chat.send": "Send",
    "chat.typing": "Amina K. is typing...",
    "chat.whatsapp": "WhatsApp Support Desk",
    "chat.whatsappDesc": "Instant chat with our Lagos support team",
    "chat.phone": "Lagos Phone Hotline",
    "chat.phoneDesc": "+234 (0) 1 888 6763 (Mon-Fri 8am-6pm WAT)",
    "chat.email": "Official DPO Office Email",
    "chat.emailDesc": "Formal regulatory and compliance filings",
    "chat.close": "Close Live Chat",

    // Modal
    "modal.title": "MsmeBooks Privacy Rights Desk",
    "modal.subtitle": "Statutory Data Subject Request Workflow",
    "modal.successTitle": "Request Securely Logged",
    "modal.successDesc":
      "Your privacy request has been encrypted and assigned to the MsmeBooks Data Protection Officer.",
    "modal.refLabel": "Statutory Tracking Reference",
    "modal.keepRefNotice":
      "Please save this reference number. Official verification and resolution will be communicated within statutory deadlines.",
    "modal.closeBtn": "Done & Close",
    "modal.reqType": "Request Type",
    "modal.fullName": "Full Legal Name",
    "modal.email": "Corporate / Business Email",
    "modal.phone": "Telephone (WhatsApp Enabled)",
    "modal.businessName": "Business / Organization Name",
    "modal.role": "Role in Organization",
    "modal.details": "Specific Request Details",
    "modal.detailsPlaceholder":
      "Describe the specific records, adjustments, or clarifications you require...",
    "modal.identityConfirm":
      "I confirm under penalty of law that I am the authorized data subject or designated corporate officer entitled to make this request.",
    "modal.submitBtn": "Submit Encrypted Request",
    "modal.submitting": "Encrypting & Submitting...",
    "modal.feeNotice":
      "Statutory SAR Notice: Standard requests are completely free of charge under NDPA 2023 Section 34.",
    "modal.errorRequired": "Please complete all required fields.",
    "modal.errorIdentity":
      "Please confirm identity acknowledgment before submitting.",

    // Cookie Preferences Modal
    "cookie.title": "Cookie & Tracking Preferences",
    "cookie.subtitle": "Manage Local Storage & Analytics Consent",
    "cookie.saved":
      "Your cookie consent preferences have been updated and saved!",
    "cookie.intro":
      "MsmeBooks respects your digital sovereignty. Customize which categories of cookies and browser storage you permit on your device.",
    "cookie.essentialTitle": "Strictly Necessary Cookies",
    "cookie.essentialDesc":
      "Required for secure user authentication, role enforcement, CSRF protection, and multi-tenant ledger isolation.",
    "cookie.alwaysActive": "Always Active (Statutory)",
    "cookie.functionalTitle": "Functional & Currency Preferences",
    "cookie.functionalDesc":
      "Remembers language choice, active reporting currency, theme mode, and cached legal schedules.",
    "cookie.analyticsTitle": "Analytical & Telemetry Metrics",
    "cookie.analyticsDesc":
      "Helps us assess interface performance and detect bugs. All metrics are aggregated with IP anonymization.",
    "cookie.marketingTitle": "Marketing & External Beacons",
    "cookie.marketingDesc":
      "Used to measure effectiveness of promotional campaigns across Pan-African channels. Disabled by default.",
    "cookie.saveBtn": "Save Preferences",
    "cookie.acceptAll": "Accept All Cookies",
    "cookie.rejectOptional": "Reject Non-Essential",

    // Hero Metrics
    "hero.metrics.title":
      "Pan-African SaaS Transaction & Fiscal Governance Metrics",
    "hero.metrics.desc":
      "Live financial figures dynamically converted to your selected reporting currency",
    "hero.metrics.msmeVolume": "MSME Transactions Handled",
    "hero.metrics.msmeBase": "Base: ₦50B Across 14 Markets",
    "hero.metrics.dailyFlow": "Daily Reconciled Flow",
    "hero.metrics.dailyBase": "Over ₦420M Reconciled Daily",
    "hero.metrics.ndpaFine": "NDPA Statutory Fine Cap",
    "hero.metrics.ndpaBase": "Statutory Max: ₦10M (Sec 48)",
    "hero.metrics.rightsFee": "Data Subject Rights Fee",
    "hero.metrics.freeSar": "Free SAR Filings for Users",

    // Legal Documents
    "legal.doc.terms.title": "Terms and Conditions",
    "legal.doc.terms.desc":
      "Standard master service terms governing subscription licenses, acceptable use, and platform access.",
    "legal.doc.terms.summary":
      "Governs platform licensing, payment commitments, uptime service levels, account termination rules, and limitation of liability.",
    "legal.doc.dpa.title": "Data Processing Agreement (DPA)",
    "legal.doc.dpa.desc":
      "Contractual provisions establishing processor duties when MsmeBooks processes customer business data.",
    "legal.doc.dpa.summary":
      "Mandatory contract for enterprise and business clients outlining GDPR/NDPA processor responsibilities, subprocessor vetting, security controls, and audit commitments.",
    "legal.doc.cookie.title": "Cookie Policy",
    "legal.doc.cookie.desc":
      "Comprehensive breakdown of technical cookies, analytical tags, and local storage tokens utilized.",
    "legal.doc.cookie.summary":
      "Lists all first-party and third-party cookies, expiration durations, and browser-based management instructions.",
    "legal.doc.security.title": "Security & Trust Overview",
    "legal.doc.security.desc":
      "Detailed architecture review of encryption, physical hosting, DDoS protection, and backup protocols.",
    "legal.doc.security.summary":
      "Technical whitepaper covering our defense-in-depth architecture, TLS 1.3 encryption, AES-256 storage, and vulnerability testing.",
    "legal.doc.refund.title": "Refund Policy",
    "legal.doc.refund.desc":
      "Fair terms governing billing disputes, subscription cancellations, and prorated refund eligibility.",
    "legal.doc.refund.summary":
      "Details our 14-day evaluation guarantee, renewal billing notices, and cancellation procedures.",
    "legal.doc.subprocessors.title": "Subprocessor Directory",
    "legal.doc.subprocessors.desc":
      "Approved third-party infrastructure and service vendors supporting the MsmeBooks SaaS platform.",
    "legal.doc.subprocessors.summary":
      "Official registry of cloud hosting, CDN, transactional email, and payment gateway infrastructure partners.",
    "legal.doc.reseller.title": "Partner & Reseller Agreement",
    "legal.doc.reseller.desc":
      "Confidentiality and governance standards for accounting firms and regional distributors.",
    "legal.doc.reseller.summary":
      "Establishes compliance and client data isolation requirements for certified bookkeepers, accountants, and software resellers.",
    "legal.doc.aup.title": "Acceptable Use Policy (AUP)",
    "legal.doc.aup.desc":
      "Rules regarding prohibited financial activities, fraudulent billing, and system abuse.",
    "legal.doc.aup.summary":
      "Defines strict restrictions against using MsmeBooks for pyramid schemes, money laundering, unsolicited bulk spamming, or hacking attempts.",
  },
  fr: {
    // Header
    "header.banner":
      "Registre mondial - Écosystème officiel de partenaires certifiés MsmeBooks : finance et fiscalité, technologie et PDV, conseil",
    "header.complianceNotice":
      "Conforme à la loi sur la protection des données du Nigéria (NDPA 2023)",
    "header.navPolicy": "Politique de Confidentialité",
    "header.navRights": "Portail des Droits",
    "header.navTrust": "Sécurité & Confiance",
    "header.navLegal": "Pôle Juridique",
    "header.navFaq": "FAQ",
    "header.privacyRequest": "Demande de Droits",
    "header.masterPrompt": "Spécification Développeur",
    "header.searchPolicy": "Rechercher dans la Politique",
    "header.read": "lu",
    "header.selectLanguage": "Choisir la Langue",

    // Connection & Offline
    "connection.online": "En ligne",
    "connection.offline": "Mode Hors-ligne",
    "connection.cached": "En cache local",
    "connection.offlineBanner":
      "Fonctionnement en mode hors-ligne — Les 25 sections juridiques, formulaires et calendriers sont en cache local et totalement accessibles.",
    "connection.statusTitle": "État du Réseau et Cache",
    "connection.statusDesc":
      "MsmeBooks est conçu pour résister aux coupures réseau en Afrique et dans le monde grâce au cache local.",
    "connection.allSectionsCached": "25 Sections Juridiques en Cache",
    "connection.rightsFormReady": "File d'attente de droits hors-ligne active",
    "connection.simulateOffline": "Simuler le mode hors-ligne",
    "connection.reconnected": "Connexion rétablie · Synchronisation active",
    "connection.lostConnection": "Connexion perdue — Cache hors-ligne actif",

    // Hero
    "hero.kicker": "Gouvernance Juridique MsmeBooks",
    "hero.kickerSub": "Cadre de Confiance SaaS Panafricain d'Entreprise",
    "hero.title1": "Votre Confidentialité.",
    "hero.title2": "Notre Responsabilité.",
    "hero.subtitle": "Politique de Confidentialité MsmeBooks",
    "hero.quote":
      "Chez MsmeBooks, nous comprenons la valeur inestimable de vos données d'entreprise. Nous nous engageons fermement à la transparence, à des pratiques responsables et à la protection rigoureuse de toutes les informations confiées à notre plateforme.",
    "hero.effective": "Date d'entrée en vigueur :",
    "hero.lastUpdated": "Dernière mise à jour :",
    "hero.version": "Version :",
    "hero.downloadBtn": "Télécharger le Document",
    "hero.printBtn": "Imprimer la Politique",
    "hero.contactDpoBtn": "Contacter le DPO",
    "hero.trustGuarantee": "Garantie de Sécurité des Données",
    "hero.panAfricanSaas": "Architecture SaaS Panafricaine",
    "hero.verified": "Vérifié",
    "hero.p1Title": "Défense Cryptographique",
    "hero.p1Desc":
      "Chiffrement AES-256 des registres au repos et protocole TLS 1.3 avec confidentialité persistante en transit.",
    "hero.p2Title": "Propriété Exclusive du Client",
    "hero.p2Desc":
      "Vous possédez 100% de vos données d'entreprise. Export continu aux formats CSV, Excel et PDF.",
    "hero.p3Title": "Conformité Panafricaine & Mondiale",
    "hero.p3Desc":
      "Totalement aligné avec la NDPA 2023 (Nigéria), POPIA (Afrique du Sud), Kenya DPA et le RGPD.",
    "hero.noSale": "Aucune Vente de Données",
    "hero.zeroAi": "Zéro Entraînement IA sur vos Données",

    // Pillars
    "pillars.kicker": "Principes Fondamentaux de Gouvernance",
    "pillars.title": "Bâti sur Trois Piliers de Confiance",
    "pillars.subtitle":
      "Notre cadre de confidentialité est directement intégré au cœur de nos moteurs de comptabilité, point de vente (POS), stocks et paie.",
    "pillars.transparencyTitle": "Transparence",
    "pillars.transparencyTag": "Clarté Totale du Traitement",
    "pillars.transparencyDesc":
      "Comprenez comment les informations sont collectées, traitées et protégées à travers les services MsmeBooks.",
    "pillars.transparencyMetric": "Bases Légales Explicites",
    "pillars.transparencyAction": "Voir le Périmètre de Collecte",
    "pillars.controlTitle": "Contrôle des Données",
    "pillars.controlTag": "Autonomie et Portabilité",
    "pillars.controlDesc":
      "Découvrez les options et les droits garantis concernant vos données d'entreprise et personnelles.",
    "pillars.controlMetric": "100% Livres Exportables",
    "pillars.controlAction": "Consulter les Conditions",
    "pillars.securityTitle": "Sécurité",
    "pillars.securityTag": "Architecture de Défense en Profondeur",
    "pillars.securityDesc":
      "Découvrez les mesures de protection strictes appliquées pour préserver l'intégrité de vos comptes.",
    "pillars.securityMetric": "AES-256 & TLS 1.3",
    "pillars.securityAction": "Inspecter les Contrôles",

    // Policy
    "policy.toc": "Table des Matières",
    "policy.browseSections": "Parcourir les Sections",
    "policy.closeMenu": "Fermer le Menu",
    "policy.searchSections": "Rechercher parmi les 25 sections...",
    "policy.clear": "Effacer",
    "policy.filterByTopic": "Filtrer par Thème",
    "policy.all": "Tous",
    "policy.overview": "Aperçu",
    "policy.dataDetails": "Détails des Données",
    "policy.govRights": "Gouvernance & Droits",
    "policy.compModules": "Conformité & Modules",
    "policy.opsContact": "Opérations & Contact",
    "policy.sectionsLabel": "Sections",
    "policy.activeOf": "sur 25 Actives",
    "policy.backToTop": "Haut de Page",
    "policy.submitRequest": "Déposer une Demande →",
    "policy.dpoOfficeInquiries": "Bureau de la Protection des Données",
    "policy.dpoInquiriesHelp":
      "Besoin d'une clarification immédiate ou d'une assistance juridique ? Contactez notre DPO :",
    "policy.scheduleTitle": "Calendrier de Rétention des Données MsmeBooks",
    "policy.scheduleSub": "Obligations Fiscales et Légales NDPA 2023",
    "policy.cookieBannerTitle": "Configurer vos Cookies de Navigation",
    "policy.cookieBannerDesc":
      "Choisissez les catégories de traceurs non essentiels autorisées sur votre appareil.",
    "policy.cookieBtn": "Préférences Cookies",
    "policy.exerciseRightsTitle": "Exercer vos Droits à la Vie Privée",
    "policy.exerciseRightsDesc":
      "Sollicitez l'accès, la rectification ou la suppression complète via notre flux sécurisé.",
    "policy.openRightsBtn": "Ouvrir le Portail des Droits",
    "policy.supervisoryBody":
      "Autorité de Contrôle : Commission Nigériane de Protection des Données (NDPC)",
    "policy.govNotice": "Note de Gouvernance :",

    // Rights Centre
    "rights.kicker": "Portail Interactif des Titulaires de Données",
    "rights.title": "Centre de Gestion des Droits de Confidentialité",
    "rights.subtitle":
      "Exercez vos droits sans friction. Chaque demande reçoit un identifiant chiffré unique, un accusé de réception sous 24h et une résolution sous 30 jours calendaires.",
    "rights.card1Title": "Demander une Copie de mes Données",
    "rights.card1Sub": "Droit à la Portabilité et à l'Accès",
    "rights.card1Desc":
      "Obtenez un export sécurisé (JSON/CSV/PDF) de vos identifiants, journaux de session et données personnelles enregistrées.",
    "rights.card1Btn": "Initier la Demande d'Accès",
    "rights.card2Title": "Rectifier mes Données Personnelles",
    "rights.card2Sub": "Droit de Rectification",
    "rights.card2Desc":
      "Signalez à notre service conformité toute coordonnée inexacte, identifiant fiscal ou information d'entreprise à corriger.",
    "rights.card2Btn": "Mettre à Jour mes Données",
    "rights.card3Title": "Demander la Suppression de mes Données",
    "rights.card3Sub": "Droit à l'Effacement ('Droit à l'Oubli')",
    "rights.card3Desc":
      "Déposez une demande formelle d'effacement de vos données personnelles, sous réserve des obligations fiscales légales.",
    "rights.card3Btn": "Demander la Suppression",
    "rights.card4Title": "Gérer mes Préférences de Cookies",
    "rights.card4Sub": "Centre de Contrôle du Consentement",
    "rights.card4Desc":
      "Vérifiez et ajustez l'activation des balises analytiques, fonctionnelles et marketing sur votre navigateur.",
    "rights.card4Btn": "Configurer les Cookies",
    "rights.card5Title": "Déposer une Réclamation de Confidentialité",
    "rights.card5Sub": "Gestion des Litiges & Escalade NDPC",
    "rights.card5Desc":
      "Signalez toute préoccupation relative à des communications non sollicitées ou à un usage contesté de vos données.",
    "rights.card5Btn": "Soumettre une Réclamation",
    "rights.card6Title": "Contacter l'Équipe DPO & Confidentialité",
    "rights.card6Sub": "Communication Juridique Directe",
    "rights.card6Desc":
      "Adressez directement vos interrogations à notre Délégué à la Protection des Données concernant les accords de traitement DPA.",
    "rights.card6Btn": "Écrire au Bureau DPO",
    "rights.zeroExposure":
      "Zéro Exposition Publique : Une authentification rigoureuse est requise avant toute communication de dossier. Aucun lien public contenant des données sensibles.",
    "rights.sla": "Délai de Réponse : ≤ 30 Jours",
    "rights.encrypted": "File Sécurisée Chiffrée",

    // Legal
    "legal.kicker": "Ensemble Documentaire Juridique",
    "legal.title": "Ressources Juridiques & Cadre de Confiance",
    "legal.subtitle":
      "Notre Politique de Confidentialité s'articule avec nos Conditions Générales de Service, l'Accord de Traitement des Données (DPA) et nos audits de cybersécurité.",
    "legal.viewDetails": "Voir les Détails",

    // FAQ
    "faq.kicker": "Réponses aux Questions Fréquentes",
    "faq.title": "Foire Aux Questions sur la Confidentialité",
    "faq.subtitle":
      "Des réponses juridiques et techniques claires sur vos livres comptables, l'hébergement cloud, les outils IA et la propriété des données.",
    "faq.searchPlaceholder": "Rechercher une question...",
    "faq.calloutTitle":
      "Besoin d'un audit de conformité pour votre entreprise ?",
    "faq.calloutDesc":
      "Notre Délégué à la Protection des Données et nos juristes spécialisés sont à votre disposition pour tout échange.",
    "faq.emailDpo": "Écrire au DPO",

    // Footer
    "footer.desc":
      "MsmeBooks est la plateforme SaaS tout-en-un de comptabilité, point de vente (POS), gestion des stocks et pilotage commercial au service des micro, petites et moyennes entreprises en Afrique et dans le monde.",
    "footer.products": "Produits & Modules",
    "footer.resources": "Ressources & Confiance",
    "footer.legal": "Gouvernance Juridique",
    "footer.rightsReserved": "Tous droits réservés.",
    "footer.ndpaCompliant": "Conforme à la loi nigériane NDPA 2023",
    "footer.submitRequest": "Demande de Droits",
    "footer.backToTop": "Haut de Page",

    // Live Chat & Support
    "chat.floatingButton": "Assistance en Direct",
    "chat.online": "En ligne",
    "chat.title": "Support MsmeBooks",
    "chat.subtitle": "Assistance Juridique, Confidentialité & Technique",
    "chat.replyTime": "Réponse en moins de 3 min",
    "chat.agentsOnline": "2 Conseillers en Ligne",
    "chat.tabChat": "Discussion",
    "chat.tabChannels": "Canaux Directs",
    "chat.tabFaq": "Aide Immédiate",
    "chat.greeting":
      "Bienvenue au service d'assistance MsmeBooks ! Comment pouvons-nous vous aider aujourd'hui ?",
    "chat.chip1": "Droits sur les données NDPA",
    "chat.chip2": "Exporter les grands livres",
    "chat.chip3": "Chiffrement AES-256",
    "chat.chip4": "Contacter le bureau DPO",
    "chat.inputPlaceholder": "Saisissez votre message...",
    "chat.send": "Envoyer",
    "chat.typing": "Amina K. est en train d'écrire...",
    "chat.whatsapp": "Assistance WhatsApp",
    "chat.whatsappDesc": "Échange direct avec nos agents",
    "chat.phone": "Ligne Directe Lagos",
    "chat.phoneDesc": "+234 (0) 1 888 6763 (Lun-Ven 8h-18h WAT)",
    "chat.email": "E-mail Officiel du DPO",
    "chat.emailDesc": "Requêtes réglementaires et légales",
    "chat.close": "Fermer l'assistance",

    // Modal
    "modal.title": "Bureau des Droits à la Vie Privée MsmeBooks",
    "modal.subtitle": "Procédure Légale d'Exercice des Droits des Titulaires",
    "modal.successTitle": "Demande Enregistrée en Toute Sécurité",
    "modal.successDesc":
      "Votre demande de confidentialité a été chiffrée et transmise au Délégué à la Protection des Données de MsmeBooks.",
    "modal.refLabel": "Référence de Suivi Légal",
    "modal.keepRefNotice":
      "Veuillez conserver précieusement ce numéro de suivi pour toute communication officielle.",
    "modal.closeBtn": "Terminer & Fermer",
    "modal.reqType": "Type de Demande",
    "modal.fullName": "Nom et Prénom Légaux",
    "modal.email": "Adresse E-mail Professionnelle",
    "modal.phone": "Numéro de Téléphone (avec WhatsApp)",
    "modal.businessName": "Nom de l'Entreprise / Organisation",
    "modal.role": "Rôle dans l'Organisation",
    "modal.details": "Détails Spécifiques de la Demande",
    "modal.detailsPlaceholder":
      "Précisez les registres comptables, rectifications ou clarifications demandées...",
    "modal.identityConfirm":
      "Je certifie sur l'honneur être le titulaire légitime des données ou le représentant légal dûment habilité.",
    "modal.submitBtn": "Transmettre la Demande Chiffrée",
    "modal.submitting": "Chiffrement et Transmission...",
    "modal.feeNotice":
      "Avis Légal SAR : Les démarches ordinaires sont entièrement gratuites en vertu de l'article 34 de la NDPA 2023.",
    "modal.errorRequired":
      "Veuillez remplir l'ensemble des champs obligatoires.",
    "modal.errorIdentity":
      "Veuillez valider la confirmation d'identité avant de soumettre.",

    // Cookie Preferences Modal
    "cookie.title": "Préférences de Cookies et Traceurs",
    "cookie.subtitle": "Gestion du Consentement et du Stockage Local",
    "cookie.saved":
      "Vos préférences de consentement ont été enregistrées avec succès !",
    "cookie.intro":
      "MsmeBooks respecte votre souveraineté numérique. Paramétrez les catégories de traceurs que vous autorisez sur votre équipement.",
    "cookie.essentialTitle": "Cookies Strictement Nécessaires",
    "cookie.essentialDesc":
      "Indispensables à l'authentification sécurisée, au contrôle des rôles (RBAC) et à l'étanchéité des comptes multi-locataires.",
    "cookie.alwaysActive": "Toujours Actif (Légal)",
    "cookie.functionalTitle": "Préférences Fonctionnelles & Devises",
    "cookie.functionalDesc":
      "Mémorise votre langue, votre devise de référence, votre thème d'affichage et les grilles juridiques en cache.",
    "cookie.analyticsTitle": "Mesures d'Audience et Télémétrie",
    "cookie.analyticsDesc":
      "Permet d'évaluer la rapidité de la plateforme et de corriger les anomalies techniques. Données anonymisées par IP.",
    "cookie.marketingTitle": "Traceurs Publicitaires & Campagnes",
    "cookie.marketingDesc":
      "Permet d'évaluer la pertinence de nos communications panafricaines. Désactivé par défaut.",
    "cookie.saveBtn": "Enregistrer les Préférences",
    "cookie.acceptAll": "Tout Accepter",
    "cookie.rejectOptional": "Refuser le Non-Essentiel",

    // Hero Metrics
    "hero.metrics.title":
      "Indicateurs Panafricains de Gouvernance et Transactions SaaS",
    "hero.metrics.desc":
      "Montants financiers convertis en temps réel dans votre devise de référence",
    "hero.metrics.msmeVolume": "Transactions PME Traitées",
    "hero.metrics.msmeBase": "Base : 50 Mds ₦ sur 14 Marchés",
    "hero.metrics.dailyFlow": "Flux Quotidien Rapproché",
    "hero.metrics.dailyBase": "Plus de 420 M ₦ rapprochés/jour",
    "hero.metrics.ndpaFine": "Plafond des Sanctions NDPA",
    "hero.metrics.ndpaBase": "Plafond Légal : 10 M ₦ (Art. 48)",
    "hero.metrics.rightsFee": "Frais d'Accès aux Droits",
    "hero.metrics.freeSar": "Dossiers SAR 100% Gratuits",

    // Legal Documents
    "legal.doc.terms.title": "Conditions Générales d'Utilisation",
    "legal.doc.terms.desc":
      "Dispositions contractuelles régissant les licences d'abonnement, l'usage loyal et l'accès au service.",
    "legal.doc.terms.summary":
      "Définit les engagements de licence, les garanties de disponibilité (SLA), les modalités de résiliation et les limites de responsabilité.",
    "legal.doc.dpa.title": "Accord de Traitement des Données (DPA)",
    "legal.doc.dpa.desc":
      "Clauses contractuelles encadrant les obligations de sous-traitance lors du traitement des données clients.",
    "legal.doc.dpa.summary":
      "Contrat contraignant détaillant les obligations RGPD/NDPA du sous-traitant, les audits de sécurité et la sélection des prestataires.",
    "legal.doc.cookie.title": "Politique Relative aux Cookies",
    "legal.doc.cookie.desc":
      "Inventaire complet des traceurs techniques, balises de mesure et jetons de stockage local utilisés.",
    "legal.doc.cookie.summary":
      "Énumère l'ensemble des cookies internes et tiers, leurs durées de conservation et les procédures de désactivation.",
    "legal.doc.security.title": "Livre Blanc Sécurité & Confiance",
    "legal.doc.security.desc":
      "Présentation technique détaillée du chiffrement, de l'hébergement cloud, de la protection DDoS et des sauvegardes.",
    "legal.doc.security.summary":
      "Document technique détaillant notre architecture de défense en profondeur, le protocole TLS 1.3 et le chiffrement AES-256.",
    "legal.doc.refund.title": "Politique de Remboursement",
    "legal.doc.refund.desc":
      "Conditions équitables relatives aux contestations de facturation, annulations et remboursements au prorata.",
    "legal.doc.refund.summary":
      "Détaille notre garantie d'essai de 14 jours, les préavis de renouvellement et les démarches de résiliation.",
    "legal.doc.subprocessors.title": "Répertoire des Sous-traitants",
    "legal.doc.subprocessors.desc":
      "Liste officielle des fournisseurs d'infrastructure et prestataires tiers validés soutenant la plateforme.",
    "legal.doc.subprocessors.summary":
      "Registre public des hébergeurs cloud, réseaux CDN, passerelles de paiement et services de courriels transactionnels.",
    "legal.doc.reseller.title": "Accord Partenaires & Distributeurs",
    "legal.doc.reseller.desc":
      "Normes de confidentialité et de déontologie pour les cabinets d'expertise comptable et revendeurs régionaux.",
    "legal.doc.reseller.summary":
      "Fixe les obligations de conformité et l'étanchéité stricte des dossiers clients pour les cabinets partenaires.",
    "legal.doc.aup.title": "Politique d'Utilisation Acceptable (AUP)",
    "legal.doc.aup.desc":
      "Règles interdisant les opérations financières illégales, la facturation fictive et l'abus de système.",
    "legal.doc.aup.summary":
      "Interdit rigoureusement l'usage de la plateforme pour le blanchiment d'argent, les ventes pyramidales ou le spam massif.",
  },
  pt: {
    // Header
    "header.banner":
      "Registro global - Ecossistema oficial de parceiros certificados MsmeBooks: finanças e impostos, tecnologia e PDV, consultoria",
    "header.complianceNotice":
      "Alinhado com a Lei de Proteção de Dados da Nigéria (NDPA 2023)",
    "header.navPolicy": "Política de Privacidade",
    "header.navRights": "Centro de Direitos",
    "header.navTrust": "Confiança & Segurança",
    "header.navLegal": "Hub Jurídico",
    "header.navFaq": "Perguntas Frequentes",
    "header.privacyRequest": "Solicitar Direitos",
    "header.masterPrompt": "Prompt Mestre",
    "header.searchPolicy": "Buscar na Política",
    "header.read": "lido",
    "header.selectLanguage": "Selecionar Idioma",

    // Connection & Offline
    "connection.online": "Online",
    "connection.offline": "Modo Offline",
    "connection.cached": "Em cache local",
    "connection.offlineBanner":
      "Operando em Modo Offline — Todas as 25 seções legais, formulários e tabelas estão em cache local e totalmente acessíveis.",
    "connection.statusTitle": "Status de Rede e Cache",
    "connection.statusDesc":
      "O MsmeBooks foi desenvolvido com resiliência para redes pan-africanas e internacionais com cache offline.",
    "connection.allSectionsCached": "25 Seções Legais em Cache",
    "connection.rightsFormReady": "Fila de Direitos Offline Ativa",
    "connection.simulateOffline": "Simular Modo Offline",
    "connection.reconnected": "Conexão Restaurada · Sincronização Ativa",
    "connection.lostConnection": "Conexão Perdida — Cache Offline Ativo",

    // Hero
    "hero.kicker": "Governança Jurídica MsmeBooks",
    "hero.kickerSub": "Estrutura de Confiança SaaS Pan-Africana Empresarial",
    "hero.title1": "Sua Privacidade.",
    "hero.title2": "Nossa Responsabilidade.",
    "hero.subtitle": "Política de Privacidade MsmeBooks",
    "hero.quote":
      "Na MsmeBooks, compreendemos o imenso valor dos dados da sua empresa. Estamos comprometidos com a transparência, práticas responsáveis e a proteção intransigente das informações confiadas à nossa plataforma.",
    "hero.effective": "Data Efetiva:",
    "hero.lastUpdated": "Última Atualização:",
    "hero.version": "Versão:",
    "hero.downloadBtn": "Baixar Documento da Política",
    "hero.printBtn": "Imprimir Política",
    "hero.contactDpoBtn": "Contatar o DPO",
    "hero.trustGuarantee": "Garantia de Confiança de Dados",
    "hero.panAfricanSaas": "Arquitetura SaaS Pan-Africana",
    "hero.verified": "Verificado",
    "hero.p1Title": "Defesa Criptográfica",
    "hero.p1Desc":
      "Criptografia AES-256 de livros em repouso e protocolo TLS 1.3 com sigilo antecipado estrito em trânsito.",
    "hero.p2Title": "Propriedade Exclusiva do Cliente",
    "hero.p2Desc":
      "Você é o único proprietário de 100% dos dados do seu negócio. Exportação contínua em CSV, Excel e PDF.",
    "hero.p3Title": "Conformidade Pan-Africana & Global",
    "hero.p3Desc":
      "Totalmente alinhado à NDPA 2023 (Nigéria), POPIA (África do Sul), Kenya DPA e ao GDPR.",
    "hero.noSale": "Proibida a Venda de Dados",
    "hero.zeroAi": "Zero Treinamento de IA com Dados Pessoais",

    // Pillars
    "pillars.kicker": "Princípios Centrais de Governança",
    "pillars.title": "Construído sobre Três Pilares de Confiança",
    "pillars.subtitle":
      "Nossa estrutura de privacidade está diretamente integrada em nossos sistemas de contabilidade, PDV, estoque e folha de pagamento.",
    "pillars.transparencyTitle": "Transparência",
    "pillars.transparencyTag": "Clareza Total no Tratamento",
    "pillars.transparencyDesc":
      "Compreenda como as informações são coletadas, utilizadas e protegidas em todos os serviços MsmeBooks.",
    "pillars.transparencyMetric": "Bases Legais Explícitas",
    "pillars.transparencyAction": "Ver Escopo de Coleta",
    "pillars.controlTitle": "Controle de Dados",
    "pillars.controlTag": "Autonomia e Portabilidade do Cliente",
    "pillars.controlDesc":
      "Explore as escolhas e direitos disponíveis para gerenciar suas informações comerciais e pessoais.",
    "pillars.controlMetric": "100% Livros Exportáveis",
    "pillars.controlAction": "Revisar Termos de Propriedade",
    "pillars.securityTitle": "Segurança",
    "pillars.securityTag": "Arquitetura de Defesa em Profundidade",
    "pillars.securityDesc":
      "Conheça as salvaguardas técnicas avançadas empregadas para proteger todas as informações.",
    "pillars.securityMetric": "AES-256 & TLS 1.3",
    "pillars.securityAction": "Inspecionar Controles",

    // Policy
    "policy.toc": "Índice de Seções",
    "policy.browseSections": "Navegar nas Seções",
    "policy.closeMenu": "Fechar Menu",
    "policy.searchSections": "Buscar nas 25 seções da política...",
    "policy.clear": "Limpar",
    "policy.filterByTopic": "Filtrar por Tema",
    "policy.all": "Todos",
    "policy.overview": "Visão Geral",
    "policy.dataDetails": "Dados Detalhados",
    "policy.govRights": "Governança & Direitos",
    "policy.compModules": "Conformidade & Módulos",
    "policy.opsContact": "Operações & Contato",
    "policy.sectionsLabel": "Seções",
    "policy.activeOf": "de 25 Ativas",
    "policy.backToTop": "Voltar ao Topo",
    "policy.submitRequest": "Enviar Solicitação →",
    "policy.dpoOfficeInquiries": "Gabinete do Encarregado (DPO)",
    "policy.dpoInquiriesHelp":
      "Precisa de assistência jurídica ou esclarecimento imediato? Fale com nosso DPO:",
    "policy.scheduleTitle": "Tabela Estatutária de Retenção de Dados MsmeBooks",
    "policy.scheduleSub": "Exigências Fiscais e da NDPA 2023",
    "policy.cookieBannerTitle": "Configure os Cookies do seu Navegador",
    "policy.cookieBannerDesc":
      "Escolha quais categorias opcionais de cookies deseja autorizar no seu dispositivo.",
    "policy.cookieBtn": "Preferências de Cookies",
    "policy.exerciseRightsTitle": "Exerça seus Direitos de Privacidade",
    "policy.exerciseRightsDesc":
      "Solicite acesso, retificação ou exclusão de registros através do nosso fluxo seguro.",
    "policy.openRightsBtn": "Abrir Centro de Direitos",
    "policy.supervisoryBody":
      "Autoridade Supervisora: Comissão de Proteção de Dados da Nigéria (NDPC)",
    "policy.govNotice": "Aviso de Governança:",

    // Rights Centre
    "rights.kicker": "Portal Interativo dos Titulares de Dados",
    "rights.title": "Centro de Direitos de Privacidade e Dados",
    "rights.subtitle":
      "Exerça seus direitos legais com facilidade. Cada solicitação recebe um código de rastreamento criptografado, confirmação em 24h e resposta final em até 30 dias.",
    "rights.card1Title": "Solicitar Cópia dos Meus Dados Pessoais",
    "rights.card1Sub": "Direito de Portabilidade e Acesso",
    "rights.card1Desc":
      "Obtenha uma exportação segura (JSON/CSV/PDF) com suas credenciais, registros de sessão e dados cadastrais.",
    "rights.card1Btn": "Iniciar Pedido de Acesso",
    "rights.card2Title": "Corrigir Minhas Informações Pessoais",
    "rights.card2Sub": "Direito de Retificação",
    "rights.card2Desc":
      "Comunique nosso setor de conformidade sobre dados cadastrais, fiscais ou de perfil que precisem de correção.",
    "rights.card2Btn": "Atualizar Informações",
    "rights.card3Title": "Solicitar Exclusão de Informações Pessoais",
    "rights.card3Sub": "Direito ao Apagamento ('Direito ao Esquecimento')",
    "rights.card3Desc":
      "Envie um pedido formal para expurgar dados pessoais dos nossos sistemas, respeitando prazos de guarda fiscal.",
    "rights.card3Btn": "Solicitar Exclusão",
    "rights.card4Title": "Gerenciar Preferências de Cookies",
    "rights.card4Sub": "Centro de Gestão de Consentimento",
    "rights.card4Desc":
      "Revise e ative ou desative cookies analíticos, de preferência funcional e de rastreamento no navegador.",
    "rights.card4Btn": "Configurar Cookies",
    "rights.card5Title": "Apresentar Reclamação de Privacidade",
    "rights.card5Sub": "Mediação de Queixas & Escalada NDPC",
    "rights.card5Desc":
      "Reporte dúvidas ou incidentes sobre uso indevido de dados ou comunicações não solicitadas.",
    "rights.card5Btn": "Registrar Reclamação",
    "rights.card6Title": "Contatar a Equipe de Privacidade e DPO",
    "rights.card6Sub": "Canal Direto de Comunicação Jurídica",
    "rights.card6Desc":
      "Envie consultas ao nosso Encarregado de Proteção de Dados para esclarecer acordos de processamento (DPA).",
    "rights.card6Btn": "Enviar Mensagem ao DPO",
    "rights.zeroExposure":
      "Exposição Pública Zero: A verificação de identidade é obrigatória antes de qualquer liberação de registros. Nenhum dado exposto em links públicos.",
    "rights.sla": "Prazo de Resposta: ≤ 30 Dias",
    "rights.encrypted": "Fila Criptografada",

    // Legal
    "legal.kicker": "Conjunto Completo de Governança",
    "legal.title": "Recursos Jurídicos & Central de Confiança",
    "legal.subtitle":
      "Nossa Política de Privacidade integra-se ao Acordo de Serviços, ao Acordo de Tratamento de Dados (DPA) e às documentações técnicas de cibersegurança.",
    "legal.viewDetails": "Ver Detalhes",

    // FAQ
    "faq.kicker": "Respostas às Dúvidas Frequentes",
    "faq.title": "Perguntas Frequentes sobre Privacidade",
    "faq.subtitle":
      "Respostas jurídicas e técnicas diretas sobre livros contábeis, nuvem, inteligência artificial e posse de dados.",
    "faq.searchPlaceholder": "Pesquisar dúvidas...",
    "faq.calloutTitle":
      "Necessita de esclarecimentos para a auditoria da sua empresa?",
    "faq.calloutDesc":
      "Nosso Encarregado de Proteção de Dados e corpo jurídico estão disponíveis para atendimento.",
    "faq.emailDpo": "Enviar E-mail ao DPO",

    // Footer
    "footer.desc":
      "A MsmeBooks é a plataforma SaaS completa de contabilidade, ponto de venda (PDV), estoque e gestão empresarial desenvolvida para impulsionar micro, pequenas e médias empresas na África e no mundo.",
    "footer.products": "Produtos & Módulos",
    "footer.resources": "Recursos & Confiança",
    "footer.legal": "Governança Jurídica",
    "footer.rightsReserved": "Todos os direitos reservados.",
    "footer.ndpaCompliant": "Conforme à Lei NDPA 2023 da Nigéria",
    "footer.submitRequest": "Solicitar Direitos",
    "footer.backToTop": "Voltar ao Topo",

    // Live Chat & Support
    "chat.floatingButton": "Chat ao Vivo",
    "chat.online": "Online",
    "chat.title": "Central de Suporte MsmeBooks",
    "chat.subtitle": "Privacidade, Conformidade e Suporte Técnico",
    "chat.replyTime": "Resposta em menos de 3 min",
    "chat.agentsOnline": "2 Agentes Online",
    "chat.tabChat": "Chat ao Vivo",
    "chat.tabChannels": "Canais Diretos",
    "chat.tabFaq": "Ajuda Rápida",
    "chat.greeting":
      "Boas-vindas ao suporte MsmeBooks! Como nossa equipe jurídica e técnica pode ajudar seu negócio hoje?",
    "chat.chip1": "Direitos de Dados NDPA",
    "chat.chip2": "Exportar livros contábeis",
    "chat.chip3": "Segurança AES-256",
    "chat.chip4": "Falar com o DPO",
    "chat.inputPlaceholder": "Digite sua mensagem...",
    "chat.send": "Enviar",
    "chat.typing": "Amina K. está digitando...",
    "chat.whatsapp": "Suporte WhatsApp",
    "chat.whatsappDesc": "Atendimento direto com agentes",
    "chat.phone": "Telefone Lagos",
    "chat.phoneDesc": "+234 (0) 1 888 6763 (Seg-Sex 8h-18h WAT)",
    "chat.email": "E-mail Oficial do DPO",
    "chat.emailDesc": "Consultas formais de conformidade",
    "chat.close": "Fechar chat",

    // Modal
    "modal.title": "Central de Direitos de Privacidade MsmeBooks",
    "modal.subtitle": "Fluxo Estatutário de Solicitação do Titular de Dados",
    "modal.successTitle": "Solicitação Registrada com Segurança",
    "modal.successDesc":
      "Sua solicitação de privacidade foi criptografada e encaminhada ao Encarregado (DPO) da MsmeBooks.",
    "modal.refLabel": "Referência Estatutária de Protocolo",
    "modal.keepRefNotice":
      "Guarde este número de protocolo para todas as comunicações regulatórias oficiais.",
    "modal.closeBtn": "Concluir & Fechar",
    "modal.reqType": "Tipo de Solicitação",
    "modal.fullName": "Nome Completo Legal",
    "modal.email": "E-mail Corporativo / Comercial",
    "modal.phone": "Telefone de Contato (WhatsApp)",
    "modal.businessName": "Nome da Empresa / Razão Social",
    "modal.role": "Função na Organização",
    "modal.details": "Detalhes Específicos da Solicitação",
    "modal.detailsPlaceholder":
      "Descreva os registros contábeis, correções ou certidões necessárias...",
    "modal.identityConfirm":
      "Confirmo sob as penas da lei ser o titular legítimo dos dados ou representante formalmente constituído.",
    "modal.submitBtn": "Enviar Solicitação Criptografada",
    "modal.submitting": "Criptografando e Enviando...",
    "modal.feeNotice":
      "Aviso SAR Estatutário: As solicitações regulares são totalmente gratuitas sob o artigo 34 da NDPA 2023.",
    "modal.errorRequired": "Por favor, preencha todos os campos obrigatórios.",
    "modal.errorIdentity":
      "Por favor, confirme a declaração de identidade antes de enviar.",

    // Cookie Preferences Modal
    "cookie.title": "Preferências de Cookies e Rastreamento",
    "cookie.subtitle": "Gestão de Consentimento e Armazenamento Local",
    "cookie.saved":
      "Suas preferências de consentimento foram atualizadas e salvas com sucesso!",
    "cookie.intro":
      "A MsmeBooks respeita sua soberania digital. Personalize quais categorias de cookies e dados locais você autoriza.",
    "cookie.essentialTitle": "Cookies Estritamente Necessários",
    "cookie.essentialDesc":
      "Obrigatórios para login seguro, controle de permissões (RBAC) e proteção contra ataques CSRF.",
    "cookie.alwaysActive": "Sempre Ativo (Legal)",
    "cookie.functionalTitle": "Preferências Funcionais e de Moeda",
    "cookie.functionalDesc":
      "Memoriza o idioma, moeda ativa de visualização, tema e calendários em cache.",
    "cookie.analyticsTitle": "Métricas Analíticas e Telemetria",
    "cookie.analyticsDesc":
      "Auxilia a mensurar a performance técnica da plataforma com mascaramento seguro de IP.",
    "cookie.marketingTitle": "Rastreadores de Marketing",
    "cookie.marketingDesc":
      "Utilizados para aferir a eficácia de nossas divulgações pan-africanas. Desativados por padrão.",
    "cookie.saveBtn": "Salvar Preferências",
    "cookie.acceptAll": "Aceitar Todos",
    "cookie.rejectOptional": "Rejeitar Não Essenciais",

    // Hero Metrics
    "hero.metrics.title":
      "Métricas Pan-Africanas de Transações e Governança Fiscal",
    "hero.metrics.desc":
      "Valores financeiros convertidos em tempo real para sua moeda de visualização",
    "hero.metrics.msmeVolume": "Transações PME Processadas",
    "hero.metrics.msmeBase": "Base: ₦50B em 14 Mercados",
    "hero.metrics.dailyFlow": "Fluxo Diário Reconciliado",
    "hero.metrics.dailyBase": "Mais de ₦420M reconciliados/dia",
    "hero.metrics.ndpaFine": "Teto Estatutário de Multas NDPA",
    "hero.metrics.ndpaBase": "Teto Legal: ₦10M (Art. 48)",
    "hero.metrics.rightsFee": "Taxa de Direitos do Titular",
    "hero.metrics.freeSar": "Solicitações SAR 100% Gratuitas",

    // Legal Documents
    "legal.doc.terms.title": "Termos e Condições Gerais",
    "legal.doc.terms.desc":
      "Termos contratuais que regem as licenças de assinatura, uso aceitável e acesso à plataforma.",
    "legal.doc.terms.summary":
      "Regulamenta o licenciamento da plataforma, acordos de nível de serviço (SLA), regras de encerramento e limitação de responsabilidade.",
    "legal.doc.dpa.title": "Acordo de Tratamento de Dados (DPA)",
    "legal.doc.dpa.desc":
      "Disposições contratuais que estabelecem os deveres de operador quando a MsmeBooks processa dados de clientes.",
    "legal.doc.dpa.summary":
      "Contrato obrigatório para clientes corporativos detalhando responsabilidades sob NDPA/LGPD/GDPR, homologação de parceiros e auditorias.",
    "legal.doc.cookie.title": "Política de Cookies",
    "legal.doc.cookie.desc":
      "Detalhamento abrangente dos cookies técnicos, rastreadores analíticos e armazenamento local.",
    "legal.doc.cookie.summary":
      "Lista todos os cookies primários e de terceiros, prazos de expiração e instruções de configuração no navegador.",
    "legal.doc.security.title": "Visão Geral de Segurança e Confiança",
    "legal.doc.security.desc":
      "Revisão detalhada da arquitetura de criptografia, hospedagem física, proteção contra DDoS e backups.",
    "legal.doc.security.summary":
      "Whitepaper técnico que aborda nossa arquitetura de defesa em profundidade, criptografia TLS 1.3 e armazenamento AES-256.",
    "legal.doc.refund.title": "Política de Reembolso",
    "legal.doc.refund.desc":
      "Regras transparentes para resolução de contestações de cobrança, cancelamentos e estornos proporcionais.",
    "legal.doc.refund.summary":
      "Detalha nossa garantia de avaliação de 14 dias, avisos prévios de renovação e fluxo de cancelamento.",
    "legal.doc.subprocessors.title": "Diretório de Subprocessadores",
    "legal.doc.subprocessors.desc":
      "Fornecedores homologados de infraestrutura e serviços terceirizados da plataforma MsmeBooks.",
    "legal.doc.subprocessors.summary":
      "Registro oficial de parceiros de nuvem, CDNs, gateways de pagamento e entrega de e-mails transacionais.",
    "legal.doc.reseller.title": "Acordo de Parceiros e Revendedores",
    "legal.doc.reseller.desc":
      "Padrões de confidencialidade e governança para escritórios de contabilidade e distribuidores autorizados.",
    "legal.doc.reseller.summary":
      "Determina o isolamento rigoroso dos dados de clientes gerenciados por contadores e integradores credenciados.",
    "legal.doc.aup.title": "Política de Uso Aceitável (AUP)",
    "legal.doc.aup.desc":
      "Diretrizes sobre práticas proibidas, emissão fraudulenta e abuso de sistemas tecnológicos.",
    "legal.doc.aup.summary":
      "Veda terminantemente o uso da MsmeBooks para lavagem de capitais, esquemas de pirâmide, envio de spam ou tentativas de intrusão.",
  },
  es: {
    // Header
    "header.banner":
      "Registro global - Ecosistema oficial de socios certificados de MsmeBooks: finanzas e impuestos, tecnología y TPV, asesoría y consultoría",
    "header.complianceNotice":
      "Conforme a la Ley de Protección de Datos de Nigeria (NDPA 2023)",
    "header.navPolicy": "Política de Privacidad",
    "header.navRights": "Centro de Derechos",
    "header.navTrust": "Seguridad & Confianza",
    "header.navLegal": "Hub Legal",
    "header.navFaq": "Preguntas Frecuentes",
    "header.privacyRequest": "Solicitud de Derechos",
    "header.masterPrompt": "Prompt Maestro",
    "header.searchPolicy": "Buscar en la Política",
    "header.read": "leído",
    "header.selectLanguage": "Seleccionar Idioma",

    // Connection & Offline
    "connection.online": "En línea",
    "connection.offline": "Modo Sin Conexión",
    "connection.cached": "En caché local",
    "connection.offlineBanner":
      "Operando en modo sin conexión — Las 25 secciones legales, formularios y tablas están en caché local y totalmente accesibles.",
    "connection.statusTitle": "Estado de Red y Caché",
    "connection.statusDesc":
      "MsmeBooks está optimizado para redes panafricanas e internacionales con almacenamiento en caché sin conexión.",
    "connection.allSectionsCached": "25 Secciones Legales en Caché",
    "connection.rightsFormReady": "Cola de Derechos Sin Conexión Activa",
    "connection.simulateOffline": "Simular Sin Conexión",
    "connection.reconnected": "Conexión Restablecida · Sincronización Activa",
    "connection.lostConnection": "Conexión Perdida — Caché Sin Conexión Activo",

    // Hero
    "hero.kicker": "Gobernanza Jurídica de MsmeBooks",
    "hero.kickerSub": "Marco de Confianza SaaS Panafricano Empresarial",
    "hero.title1": "Su Privacidad.",
    "hero.title2": "Nuestra Responsabilidad.",
    "hero.subtitle": "Política de Privacidad de MsmeBooks",
    "hero.quote":
      "En MsmeBooks comprendemos el valor incalculable de los datos de su negocio. Mantenemos un firme compromiso con la transparencia, las prácticas responsables y la protección integral de toda información confiada a nuestra plataforma.",
    "hero.effective": "Fecha Efectiva:",
    "hero.lastUpdated": "Última Actualización:",
    "hero.version": "Versión:",
    "hero.downloadBtn": "Descargar Documento Legal",
    "hero.printBtn": "Imprimir Política",
    "hero.contactDpoBtn": "Contactar al DPO",
    "hero.trustGuarantee": "Garantía de Confianza de Datos",
    "hero.panAfricanSaas": "Arquitectura SaaS Panafricana",
    "hero.verified": "Verificado",
    "hero.p1Title": "Defensa Criptográfica",
    "hero.p1Desc":
      "Cifrado AES-256 para libros contables en reposo y protocolo TLS 1.3 con estricta confidencialidad futura en tránsito.",
    "hero.p2Title": "Propiedad Exclusiva del Cliente",
    "hero.p2Desc":
      "Usted es el único dueño del 100% de los datos de su empresa. Exportación continua en CSV, Excel y PDF.",
    "hero.p3Title": "Cumplimiento Panafricano y Global",
    "hero.p3Desc":
      "Alineado integralmente con NDPA 2023 (Nigeria), POPIA (Sudáfrica), Kenya DPA y el RGPD.",
    "hero.noSale": "Sin Venta de Datos Personales",
    "hero.zeroAi": "Cero Entrenamiento de IA con sus Datos",

    // Pillars
    "pillars.kicker": "Principios Fundamentales de Gobernanza",
    "pillars.title": "Construido sobre Tres Pilares de Confianza",
    "pillars.subtitle":
      "Nuestro marco de privacidad está integrado en el núcleo de nuestros motores de contabilidad, TPV, inventarios y nóminas.",
    "pillars.transparencyTitle": "Transparencia",
    "pillars.transparencyTag": "Claridad Absoluta en el Tratamiento",
    "pillars.transparencyDesc":
      "Comprenda cómo recopilamos, gestionamos y protegemos la información en toda la plataforma MsmeBooks.",
    "pillars.transparencyMetric": "Bases Legales Explícitas",
    "pillars.transparencyAction": "Ver Alcance de Recopilación",
    "pillars.controlTitle": "Control de Datos",
    "pillars.controlTag": "Autonomía y Portabilidad del Cliente",
    "pillars.controlDesc":
      "Explore las opciones y derechos para gestionar de manera autónoma sus registros comerciales y personales.",
    "pillars.controlMetric": "100% Libros Exportables",
    "pillars.controlAction": "Revisar Condiciones",
    "pillars.securityTitle": "Seguridad",
    "pillars.securityTag": "Arquitectura de Defensa en Profundidad",
    "pillars.securityDesc":
      "Conozca los rigurosos controles técnicos implementados para preservar la seguridad de su empresa.",
    "pillars.securityMetric": "AES-256 & TLS 1.3",
    "pillars.securityAction": "Inspeccionar Controles",

    // Policy
    "policy.toc": "Índice de Secciones",
    "policy.browseSections": "Explorar Secciones",
    "policy.closeMenu": "Cerrar Menú",
    "policy.searchSections": "Buscar en las 25 secciones...",
    "policy.clear": "Limpiar",
    "policy.filterByTopic": "Filtrar por Tema",
    "policy.all": "Todos",
    "policy.overview": "Resumen",
    "policy.dataDetails": "Detalles de Datos",
    "policy.govRights": "Gobernanza & Derechos",
    "policy.compModules": "Cumplimiento & Módulos",
    "policy.opsContact": "Operaciones & Contacto",
    "policy.sectionsLabel": "Secciones",
    "policy.activeOf": "de 25 Activas",
    "policy.backToTop": "Ir Arriba",
    "policy.submitRequest": "Enviar Solicitud →",
    "policy.dpoOfficeInquiries": "Consultas a la Oficina DPO",
    "policy.dpoInquiriesHelp":
      "¿Requiere asistencia legal o aclaración inmediata sobre sus datos? Contacte a nuestro DPO:",
    "policy.scheduleTitle":
      "Tabla Estatutaria de Retención de Datos de MsmeBooks",
    "policy.scheduleSub": "Normativa Fiscal y de la NDPA 2023",
    "policy.cookieBannerTitle": "Configure las Cookies de su Navegador",
    "policy.cookieBannerDesc":
      "Seleccione qué categorías opcionales de cookies desea habilitar en su dispositivo.",
    "policy.cookieBtn": "Preferencias de Cookies",
    "policy.exerciseRightsTitle": "Ejerza sus Derechos de Privacidad",
    "policy.exerciseRightsDesc":
      "Solicite acceso, rectificación o eliminación total de datos a través de nuestro flujo seguro.",
    "policy.openRightsBtn": "Abrir Centro de Derechos",
    "policy.supervisoryBody":
      "Autoridad Reguladora: Comisión de Protección de Datos de Nigeria (NDPC)",
    "policy.govNotice": "Aviso de Gobernanza:",

    // Rights Centre
    "rights.kicker": "Portal Interactivo de Titulares de Datos",
    "rights.title": "Centro de Derechos de Privacidad y Datos",
    "rights.subtitle":
      "Ejerza sus derechos reconocidos sin complicaciones. Cada solicitud recibe un identificador cifrado, acuse de recibo en 24h y respuesta en menos de 30 días.",
    "rights.card1Title": "Solicitar una Copia de mis Datos Personales",
    "rights.card1Sub": "Derecho a la Portabilidad y Acceso",
    "rights.card1Desc":
      "Obtenga una exportación estructurada y segura (JSON/CSV/PDF) de sus credenciales, registros y datos.",
    "rights.card1Btn": "Iniciar Solicitud de Acceso",
    "rights.card2Title": "Corregir mi Información Personal",
    "rights.card2Sub": "Derecho de Rectificación",
    "rights.card2Desc":
      "Notifique a nuestro equipo de cumplimiento datos erróneos, identificadores fiscales o información desactualizada.",
    "rights.card2Btn": "Actualizar Información",
    "rights.card3Title": "Solicitar la Eliminación de Datos Personales",
    "rights.card3Sub": "Derecho de Supresión ('Derecho al Olvido')",
    "rights.card3Desc":
      "Presente una solicitud formal para purgar datos personales, sujeto a los plazos legales de retención tributaria.",
    "rights.card3Btn": "Solicitar Eliminación",
    "rights.card4Title": "Gestionar Preferencias de Cookies",
    "rights.card4Sub": "Centro de Control de Consentimiento",
    "rights.card4Desc":
      "Revise y configure cookies analíticas, de personalización o de marketing en su navegador.",
    "rights.card4Btn": "Configurar Cookies",
    "rights.card5Title": "Presentar una Reclamación de Privacidad",
    "rights.card5Sub": "Gestión de Quejas y Escalado a la NDPC",
    "rights.card5Desc":
      "Reporte inquietudes respecto a comunicaciones no solicitadas o presunto uso indebido de su información.",
    "rights.card5Btn": "Registrar Reclamación",
    "rights.card6Title": "Contactar al Equipo DPO y Privacidad",
    "rights.card6Sub": "Canal Directo de Asesoría Legal",
    "rights.card6Desc":
      "Consulte directamente a nuestro Delegado de Protección de Datos sobre acuerdos de procesamiento (DPA).",
    "rights.card6Btn": "Enviar Mensaje al DPO",
    "rights.zeroExposure":
      "Cero Exposición Pública: La verificación de identidad es obligatoria antes de modificar o descargar registros confidenciales. Sin URLs públicas con datos sensibles.",
    "rights.sla": "Plazo de Respuesta: ≤ 30 Días",
    "rights.encrypted": "Buzón Cifrado Seguro",

    // Legal
    "legal.kicker": "Marco Jurídico Integral",
    "legal.title": "Recursos Legales y Centro de Confianza",
    "legal.subtitle":
      "Nuestra Política de Privacidad complementa los Términos de Servicio, el Acuerdo de Tratamiento de Datos (DPA) y los informes de seguridad.",
    "legal.viewDetails": "Ver Detalles",

    // FAQ
    "faq.kicker": "Respuestas a Preguntas Habituales",
    "faq.title": "Preguntas Frecuentes sobre Privacidad",
    "faq.subtitle":
      "Respuestas jurídicas claras sobre custodia de libros, infraestructura en la nube, IA y soberanía de datos.",
    "faq.searchPlaceholder": "Buscar preguntas...",
    "faq.calloutTitle":
      "¿Requiere información específica para la auditoría de su empresa?",
    "faq.calloutDesc":
      "Nuestro Delegado de Protección de Datos y equipo legal están a su completa disposición.",
    "faq.emailDpo": "Escribir al DPO",

    // Footer
    "footer.desc":
      "MsmeBooks es la plataforma SaaS integral de contabilidad, punto de venta (TPV), inventarios y gestión diseñada para impulsar a micro, pequeñas y medianas empresas en África y todo el mundo.",
    "footer.products": "Productos & Módulos",
    "footer.resources": "Recursos & Confianza",
    "footer.legal": "Gobernanza Legal",
    "footer.rightsReserved": "Todos los derechos reservados.",
    "footer.ndpaCompliant": "Conforme a la Ley NDPA 2023 de Nigeria",
    "footer.submitRequest": "Solicitar Derechos",
    "footer.backToTop": "Ir Arriba",

    // Live Chat & Support
    "chat.floatingButton": "Chat en Vivo",
    "chat.online": "En línea",
    "chat.title": "Centro de Soporte MsmeBooks",
    "chat.subtitle": "Privacidad, Cumplimiento y Soporte Técnico",
    "chat.replyTime": "Respuesta habitual en menos de 3 min",
    "chat.agentsOnline": "2 Agentes en Línea",
    "chat.tabChat": "Chat en Vivo",
    "chat.tabChannels": "Canales Directos",
    "chat.tabFaq": "Ayuda Rápida",
    "chat.greeting":
      "¡Bienvenido al soporte de MsmeBooks! ¿Cómo puede asistirle nuestro equipo legal y técnico hoy?",
    "chat.chip1": "Derechos de datos NDPA",
    "chat.chip2": "Exportar libros contables",
    "chat.chip3": "Seguridad AES-256",
    "chat.chip4": "Contactar con DPO",
    "chat.inputPlaceholder": "Escriba su consulta o mensaje...",
    "chat.send": "Enviar",
    "chat.typing": "Amina K. está escribiendo...",
    "chat.whatsapp": "Soporte WhatsApp",
    "chat.whatsappDesc": "Atención directa con nuestros asesores",
    "chat.phone": "Línea Telefónica Lagos",
    "chat.phoneDesc": "+234 (0) 1 888 6763 (Lun-Vie 8h-18h WAT)",
    "chat.email": "Correo Oficial del DPO",
    "chat.emailDesc": "Consultas formales y regulatorias",
    "chat.close": "Cerrar chat",

    // Modal
    "modal.title": "Centro de Derechos de Privacidad MsmeBooks",
    "modal.subtitle": "Procedimiento Estatutario de Solicitudes de Titulares",
    "modal.successTitle": "Solicitud Registrada de Forma Segura",
    "modal.successDesc":
      "Su solicitud de privacidad ha sido cifrada y asignada al Delegado de Protección de Datos de MsmeBooks.",
    "modal.refLabel": "Referencia de Seguimiento Estatutaria",
    "modal.keepRefNotice":
      "Conserve este número de protocolo para cualquier comunicación oficial con la empresa.",
    "modal.closeBtn": "Finalizar & Cerrar",
    "modal.reqType": "Tipo de Solicitud",
    "modal.fullName": "Nombre y Apellidos Legales",
    "modal.email": "Correo Corporativo / Profesional",
    "modal.phone": "Teléfono de Contacto (con WhatsApp)",
    "modal.businessName": "Nombre de la Empresa / Razón Social",
    "modal.role": "Cargo en la Organización",
    "modal.details": "Detalles Específicos de la Solicitud",
    "modal.detailsPlaceholder":
      "Describa los asientos contables, rectificaciones o certificaciones que solicita...",
    "modal.identityConfirm":
      "Declaro bajo juramento ser el titular legítimo de los datos o representante autorizado legalmente.",
    "modal.submitBtn": "Enviar Solicitud Cifrada",
    "modal.submitting": "Cifrando y Enviando...",
    "modal.feeNotice":
      "Aviso SAR Estatutario: Las solicitudes habituales son completamente gratuitas en virtud del artículo 34 de la NDPA 2023.",
    "modal.errorRequired": "Por favor, complete todos los campos obligatorios.",
    "modal.errorIdentity":
      "Por favor, confirme la declaración de identidad antes de enviar.",

    // Cookie Preferences Modal
    "cookie.title": "Preferencias de Cookies y Rastreo",
    "cookie.subtitle": "Gestión de Consentimiento y Almacenamiento Local",
    "cookie.saved":
      "¡Sus preferencias de consentimiento han sido actualizadas y guardadas!",
    "cookie.intro":
      "MsmeBooks respeta su soberanía digital. Personalice qué categorías de cookies y almacenamiento autoriza en su navegador.",
    "cookie.essentialTitle": "Cookies Estrictamente Necesarias",
    "cookie.essentialDesc":
      "Necesarias para la autenticación segura, control de permisos (RBAC) y prevención contra ataques CSRF.",
    "cookie.alwaysActive": "Siempre Activo (Legal)",
    "cookie.functionalTitle": "Preferencias Funcionales y Monedas",
    "cookie.functionalDesc":
      "Recuerda el idioma, la moneda activa de consulta, el tema visual y las tablas legales cacheadas.",
    "cookie.analyticsTitle": "Métricas Analíticas y Telemetría",
    "cookie.analyticsDesc":
      "Nos asiste para evaluar la velocidad técnica de la plataforma con anonimización de direcciones IP.",
    "cookie.marketingTitle": "Rastreadores de Marketing",
    "cookie.marketingDesc":
      "Utilizados para evaluar la efectividad de campañas en canales panafricanos. Desactivados por defecto.",
    "cookie.saveBtn": "Guardar Preferencias",
    "cookie.acceptAll": "Aceptar Todo",
    "cookie.rejectOptional": "Rechazar No Esenciales",

    // Hero Metrics
    "hero.metrics.title":
      "Métricas Panafricanas de Transacciones y Gobernanza Fiscal",
    "hero.metrics.desc":
      "Cifras financieras convertidas en tiempo real a su divisa seleccionada",
    "hero.metrics.msmeVolume": "Transacciones PYME Procesadas",
    "hero.metrics.msmeBase": "Base: ₦50B en 14 Mercados",
    "hero.metrics.dailyFlow": "Flujo Diario Conciliado",
    "hero.metrics.dailyBase": "Más de ₦420M conciliados/día",
    "hero.metrics.ndpaFine": "Techo Estatutario de Multas NDPA",
    "hero.metrics.ndpaBase": "Máximo Legal: ₦10M (Art. 48)",
    "hero.metrics.rightsFee": "Tarifa de Ejercicio de Derechos",
    "hero.metrics.freeSar": "Solicitudes SAR 100% Gratuitas",

    // Legal Documents
    "legal.doc.terms.title": "Términos y Condiciones Generales",
    "legal.doc.terms.desc":
      "Términos maestros del servicio que rigen las licencias de suscripción, uso legítimo y acceso al sistema.",
    "legal.doc.terms.summary":
      "Regula el licenciamiento del software, compromisos de nivel de servicio (SLA), causas de resolución y limitación de responsabilidad.",
    "legal.doc.dpa.title": "Acuerdo de Tratamiento de Datos (DPA)",
    "legal.doc.dpa.desc":
      "Cláusulas contractuales que regulan los deberes de encargado cuando MsmeBooks procesa datos empresariales.",
    "legal.doc.dpa.summary":
      "Contrato preceptivo que detalla las obligaciones de encargado bajo NDPA y RGPD, homologación de proveedores y auditorías de seguridad.",
    "legal.doc.cookie.title": "Política de Cookies",
    "legal.doc.cookie.desc":
      "Desglose exhaustivo de cookies técnicas, etiquetas analíticas y almacenamiento local utilizado.",
    "legal.doc.cookie.summary":
      "Relaciona la totalidad de cookies propias y de terceros, tiempos de caducidad e instrucciones para su gestión en el navegador.",
    "legal.doc.security.title": "Informe Técnico de Seguridad y Confianza",
    "legal.doc.security.desc":
      "Revisión arquitectónica sobre cifrado, infraestructura en la nube, protección anti-DDoS y copias de seguridad.",
    "legal.doc.security.summary":
      "Documento técnico que describe nuestra arquitectura de defensa en profundidad, cifrado TLS 1.3 y custodia bajo AES-256.",
    "legal.doc.refund.title": "Política de Devoluciones",
    "legal.doc.refund.desc":
      "Términos justos sobre discrepancias en facturación, cancelaciones de abono y reembolsos prorrateados.",
    "legal.doc.refund.summary":
      "Detalla el período de prueba de 14 días, preavisos de renovación y el procedimiento para solicitar cancelaciones.",
    "legal.doc.subprocessors.title": "Directorio de Subencargados",
    "legal.doc.subprocessors.desc":
      "Listado de proveedores de infraestructura técnica y servicios externos autorizados en MsmeBooks.",
    "legal.doc.subprocessors.summary":
      "Registro oficial de proveedores de centro de datos, redes CDN, pasarelas de pago y correo transaccional.",
    "legal.doc.reseller.title": "Acuerdo de Distribuidores y Asesores",
    "legal.doc.reseller.desc":
      "Normas de confidencialidad y gobernanza para despachos contables y distribuidores autorizados.",
    "legal.doc.reseller.summary":
      "Fija requisitos de cumplimiento y aislamiento estricto de expedientes para despachos y socios comerciales.",
    "legal.doc.aup.title": "Política de Uso Aceptable (AUP)",
    "legal.doc.aup.desc":
      "Pautas sobre actividades financieras prohibidas, facturación irregular y abusos del sistema.",
    "legal.doc.aup.summary":
      "Prohíbe expresamente el empleo de la plataforma para blanqueo de capitales, esquemas piramidales o ataques informáticos.",
  },
};
