export type LanguageCode = "en" | "fr" | "pt" | "es";

export interface LanguageDefinition {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  region: string;
}

export const SUPPORTED_LANGUAGES: LanguageDefinition[] = [
  {
    code: "en",
    name: "English",
    nativeName: "English",
    flag: "🇬🇧",
    region: "Pan-African & International (Default)",
  },
  {
    code: "fr",
    name: "French",
    nativeName: "Français",
    flag: "🇫🇷",
    region: "Afrique Francophone (Sénégal, Côte d'Ivoire, Cameroun, etc.)",
  },
  {
    code: "pt",
    name: "Portuguese",
    nativeName: "Português",
    flag: "🇵🇹",
    region: "África Lusófona (Angola, Moçambique, Cabo Verde) & Internacional",
  },
  {
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    flag: "🇪🇸",
    region: "Internacional & Guiné Equatorial",
  },
];

export interface TranslationDictionary {
  [key: string]: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    // Nav & Header
    "nav.home": "Home",
    "nav.products": "Products",
    "nav.solutions": "Solutions",
    "nav.marketplace": "Marketplace",
    "nav.addons": "Add-ons",
    "nav.integrations": "Integrations",
    "nav.partners": "Partners",
    "nav.faqs": "FAQs",
    "nav.contactUs": "Contact Us",
    "nav.searchApps": "Search apps...",
    "nav.searchShortcut": "⌘K",
    "nav.recentlyViewed": "Recently Viewed",
    "nav.recentlyViewedSubtitle": "Last 5 apps inspected in your session",
    "nav.clearAll": "Clear history",
    "nav.noRecentApps": "No recently viewed apps yet.",
    "nav.myWorkspace": "My Workspace",
    "nav.signIn": "Sign In",
    "nav.themeToggleLight": "Switch to light mode",
    "nav.themeToggleDark": "Switch to dark mode",

    // Billing Cycle Switcher & 20% Discount
    "billing.monthly": "Monthly",
    "billing.yearly": "Yearly",
    "billing.save20": "Save 20%",
    "billing.discountBadge": "20% OFF",
    "billing.billedAnnually": "Billed annually",
    "billing.billedMonthly": "Billed monthly",
    "billing.annualSavings": "Annual savings",
    "billing.cadence": "Billing Cadence",
    "billing.annualPlan": "Annual Subscription",
    "billing.monthlyPlan": "Monthly Subscription",
    "billing.saveBanner":
      "Annual billing active: 20% discount applied to all subscriptions",
    "billing.saveBannerCta":
      "Save 20% on all subscriptions with annual billing",
    "billing.perMonth": "/ month",
    "billing.perYear": "/ year",
    "billing.cancelAnytime": "Cancel or switch anytime from workspace settings",

    // Connection Status
    "conn.online": "Online",
    "conn.offlineMode": "Offline Mode",
    "conn.onlineTitle": "Online: Connected to cloud sync & live ledger",
    "conn.offlineTitle":
      "Offline Mode: Operating with local offline-first cache",
    "conn.connectedTitle": "Connected & Synchronized",
    "conn.offlineActiveTitle": "Operating in Offline Mode",
    "conn.statusLive": "Live Sync",
    "conn.statusOffline": "Local Storage",
    "conn.connectedDesc":
      "Cloud ledger sync and real-time exchange rates are active.",
    "conn.offlineDesc":
      "Internet connection unavailable. All catalog browsing, cached apps, and workspace queues continue working seamlessly.",
    "conn.resilienceTitle": "Offline-First Resilience Features",
    "conn.resilience1": "Local catalog & installed apps cache active",
    "conn.resilience2": "Pending transactions queue for auto-sync",
    "conn.resilience3": "Double-entry audit log preserved locally",
    "conn.checking": "Checking...",
    "conn.refresh": "Test Connection",
    "conn.testOffline": "Simulate Offline",
    "conn.disableSim": "Exit Offline Test",
    "conn.lastChecked": "Last verified",

    // Products dropdown
    "prod.accountingTitle": "Accounting & Bookkeeping Core",
    "prod.accountingDesc": "General ledger, bank feeds, audit records",
    "prod.posTitle": "Point of Sale (POS) Registers",
    "prod.posDesc": "Fast barcode cashier checkout",
    "prod.inventoryTitle": "Inventory & Multi-Warehouse",
    "prod.inventoryDesc": "Real-time stock valuation & batch tracking",

    // Hero Section
    "hero.badge": "The MsmeBooks Marketplace",
    "hero.headlineStart": "Discover the Tools That Make Your Business",
    "hero.headlineHighlight": "Truly Unstoppable",
    "hero.subtitle":
      "Supercharge your bookkeeping with 400+ audited add-ons, regional African payment rails, localized tax engines, and automated business integrations.",
    "hero.exploreBtn": "Explore All Tools",
    "hero.partnerBtn": "Partner With Us",
    "hero.signInPrompt": "Already using MsmeBooks?",
    "hero.signInLink": "Sign in to explore your available apps",
    "hero.connectedWorkspace": "MsmeBooks Connected Workspace",
    "hero.tabEcosystem": "Ecosystem",
    "hero.tabSettlements": "Settlements",
    "hero.tabRetail": "POS & Stock",
    "hero.netRevenue": "Net Revenue (MTD)",
    "hero.connectedApps": "Connected Apps",
    "hero.reconAccuracy": "Recon Accuracy",
    "hero.allSystemsSync": "All systems sync",
    "hero.automatedLedger": "Automated ledger",
    "hero.totalSettled": "Total Settled Volume",
    "hero.pendingPayout": "Pending Bank Payout",
    "hero.fxSaved": "FX Processing Saved",
    "hero.todaySales": "Today's POS Sales",
    "hero.averageBasket": "Average Basket",
    "hero.inventoryVal": "Inventory Valuation",
    "hero.liveSyncedStreams": "Live Synced Integration Streams",
    "hero.realTime": "Real-time",
    "hero.paystackSubtitle": "collected today · 48 invoices auto-cleared",
    "hero.whatsappSubtitle": "1,240 PDF receipts & payment links dispatched",
    "hero.aiInsightTitle": "MsmeBooks AI Insight",
    "hero.aiInsightSubtitle":
      "Branch Ikeja sales velocity up +22%; suggested reorder for 4 items",
    "hero.actionable": "Actionable",
    "hero.enterpriseBus": "MsmeBooks Multi-Tenant Enterprise Bus",
    "hero.aesTokens": "AES-256 Scoped Tokens",

    // Search and Discovery
    "search.headline": "Add to Your Business",
    "search.subheadline":
      "Explore 400+ purpose-built modules, regional payment gateways, and automated connectors tailored for growing African MSMEs.",
    "search.inputPlaceholder":
      "Search by app name, developer, category (e.g., Paystack, Inventory, WhatsApp)...",
    "search.popularTags": "Popular:",
    "search.browseAll": "All Categories",

    // Marketplace Catalogue
    "cat.filtersTitle": "Filters",
    "cat.resetFilters": "Reset",
    "cat.resetAllFilters": "Reset All Filters",
    "cat.productType": "Product Type",
    "cat.allTypes": "All Types",
    "cat.addonsOnly": "Modular Add-ons",
    "cat.integrationsOnly": "3rd-Party Integrations",
    "cat.aiToolsOnly": "AI Intelligence Tools",
    "cat.pricingModel": "Pricing Model",
    "cat.allPricing": "All Pricing",
    "cat.freeIncluded": "Free / Included",
    "cat.monthlySubscription": "Monthly Subscription",
    "cat.usageBased": "Usage-based",
    "cat.oneTime": "One-time",
    "cat.regionCoverage": "Regional Availability",
    "cat.allRegions": "All Regions",
    "cat.recentlyViewedTools": "Recently Viewed Tools",
    "cat.recentSubtitle":
      "Inspected apps will appear here for fast one-click access.",
    "cat.showingTools": "Showing {count} business tools",
    "cat.noMatchTitle": "No applications matched your criteria",
    "cat.noMatchDesc":
      "Try broadening your search term or clearing filters to view available tools.",
    "cat.sortBy": "Sort by:",
    "cat.sortPopular": "Most Popular",
    "cat.sortNewest": "Recently Added",
    "cat.sortRating": "Highest Rated",
    "cat.sortName": "Alphabetical (A-Z)",
    "cat.verifiedDeveloper": "Verified Developer",
    "cat.clearAll": "Clear all",
    "cat.recommendedTitle": "Recommended for You",
    "cat.recommendedBadge": "Personalized For Your Workspace",
    "cat.recommendedSubtitle":
      "Intelligent suggestions curated for your business industry and connected apps.",
    "cat.recommendedFilter": "Recommended Matches",
    "cat.viewAllRecommendations": "View All Recommendations",
    "cat.synergyWith": "Pairs with {app}",
    "cat.highMatch": "High Match",
    "cat.stackContext": "Curated for your active stack in {industry}",
    "cat.bulkMode": "Bulk Install",
    "cat.bulkSelectPrompt": "Select Multiple Apps",
    "cat.bulkSelectAll": "Select All",
    "cat.bulkSelectAllAvailable": "Select All Available ({count})",
    "cat.bulkDeselectAll": "Deselect All",
    "cat.bulkSelectedCount": "{count} apps selected",
    "cat.bulkInstallBtn": "Install Selected ({count})",
    "cat.bulkInstalling": "Connecting to Workspace...",
    "cat.bulkCancel": "Exit Bulk Mode",
    "cat.bulkAlreadyInstalled": "Already installed in workspace",
    "cat.bulkComingSoonNotice": "Coming soon (not installable)",

    // App Card
    "card.pricing": "Pricing",
    "card.details": "Details",
    "card.connect": "Connect",
    "card.connected": "Connected",
    "card.connecting": "Connecting...",
    "card.comingSoon": "Coming Soon",
    "card.notifyMe": "Notify Me",
    "card.onWaitlist": "On Waitlist",
    "card.disconnect": "Disconnect",
    "card.rating": "Rating",
    "card.compare": "Compare",
    "card.comparing": "Comparing",
    "compare.title": "Side-by-Side Comparison",
    "compare.subtitle":
      "Evaluate features, pricing, compatibility, and developer ratings side by side.",
    "compare.btn": "Compare ({count})",
    "compare.selectMore": "Select 2–3 apps to compare",
    "compare.clear": "Clear Compare",

    "modal.tabOverview": "Overview",
    "modal.tabFeatures": "Features & Benefits",
    "modal.tabCompatibility": "Compatibility",
    "modal.tabPricing": "Pricing & Terms",
    "modal.tabReleaseHistory": "Release History",
    "modal.tabReviews": "Reviews & Ratings",
    "modal.releaseNotes": "Release Notes & Changelog",
    "modal.latestBadge": "Latest Stable",
    "modal.currentBuild": "Current Active Build",
    "modal.releaseDate": "Released on",
    "modal.minCore": "Min MsmeBooks Core",
    "modal.allReleases": "Release Timeline",
    "modal.noExplicitChangelog":
      "Official release notes and commit history are maintained by the certified publisher.",
    "modal.developer": "Developer",
    "modal.category": "Category",
    "modal.version": "Version",
    "modal.lastUpdated": "Last Updated",
    "modal.securityAudited": "Security Audited",
    "modal.keyFeatures": "Key Features & Workflow Benefits",
    "modal.requirements": "MsmeBooks Requirements",
    "modal.minVersion": "Minimum Platform Version",
    "modal.requiredPlan": "Required Subscription Plan",
    "modal.baseModule": "Base Module Extended",
    "modal.setupChecklist": "Setup Checklist",
    "modal.commercialTerms": "Commercial Terms",
    "modal.convertedNote":
      "Converted at live ledger rate ({code} {symbol}). Base catalog price: {base}",
    "modal.billingEntity": "Billing entity:",
    "modal.billingThirdParty":
      "Billed directly by third-party provider or deducted as transaction fees.",
    "modal.billingPlatform":
      "Billed through your MsmeBooks subscription statement.",
    "modal.cancellation":
      "Cancellation: You can disconnect this application or cancel add-on renewals at any time from your Workspace Settings without cancellation penalties.",
    "modal.close": "Close",

    // Addons Section
    "addons.badge": "MsmeBooks Apps. Architecture",
    "addons.title": "Modular Business Add-ons",
    "addons.subtitle":
      "Turn on specific capabilities as your enterprise scales. Zero bloat, instant ledger synchronization, and unified audit trails.",
    "addons.activate": "Activate",
    "addons.active": "Active",
    "addons.specs": "Specs",

    // Industry Solutions
    "ind.badge": "Tailored Workflows",
    "ind.title": "Pre-Configured Industry Stacks",
    "ind.subtitle":
      "Turnkey bundles engineered for your exact operational model. One click deploys charts of accounts, POS profiles, and tax compliance templates.",
    "ind.exploreStack": "Explore Stack",
    "ind.includedApps": "Included apps & integrations",
    "ind.bundlePrice": "Bundle Pricing",

    // Integrations Section
    "integ.badge": "Ecosystem Connectors",
    "integ.title": "Banking, Payments & Channel Integrations",
    "integ.subtitle":
      "Direct API bridges to Africa's leading payment gateways, commercial banks, telecom operators, and messaging rails.",
    "integ.method": "Method",
    "integ.supportedCurrencies": "Supported Currencies",
    "integ.regionalCoverage": "Regional Coverage",
    "integ.viewSpecs": "View Specs & Docs",

    // AI Tools Section
    "ai.badge": "Autonomous Enterprise Intelligence",
    "ai.title": "Transparent AI Tools",
    "ai.subtitle":
      "Deterministic, auditable machine learning assistants that summarize financial health, detect anomalies, and predict cashflow with 100% human-in-the-loop oversight.",
    "ai.viewSpecs": "View Specifications",

    // How It Works
    "how.badge": "Seamless 3-Step Setup",
    "how.title": "How the MsmeBooks Marketplace Works",
    "how.subtitle":
      "Connect mission-critical tools in under three minutes without writing code or hiring integration engineers.",
    "how.step1Title": "1. Discover & Inspect",
    "how.step1Desc":
      "Browse audited add-ons and verified integrations that match your industry requirements and geographic compliance needs.",
    "how.step2Title": "2. Connect in One Click",
    "how.step2Desc":
      "Authorize OAuth connections or activate modular add-ons directly into your MsmeBooks tenant workspace with automated permission scoping.",
    "how.step3Title": "3. Real-Time Ledger Sync",
    "how.step3Desc":
      "Transactions, tax entries, customer data, and inventories sync automatically with complete double-entry integrity and audit trails.",

    // Trust & Security
    "trust.badge": "Enterprise Assurance",
    "trust.title": "Trust, Quality & Security Architecture",
    "trust.subtitle":
      "Every integration is sandboxed, verified against regional banking standards, and audited before being published.",
    "trust.soc": "SOC 2 & NDPR Compliant",
    "trust.socDesc":
      "Strict African and international data protection standards with localized hosting.",
    "trust.sandbox": "Sandboxed Execution",
    "trust.sandboxDesc":
      "Add-ons run in isolated containers with least-privilege API scopes.",
    "trust.audit": "Automated Continuous Audits",
    "trust.auditDesc":
      "Daily vulnerability checks and token expiration controls protecting your balance sheet.",

    // Partner Developer Section
    "partner.badge": "Developer & ISV Ecosystem",
    "partner.title": "Build for Thousands of African SMEs",
    "partner.subtitle":
      "Distribute your business applications, local payment gateways, or vertical software to high-growth enterprises across Nigeria, Kenya, Ghana, South Africa, and beyond.",
    "partner.applyBtn": "Apply as Developer Partner",

    // FAQs
    "faq.badge": "Frequently Asked Questions",
    "faq.title": "Everything You Need to Know",
    "faq.subtitle":
      "Detailed answers about integrations, security protocols, multi-currency billing, and custom app development.",

    // Final CTA
    "cta.title": "Ready to Modernize Your Business Ledger?",
    "cta.subtitle":
      "Join thousands of African MSMEs using connected apps to automate collections, payroll, inventory, and compliance.",
    "cta.exploreBtn": "Browse Marketplace Now",
    "cta.contactBtn": "Speak to a Solutions Engineer",

    // Footer
    "footer.tagline":
      "The Pan-African operating system for growing businesses.",
    "footer.rights":
      "All rights reserved. MsmeBooks is a registered financial technology trademark.",
    "footer.products": "Products",
    "footer.marketplace": "Marketplace",
    "footer.developers": "Developers",
    "footer.legal": "Legal & Trust",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms of Service",
    "footer.security": "Security Whitepaper",

    // Currency Selector
    "curr.title": "Select Display Currency",
    "curr.subtitle": "Update transaction & pricing data globally",
    "curr.searchPlaceholder": "Search currency, country, or code...",
    "curr.baseRate": "Base Ledger Currency (1.00)",
    "curr.liveFx": "Live Ledger Rate",

    // Language Selector
    "lang.title": "Display Language",
    "lang.subtitle": "Pan-African & International Localization",
    "lang.choose": "Select Language",

    // Workspace Drawer
    "ws.title": "Connected MsmeBooks Workspace",
    "ws.subtitle": "Connected MsmeBooks Workspace",
    "ws.activeFx": "Active FX",
    "ws.subscriptionTier": "Subscription Tier",
    "ws.baseFee": "Base Fee: {fee} / month",
    "ws.estimatedMonthly": "Estimated Monthly Statement",
    "ws.corePlan": "Core Plan ({plan}):",
    "ws.activeAddons": "Active Add-on Subscriptions ({count}):",
    "ws.totalRunning": "Total Workspace Running:",
    "ws.activeIntegrations": "Active Integrations ({count})",
    "ws.synced": "Synced",
    "ws.noAppsConnected": "No apps currently connected",
    "ws.noAppsDesc":
      "Explore the marketplace to connect payment gateways, WhatsApp, or add-ons.",
    "ws.securityStatus": "Workspace Security Status",
    "ws.securityDesc":
      "All active integrations communicate over encrypted TLS 1.3 channels with automated hourly token rotation.",
    "ws.close": "Close Workspace Panel",

    // Live Chat Widget
    "chat.title": "MsmeBooks Help & Support",
    "chat.subtitle": "Online · Average reply time: 2 mins",
    "chat.inputPlaceholder": "Type your question or message...",
    "chat.send": "Send",
    "chat.welcome":
      "Hello! How can we assist you with the MsmeBooks Marketplace or workspace integrations today?",
    "chat.quickHelp1": "How do I connect Paystack?",
    "chat.quickHelp2": "Billing & Currency questions",
    "chat.quickHelp3": "Become a Developer Partner",
  },

  fr: {
    // Nav & Header
    "nav.home": "Accueil",
    "nav.products": "Produits",
    "nav.solutions": "Solutions",
    "nav.marketplace": "Place de Marché",
    "nav.addons": "Extensions",
    "nav.integrations": "Intégrations",
    "nav.partners": "Partenaires",
    "nav.faqs": "FAQ",
    "nav.contactUs": "Contactez-nous",
    "nav.searchApps": "Rechercher des outils...",
    "nav.searchShortcut": "⌘K",
    "nav.recentlyViewed": "Récemment consultés",
    "nav.recentlyViewedSubtitle": "5 dernières applications explorées",
    "nav.clearAll": "Effacer l'historique",
    "nav.noRecentApps": "Aucun outil récemment consulté.",
    "nav.myWorkspace": "Mon Espace",
    "nav.signIn": "Connexion",
    "nav.themeToggleLight": "Activer le mode clair",
    "nav.themeToggleDark": "Activer le mode sombre",

    // Billing Cycle Switcher & 20% Discount
    "billing.monthly": "Mensuel",
    "billing.yearly": "Annuel",
    "billing.save20": "Économisez 20%",
    "billing.discountBadge": "-20%",
    "billing.billedAnnually": "Facturé annuellement",
    "billing.billedMonthly": "Facturé mensuellement",
    "billing.annualSavings": "Économie annuelle",
    "billing.cadence": "Cadence de Facturation",
    "billing.annualPlan": "Abonnement Annuel",
    "billing.monthlyPlan": "Abonnement Mensuel",
    "billing.saveBanner":
      "Facturation annuelle active : 20% de remise appliquée à tous les abonnements",
    "billing.saveBannerCta":
      "Économisez 20% sur tous les abonnements avec la facturation annuelle",
    "billing.perMonth": "/ mois",
    "billing.perYear": "/ an",
    "billing.cancelAnytime":
      "Annulez ou modifiez à tout moment depuis les paramètres de l'espace",

    // Connection Status
    "conn.online": "En ligne",
    "conn.offlineMode": "Mode Hors Ligne",
    "conn.onlineTitle":
      "En ligne : Connecté à la synchronisation cloud et grand livre",
    "conn.offlineTitle":
      "Mode Hors Ligne : Fonctionnement avec cache local résilient",
    "conn.connectedTitle": "Connecté & Synchronisé",
    "conn.offlineActiveTitle": "Fonctionnement en Mode Hors Ligne",
    "conn.statusLive": "Synchro Directe",
    "conn.statusOffline": "Stockage Local",
    "conn.connectedDesc":
      "La synchronisation comptable et les taux de change sont actifs.",
    "conn.offlineDesc":
      "Connexion Internet indisponible. La consultation du catalogue et vos opérations locales continuent en toute fluidité.",
    "conn.resilienceTitle": "Fonctionnalités de Résilience Hors Ligne",
    "conn.resilience1": "Cache local du catalogue et des applications actif",
    "conn.resilience2":
      "File d'attente des transactions pour synchronisation automatique",
    "conn.resilience3": "Piste d'audit en partie double préservée localement",
    "conn.checking": "Vérification...",
    "conn.refresh": "Tester la Connexion",
    "conn.testOffline": "Simuler Hors Ligne",
    "conn.disableSim": "Quitter le Test",
    "conn.lastChecked": "Dernière vérification",

    // Products dropdown
    "prod.accountingTitle": "Comptabilité & Grand Livre Central",
    "prod.accountingDesc": "Grand livre, flux bancaires, pistes d'audit",
    "prod.posTitle": "Caisses & Terminaux de Vente (POS)",
    "prod.posDesc": "Encaissement rapide avec lecteur code-barres",
    "prod.inventoryTitle": "Gestion des Stocks & Multi-Entrepôts",
    "prod.inventoryDesc": "Valorisation en temps réel & suivi des lots",

    // Hero Section
    "hero.badge": "La Place de Marché MsmeBooks",
    "hero.headlineStart": "Découvrez les outils qui rendent votre entreprise",
    "hero.headlineHighlight": "Vraiment Inarrêtable",
    "hero.subtitle":
      "Boostez votre gestion comptable avec plus de 150 extensions auditées, rails de paiement africains régionaux, moteurs fiscaux locaux et intégrations automatisées.",
    "hero.exploreBtn": "Explorer les Outils",
    "hero.partnerBtn": "Devenir Partenaire",
    "hero.signInPrompt": "Vous utilisez déjà MsmeBooks ?",
    "hero.signInLink": "Connectez-vous pour voir vos applications",
    "hero.connectedWorkspace": "Espace Connecté MsmeBooks",
    "hero.tabEcosystem": "Écosystème",
    "hero.tabSettlements": "Règlements",
    "hero.tabRetail": "Point de Vente & Stock",
    "hero.netRevenue": "Chiffre d'Affaires Net (Mois)",
    "hero.connectedApps": "Applications Connectées",
    "hero.reconAccuracy": "Précision du Rapprochement",
    "hero.allSystemsSync": "Tous les systèmes sont synchronisés",
    "hero.automatedLedger": "Grand livre automatisé",
    "hero.totalSettled": "Volume Total Réglé",
    "hero.pendingPayout": "Paiement Bancaire en Attente",
    "hero.fxSaved": "Économie sur Frais de Change",
    "hero.todaySales": "Ventes POS Aujourd'hui",
    "hero.averageBasket": "Panier Moyen",
    "hero.inventoryVal": "Valorisation des Stocks",
    "hero.liveSyncedStreams": "Flux d'Intégration Synchronisés en Direct",
    "hero.realTime": "Temps réel",
    "hero.paystackSubtitle": "encaissés aujourd'hui · 48 factures rapprochées",
    "hero.whatsappSubtitle": "1 240 reçus PDF et liens de paiement expédiés",
    "hero.aiInsightTitle": "Analyse Intelligente MsmeBooks",
    "hero.aiInsightSubtitle":
      "Vélocité des ventes de l'agence en hausse de +22 % ; réapprovisionnement conseillé",
    "hero.actionable": "Actionnable",
    "hero.enterpriseBus": "Bus d'Entreprise Multi-Tenant MsmeBooks",
    "hero.aesTokens": "Jetons Sécurisés AES-256",

    // Search and Discovery
    "search.headline": "Équipez Votre Entreprise",
    "search.subheadline":
      "Explorez plus de 150 modules sur mesure, passerelles de paiement régionales et connecteurs automatisés conçus pour les PME africaines en forte croissance.",
    "search.inputPlaceholder":
      "Rechercher par nom d'application, éditeur, catégorie (ex. Paystack, Stock, WhatsApp)...",
    "search.popularTags": "Populaire :",
    "search.browseAll": "Toutes les catégories",

    // Marketplace Catalogue
    "cat.filtersTitle": "Filtres",
    "cat.resetFilters": "Réinitialiser",
    "cat.resetAllFilters": "Réinitialiser Tous les Filtres",
    "cat.productType": "Type de Produit",
    "cat.allTypes": "Tous les Types",
    "cat.addonsOnly": "Extensions Modulaires",
    "cat.integrationsOnly": "Intégrations Tierces",
    "cat.aiToolsOnly": "Outils d'Intelligence Artificielle",
    "cat.pricingModel": "Modèle Tarifaire",
    "cat.allPricing": "Tous les Tarifs",
    "cat.freeIncluded": "Gratuit / Inclus",
    "cat.monthlySubscription": "Abonnement Mensuel",
    "cat.usageBased": "À l'usage / Par transaction",
    "cat.oneTime": "Achat Unique",
    "cat.regionCoverage": "Disponibilité Régionale",
    "cat.allRegions": "Toutes les Régions",
    "cat.recentlyViewedTools": "Outils Récemment Consultés",
    "cat.recentSubtitle":
      "Les outils examinés apparaîtront ici pour un accès rapide en un clic.",
    "cat.showingTools": "Affichage de {count} outils d'entreprise",
    "cat.noMatchTitle": "Aucune application ne correspond à vos critères",
    "cat.noMatchDesc":
      "Essayez d'élargir votre recherche ou de réinitialiser vos filtres.",
    "cat.sortBy": "Trier par :",
    "cat.sortPopular": "Les Plus Populaires",
    "cat.sortNewest": "Ajoutés Récemment",
    "cat.sortRating": "Mieux Notés",
    "cat.sortName": "Alphabétique (A-Z)",
    "cat.verifiedDeveloper": "Développeur Vérifié",
    "cat.clearAll": "Tout effacer",
    "cat.recommendedTitle": "Recommandé pour Vous",
    "cat.recommendedBadge": "Personnalisé pour Votre Espace",
    "cat.recommendedSubtitle":
      "Suggestions intelligentes sélectionnées pour votre secteur et vos applications connectées.",
    "cat.recommendedFilter": "Recommandations Ciblées",
    "cat.viewAllRecommendations": "Voir Toutes les Recommandations",
    "cat.synergyWith": "Complète {app}",
    "cat.highMatch": "Forte Compatibilité",
    "cat.stackContext": "Sélectionné pour votre stack en {industry}",
    "cat.bulkMode": "Installation groupée",
    "cat.bulkSelectPrompt":
      "Sélectionnez plusieurs applications disponibles à connecter",
    "cat.bulkSelectAllAvailable": "Tout sélectionner ({count})",
    "cat.bulkDeselectAll": "Tout désélectionner",
    "cat.bulkSelectedCount": "{count} sélectionnées",
    "cat.bulkInstallBtn": "Installer la sélection ({count})",
    "cat.bulkInstalling": "Connexion en cours...",
    "cat.bulkCancel": "Quitter le mode groupé",
    "cat.bulkAlreadyInstalled": "Déjà installée",
    "cat.bulkComingSoonNotice": "Bientôt disponible",

    // App Card
    "card.pricing": "Tarification",
    "card.details": "Détails",
    "card.connect": "Connecter",
    "card.connected": "Connecté",
    "card.connecting": "Connexion...",
    "card.comingSoon": "Bientôt Disponible",
    "card.notifyMe": "Me prévenir",
    "card.onWaitlist": "Inscrit",
    "card.disconnect": "Déconnecter",
    "card.rating": "Note",
    "card.compare": "Comparer",
    "card.comparing": "Comparé",
    "compare.title": "Comparaison Côte à Côte",
    "compare.subtitle":
      "Évaluez les fonctionnalités, tarifs, compatibilité et notes des développeurs côte à côte.",
    "compare.btn": "Comparer ({count})",
    "compare.selectMore": "Sélectionnez 2 à 3 applications",
    "compare.clear": "Effacer",

    // App Detail Modal
    "modal.tabOverview": "Aperçu",
    "modal.tabFeatures": "Fonctionnalités & Avantages",
    "modal.tabCompatibility": "Compatibilité",
    "modal.tabPricing": "Tarifs & Conditions",
    "modal.tabReleaseHistory": "Historique des versions",
    "modal.tabReviews": "Avis & Évaluations",
    "modal.releaseNotes": "Notes de version & Journal des modifications",
    "modal.latestBadge": "Dernière Version Stable",
    "modal.currentBuild": "Version Active Actuelle",
    "modal.releaseDate": "Publié le",
    "modal.minCore": "Version Core MsmeBooks Minimale",
    "modal.allReleases": "Chronologie des Mises à Jour",
    "modal.noExplicitChangelog":
      "Les notes de version officielles et l'historique détaillé des commits sont maintenus par l'éditeur certifié.",
    "modal.developer": "Éditeur",
    "modal.category": "Catégorie",
    "modal.version": "Version",
    "modal.lastUpdated": "Dernière mise à jour",
    "modal.securityAudited": "Audit de Sécurité Validé",
    "modal.keyFeatures": "Fonctionnalités Clés & Bénéfices",
    "modal.requirements": "Prérequis MsmeBooks",
    "modal.minVersion": "Version Minimale Requise",
    "modal.requiredPlan": "Formule d'Abonnement Requise",
    "modal.baseModule": "Module de Base Étendu",
    "modal.setupChecklist": "Liste de Contrôle d'Installation",
    "modal.commercialTerms": "Conditions Commerciales",
    "modal.convertedNote":
      "Converti au taux de change en direct ({code} {symbol}). Tarif de base : {base}",
    "modal.billingEntity": "Entité de Facturation :",
    "modal.billingThirdParty":
      "Facturé directement par le prestataire tiers ou déduit des frais de transaction.",
    "modal.billingPlatform": "Facturé sur votre relevé d'abonnement MsmeBooks.",
    "modal.cancellation":
      "Résiliation : Vous pouvez déconnecter cette application ou annuler le renouvellement à tout moment depuis les paramètres de votre espace, sans pénalité.",
    "modal.close": "Fermer",

    // Addons Section
    "addons.badge": "Architecture Modulaire Inspirée de WorkDo & Odoo",
    "addons.title": "Extensions Métier Modulaires",
    "addons.subtitle":
      "Activez des fonctionnalités ciblées au rythme de la croissance de votre entreprise. Aucun superflu, synchronisation instantanée du grand livre.",
    "addons.activate": "Activer",
    "addons.active": "Actif",
    "addons.specs": "Spécifications",

    // Industry Solutions
    "ind.badge": "Flux de Travail Sectoriels",
    "ind.title": "Suites Sectorielles Pré-Configurées",
    "ind.subtitle":
      "Des ensembles clés en main conçus pour votre modèle opérationnel. Déployez en un clic vos plans comptables, profils POS et modèles fiscaux.",
    "ind.exploreStack": "Découvrir la Suite",
    "ind.includedApps": "Applications & intégrations incluses",
    "ind.bundlePrice": "Tarif du Pack",

    // Integrations Section
    "integ.badge": "Connecteurs d'Écosystème",
    "integ.title": "Banques, Paiements & Canaux de Vente",
    "integ.subtitle":
      "Passerelles API directes vers les plus grands réseaux de paiement, banques commerciales, opérateurs télécoms et canaux SMS/WhatsApp d'Afrique.",
    "integ.method": "Méthode",
    "integ.supportedCurrencies": "Devises Prises en Charge",
    "integ.regionalCoverage": "Couverture Régionale",
    "integ.viewSpecs": "Voir Spécifications & Docs",

    // AI Tools Section
    "ai.badge": "Intelligence d'Entreprise Autonome",
    "ai.title": "Outils d'IA Transparents & Auditables",
    "ai.subtitle":
      "Des assistants d'apprentissage automatique déterministes qui synthétisent la santé financière, repèrent les anomalies et prévoient la trésorerie sous contrôle humain.",
    "ai.viewSpecs": "Voir les Spécifications",

    // How It Works
    "how.badge": "Installation Simple en 3 Étapes",
    "how.title": "Comment Fonctionne la Place de Marché",
    "how.subtitle":
      "Connectez vos applications stratégiques en moins de trois minutes, sans compétences techniques ni développeurs.",
    "how.step1Title": "1. Découvrez & Examinez",
    "how.step1Desc":
      "Parcourez les extensions auditées et intégrations certifiées répondant à vos exigences métier et réglementaires régionales.",
    "how.step2Title": "2. Connectez en Un Clic",
    "how.step2Desc":
      "Autorisez les accès OAuth ou activez les modules directement dans votre espace MsmeBooks avec un périmètre de permissions restreint.",
    "how.step3Title": "3. Synchronisation Automatique",
    "how.step3Desc":
      "Vos transactions, écritures fiscales, clients et stocks se synchronisent automatiquement avec intégrité en partie double.",

    // Trust & Security
    "trust.badge": "Garantie Haute Sécurité",
    "trust.title": "Architecture de Sécurité & Conformité",
    "trust.subtitle":
      "Chaque intégration est isolée dans un bac à sable, vérifiée selon les normes bancaires régionales et auditée avant publication.",
    "trust.soc": "Conforme SOC 2 & Protection des Données",
    "trust.socDesc":
      "Respect rigoureux des réglementations africaines et internationales sur les données d'entreprise.",
    "trust.sandbox": "Exécution Isolée en Conteneur",
    "trust.sandboxDesc":
      "Les extensions fonctionnent dans des environnements sandbox avec permissions minimales.",
    "trust.audit": "Audits Continus Automatisés",
    "trust.auditDesc":
      "Contrôles quotidiens des vulnérabilités et rotation automatisée des clés de session.",

    // Partner Developer Section
    "partner.badge": "Programme Développeurs & Éditeurs",
    "partner.title": "Développez pour des Milliers de PME Africaines",
    "partner.subtitle":
      "Distribuez vos applications de gestion, passerelles de paiement locales ou logiciels verticaux auprès d'entreprises au Nigéria, au Sénégal, en Côte d'Ivoire, au Cameroun et au-delà.",
    "partner.applyBtn": "Postuler au Programme Partenaire",

    // FAQs
    "faq.badge": "Questions Fréquentes",
    "faq.title": "Tout Ce Que Vous Devez Savoir",
    "faq.subtitle":
      "Des réponses détaillées sur les intégrations, protocoles de sécurité, facturation multi-devises et développement sur mesure.",

    // Final CTA
    "cta.title": "Prêt à Moderniser la Comptabilité de Votre Entreprise ?",
    "cta.subtitle":
      "Rejoignez des milliers de PME africaines qui automatisent leurs encaissements, paies, stocks et déclarations fiscales.",
    "cta.exploreBtn": "Parcourir la Place de Marché",
    "cta.contactBtn": "Parler à un Ingénieur Solutions",

    // Footer
    "footer.tagline":
      "Le système d'exploitation panafricain pour les entreprises en croissance.",
    "footer.rights":
      "Tous droits réservés. MsmeBooks est une marque technologique déposée.",
    "footer.products": "Produits",
    "footer.marketplace": "Place de Marché",
    "footer.developers": "Développeurs",
    "footer.legal": "Mentions Légales & Sécurité",
    "footer.privacy": "Politique de Confidentialité",
    "footer.terms": "Conditions d'Utilisation",
    "footer.security": "Livre Blanc de Sécurité",

    // Currency Selector
    "curr.title": "Sélectionner la Devise d'Affichage",
    "curr.subtitle": "Mettre à jour les transactions et tarifs mondialement",
    "curr.searchPlaceholder": "Rechercher devise, pays ou code...",
    "curr.baseRate": "Devise de Référence du Grand Livre (1.00)",
    "curr.liveFx": "Taux de Change en Direct",

    // Language Selector
    "lang.title": "Langue d'Affichage",
    "lang.subtitle": "Localisation Panafricaine & Internationale",
    "lang.choose": "Choisir la Langue",

    // Workspace Drawer
    "ws.title": "Espace Connecté MsmeBooks",
    "ws.subtitle": "Espace Connecté MsmeBooks",
    "ws.activeFx": "Devise Active",
    "ws.subscriptionTier": "Niveau d'Abonnement",
    "ws.baseFee": "Tarif de Base : {fee} / mois",
    "ws.estimatedMonthly": "Relevé Mensuel Estimatif",
    "ws.corePlan": "Formule Principale ({plan}) :",
    "ws.activeAddons": "Abonnements Extensions Actives ({count}) :",
    "ws.totalRunning": "Coût Mensuel Total de l'Espace :",
    "ws.activeIntegrations": "Intégrations Actives ({count})",
    "ws.synced": "Synchronisé",
    "ws.noAppsConnected": "Aucune application actuellement connectée",
    "ws.noAppsDesc":
      "Explorez la place de marché pour connecter passerelles de paiement, WhatsApp ou modules métier.",
    "ws.securityStatus": "État de Sécurité de l'Espace",
    "ws.securityDesc":
      "Toutes les intégrations communiquent sur des canaux chiffrés TLS 1.3 avec rotation horaire des jetons.",
    "ws.close": "Fermer le Panneau Espace",

    // Live Chat Widget
    "chat.title": "Support & Assistance MsmeBooks",
    "chat.subtitle": "En ligne · Temps de réponse moyen : 2 min",
    "chat.inputPlaceholder": "Écrivez votre message ou question...",
    "chat.send": "Envoyer",
    "chat.welcome":
      "Bonjour ! Comment pouvons-nous vous aider aujourd'hui sur la place de marché MsmeBooks ?",
    "chat.quickHelp1": "Comment connecter Paystack ?",
    "chat.quickHelp2": "Questions sur la facturation & devises",
    "chat.quickHelp3": "Devenir Développeur Partenaire",
  },

  pt: {
    // Nav & Header
    "nav.home": "Início",
    "nav.products": "Produtos",
    "nav.solutions": "Soluções",
    "nav.marketplace": "Mercado",
    "nav.addons": "Módulos",
    "nav.integrations": "Integrações",
    "nav.partners": "Parceiros",
    "nav.faqs": "Perguntas Frequentes",
    "nav.contactUs": "Fale Conosco",
    "nav.searchApps": "Buscar aplicações...",
    "nav.searchShortcut": "⌘K",
    "nav.recentlyViewed": "Vistos Recentemente",
    "nav.recentlyViewedSubtitle": "Últimas 5 aplicações inspecionadas",
    "nav.clearAll": "Limpar histórico",
    "nav.noRecentApps": "Nenhuma aplicação visualizada recentemente.",
    "nav.myWorkspace": "Meu Espaço",
    "nav.signIn": "Entrar",
    "nav.themeToggleLight": "Mudar para tema claro",
    "nav.themeToggleDark": "Mudar para tema escuro",

    // Billing Cycle Switcher & 20% Discount
    "billing.monthly": "Mensal",
    "billing.yearly": "Anual",
    "billing.save20": "Poupe 20%",
    "billing.discountBadge": "-20%",
    "billing.billedAnnually": "Faturado anualmente",
    "billing.billedMonthly": "Faturado mensalmente",
    "billing.annualSavings": "Poupança anual",
    "billing.cadence": "Ciclo de Faturação",
    "billing.annualPlan": "Assinatura Anual",
    "billing.monthlyPlan": "Assinatura Mensal",
    "billing.saveBanner":
      "Faturação anual ativa: 20% de desconto aplicado a todas as assinaturas",
    "billing.saveBannerCta":
      "Poupe 20% em todas as assinaturas escolhendo a faturação anual",
    "billing.perMonth": "/ mês",
    "billing.perYear": "/ ano",
    "billing.cancelAnytime":
      "Cancele ou altere a qualquer momento nas definições da conta",

    // Connection Status
    "conn.online": "Online",
    "conn.offlineMode": "Modo Offline",
    "conn.onlineTitle":
      "Online: Conectado à sincronização em nuvem e livro-razão",
    "conn.offlineTitle": "Modo Offline: A operar com cache local resiliente",
    "conn.connectedTitle": "Conectado & Sincronizado",
    "conn.offlineActiveTitle": "A operar em Modo Offline",
    "conn.statusLive": "Sincronizado",
    "conn.statusOffline": "Armazenamento Local",
    "conn.connectedDesc":
      "A sincronização do razão e taxas de câmbio em tempo real estão ativas.",
    "conn.offlineDesc":
      "Conexão à Internet indisponível. A navegação no catálogo e operações em fila continuam normalmente.",
    "conn.resilienceTitle": "Recursos de Resiliência Offline",
    "conn.resilience1": "Cache local do catálogo e aplicações ativo",
    "conn.resilience2": "Fila de transações com sincronização automática",
    "conn.resilience3": "Trilha de auditoria por partidas dobradas preservada",
    "conn.checking": "A verificar...",
    "conn.refresh": "Testar Conexão",
    "conn.testOffline": "Simular Offline",
    "conn.disableSim": "Sair do Modo Teste",
    "conn.lastChecked": "Última verificação",

    // Products dropdown
    "prod.accountingTitle": "Contabilidade & Razão Principal",
    "prod.accountingDesc": "Livro-razão, feeds bancários, trilhas de auditoria",
    "prod.posTitle": "Pontos de Venda (POS)",
    "prod.posDesc": "Caixa ágil com leitor de código de barras",
    "prod.inventoryTitle": "Gestão de Estoque & Multi-Armazém",
    "prod.inventoryDesc": "Valoração em tempo real & rastreamento de lotes",

    // Hero Section
    "hero.badge": "O Mercado MsmeBooks",
    "hero.headlineStart": "Descubra as ferramentas que tornam o seu negócio",
    "hero.headlineHighlight": "Verdadeiramente Imparável",
    "hero.subtitle":
      "Potencialize a sua gestão contabilística com mais de 150 módulos auditados, canais de pagamento africanos regionais, motores fiscais locais e integrações automatizadas.",
    "hero.exploreBtn": "Explorar Todas as Ferramentas",
    "hero.partnerBtn": "Seja Nosso Parceiro",
    "hero.signInPrompt": "Já utiliza o MsmeBooks?",
    "hero.signInLink": "Inicie sessão para ver as suas aplicações",
    "hero.connectedWorkspace": "Espaço de Trabalho Conectado MsmeBooks",
    "hero.tabEcosystem": "Ecossistema",
    "hero.tabSettlements": "Liquidações",
    "hero.tabRetail": "POS & Estoque",
    "hero.netRevenue": "Receita Líquida (Mês)",
    "hero.connectedApps": "Aplicações Conectadas",
    "hero.reconAccuracy": "Precisão de Reconciliação",
    "hero.allSystemsSync": "Todos os sistemas sincronizados",
    "hero.automatedLedger": "Livro-razão automatizado",
    "hero.totalSettled": "Volume Total Liquidado",
    "hero.pendingPayout": "Pagamento Bancário Pendente",
    "hero.fxSaved": "Poupança em Câmbio & Taxas",
    "hero.todaySales": "Vendas POS de Hoje",
    "hero.averageBasket": "Ticket Médio",
    "hero.inventoryVal": "Valoração de Estoque",
    "hero.liveSyncedStreams": "Fluxos de Integração Sincronizados em Direto",
    "hero.realTime": "Tempo real",
    "hero.paystackSubtitle": "recebidos hoje · 48 faturas reconciliadas",
    "hero.whatsappSubtitle":
      "1.240 recibos em PDF e links de pagamento emitidos",
    "hero.aiInsightTitle": "Análise Inteligente MsmeBooks",
    "hero.aiInsightSubtitle":
      "Velocidade de vendas da filial aumentou +22%; reposição sugerida para 4 itens",
    "hero.actionable": "Acionável",
    "hero.enterpriseBus": "Barramento Empresarial Multi-Tenant MsmeBooks",
    "hero.aesTokens": "Tokens com Criptografia AES-256",

    // Search and Discovery
    "search.headline": "Potencialize o Seu Negócio",
    "search.subheadline":
      "Explore mais de 150 módulos concebidos à medida, gateways de pagamento regionais e conectores automáticos pensados para as PMEs africanas.",
    "search.inputPlaceholder":
      "Buscar por nome da aplicação, programador, categoria (ex.: Paystack, Estoque, WhatsApp)...",
    "search.popularTags": "Popular:",
    "search.browseAll": "Todas as Categorias",

    // Marketplace Catalogue
    "cat.filtersTitle": "Filtros",
    "cat.resetFilters": "Redefinir",
    "cat.resetAllFilters": "Redefinir Todos os Filtros",
    "cat.productType": "Tipo de Produto",
    "cat.allTypes": "Todos os Tipos",
    "cat.addonsOnly": "Módulos Adicionais",
    "cat.integrationsOnly": "Integrações de Terceiros",
    "cat.aiToolsOnly": "Ferramentas de Inteligência Artificial",
    "cat.pricingModel": "Modelo de Preço",
    "cat.allPricing": "Todos os Preços",
    "cat.freeIncluded": "Gratuito / Incluído",
    "cat.monthlySubscription": "Subscrição Mensal",
    "cat.usageBased": "Por Uso / Transação",
    "cat.oneTime": "Compra Única",
    "cat.regionCoverage": "Disponibilidade Regional",
    "cat.allRegions": "Todas as Regiões",
    "cat.recentlyViewedTools": "Ferramentas Vistas Recentemente",
    "cat.recentSubtitle":
      "Aplicações inspecionadas aparecerão aqui para acesso rápido com um clique.",
    "cat.showingTools": "A apresentar {count} ferramentas empresariais",
    "cat.noMatchTitle": "Nenhuma aplicação corresponde aos seus critérios",
    "cat.noMatchDesc": "Tente alargar a sua pesquisa ou redefinir os filtros.",
    "cat.sortBy": "Ordenar por:",
    "cat.sortPopular": "Mais Populares",
    "cat.sortNewest": "Adicionados Recentemente",
    "cat.sortRating": "Mais Bem Avaliadas",
    "cat.sortName": "Alfabética (A-Z)",
    "cat.verifiedDeveloper": "Programador Verificado",
    "cat.clearAll": "Limpar tudo",
    "cat.recommendedTitle": "Recomendado para Si",
    "cat.recommendedBadge": "Personalizado para o Seu Espaço",
    "cat.recommendedSubtitle":
      "Sugestões inteligentes selecionadas para o seu setor e aplicações conectadas.",
    "cat.recommendedFilter": "Apenas Recomendados",
    "cat.viewAllRecommendations": "Ver Todas as Recomendações",
    "cat.synergyWith": "Combina com {app}",
    "cat.highMatch": "Alta Afinidade",
    "cat.stackContext": "Personalizado para a sua empresa em {industry}",
    "cat.bulkMode": "Instalação em Lote",
    "cat.bulkSelectPrompt":
      "Selecione várias aplicações disponíveis para conectar",
    "cat.bulkSelectAllAvailable": "Selecionar Todas ({count})",
    "cat.bulkDeselectAll": "Desselecionar Todas",
    "cat.bulkSelectedCount": "{count} selecionadas",
    "cat.bulkInstallBtn": "Instalar Selecionadas ({count})",
    "cat.bulkInstalling": "A conectar...",
    "cat.bulkCancel": "Sair do Modo em Lote",
    "cat.bulkAlreadyInstalled": "Já instalada",
    "cat.bulkComingSoonNotice": "Em breve",

    // App Card
    "card.pricing": "Preço",
    "card.details": "Detalhes",
    "card.connect": "Conectar",
    "card.connected": "Conectado",
    "card.connecting": "A conectar...",
    "card.comingSoon": "Em Breve",
    "card.notifyMe": "Notificar-me",
    "card.onWaitlist": "Na Lista",
    "card.disconnect": "Desconectar",
    "card.rating": "Avaliação",
    "card.compare": "Comparar",
    "card.comparing": "A comparar",
    "compare.title": "Comparação Lado a Lado",
    "compare.subtitle":
      "Avalie funcionalidades, preços, compatibilidade e classificações lado a lado.",
    "compare.btn": "Comparar ({count})",
    "compare.selectMore": "Selecione 2–3 aplicações",
    "compare.clear": "Limpar",

    // App Detail Modal
    "modal.tabOverview": "Visão Geral",
    "modal.tabFeatures": "Funcionalidades & Benefícios",
    "modal.tabCompatibility": "Compatibilidade",
    "modal.tabPricing": "Preços & Termos",
    "modal.tabReleaseHistory": "Histórico de Versões",
    "modal.tabReviews": "Avaliações & Comentários",
    "modal.releaseNotes": "Notas de Lançamento & Registo de Alterações",
    "modal.latestBadge": "Última Versão Estável",
    "modal.currentBuild": "Versão Ativa Atual",
    "modal.releaseDate": "Lançado em",
    "modal.minCore": "Versão Principal Mínima do MsmeBooks",
    "modal.allReleases": "Cronologia de Atualizações",
    "modal.noExplicitChangelog":
      "As notas de lançamento oficiais e o histórico de alterações são mantidos pelo parceiro certificado.",
    "modal.developer": "Desenvolvedor",
    "modal.category": "Categoria",
    "modal.version": "Versão",
    "modal.lastUpdated": "Última Atualização",
    "modal.securityAudited": "Auditoria de Segurança Aprovada",
    "modal.keyFeatures": "Principais Funcionalidades",
    "modal.requirements": "Requisitos do MsmeBooks",
    "modal.minVersion": "Versão Mínima da Plataforma",
    "modal.requiredPlan": "Plano de Subscrição Necessário",
    "modal.baseModule": "Módulo de Base Expandido",
    "modal.setupChecklist": "Checklist de Configuração",
    "modal.commercialTerms": "Condições Comerciais",
    "modal.convertedNote":
      "Convertido à taxa de câmbio atual ({code} {symbol}). Preço base do catálogo: {base}",
    "modal.billingEntity": "Entidade de Faturação:",
    "modal.billingThirdParty":
      "Faturado diretamente pelo fornecedor parceiro ou debitado como taxas de transação.",
    "modal.billingPlatform":
      "Faturado através do seu extrato de subscrição MsmeBooks.",
    "modal.cancellation":
      "Cancelamento: Pode desconectar esta aplicação ou cancelar renovações a qualquer momento nas Definições do seu Espaço de Trabalho, sem qualquer penalização.",
    "modal.close": "Fechar",

    // Addons Section
    "addons.badge": "Arquitetura Modular Inspirada em WorkDo & Odoo",
    "addons.title": "Módulos Empresariais Modulares",
    "addons.subtitle":
      "Ative funcionalidades específicas à medida que o seu negócio cresce. Sem excessos, sincronização instantânea com o razão.",
    "addons.activate": "Ativar",
    "addons.active": "Ativo",
    "addons.specs": "Especificações",

    // Industry Solutions
    "ind.badge": "Fluxos de Trabalho Personalizados",
    "ind.title": "Pacotes Setoriais Pré-Configurados",
    "ind.subtitle":
      "Soluções completas e desenhadas para o seu modelo operacional. Implemente com um clique planos de contas, perfis de POS e conformidade fiscal.",
    "ind.exploreStack": "Explorar Pacote",
    "ind.includedApps": "Aplicações e integrações incluídas",
    "ind.bundlePrice": "Preço do Pacote",

    // Integrations Section
    "integ.badge": "Conectores do Ecossistema",
    "integ.title": "Banca, Pagamentos & Canais de Comunicação",
    "integ.subtitle":
      "Pontes diretas via API com as principais redes de pagamento, bancos comerciais e canais de mensagens de África.",
    "integ.method": "Método",
    "integ.supportedCurrencies": "Moedas Suportadas",
    "integ.regionalCoverage": "Cobertura Regional",
    "integ.viewSpecs": "Ver Especificações & Docs",

    // AI Tools Section
    "ai.badge": "Inteligência Empresarial Autónoma",
    "ai.title": "Ferramentas de IA Transparentes & Auditáveis",
    "ai.subtitle":
      "Assistentes determinísticos de aprendizagem automática que resumem a saúde financeira, detetam anomalias e preveem o fluxo de caixa com supervisão humana total.",
    "ai.viewSpecs": "Ver Especificações",

    // How It Works
    "how.badge": "Configuração Simples em 3 Passos",
    "how.title": "Como Funciona o Mercado MsmeBooks",
    "how.subtitle":
      "Conecte ferramentas indispensáveis em menos de três minutos, sem escrever código nem contratar especialistas em integração.",
    "how.step1Title": "1. Descubra & Inspecione",
    "how.step1Desc":
      "Consulte módulos auditados e integrações certificadas que satisfazem as suas necessidades operacionais e fiscais regionais.",
    "how.step2Title": "2. Conecte com Um Clique",
    "how.step2Desc":
      "Autorize ligações OAuth ou ative módulos adicionais diretamente no seu espaço de trabalho com permissões bem delimitadas.",
    "how.step3Title": "3. Sincronização em Tempo Real",
    "how.step3Desc":
      "Transações, lançamentos fiscais, clientes e inventários são sincronizados automaticamente com partidas dobradas e auditoria total.",

    // Trust & Security
    "trust.badge": "Garantia Empresarial",
    "trust.title": "Arquitetura de Confiança, Qualidade & Segurança",
    "trust.subtitle":
      "Todas as integrações operam em sandbox segura, são validadas segundo normas bancárias regionais e auditadas com rigor.",
    "trust.soc": "Conformidade SOC 2 & Proteção de Dados",
    "trust.socDesc":
      "Conformidade rigorosa com regulamentações africanas e internacionais de proteção de dados.",
    "trust.sandbox": "Execução Isolada em Sandbox",
    "trust.sandboxDesc":
      "Módulos correm em contentores seguros com permissões estritamente necessárias.",
    "trust.audit": "Auditorias Contínuas e Automáticas",
    "trust.auditDesc":
      "Monitorização diária de vulnerabilidades e rotação automática de chaves de autenticação.",

    // Partner Developer Section
    "partner.badge": "Ecossistema de Desenvolvedores",
    "partner.title": "Construa para Milhares de PMEs Africanas",
    "partner.subtitle":
      "Distribua as suas aplicações de gestão, gateways de pagamento locais ou software vertical a empresas em Angola, Moçambique, Nigéria, Quénia e outros mercados.",
    "partner.applyBtn": "Candidatar-se como Parceiro Desenvolvedor",

    // FAQs
    "faq.badge": "Perguntas Frequentes",
    "faq.title": "Tudo O Que Precisa de Saber",
    "faq.subtitle":
      "Respostas completas sobre integrações, protocolos de segurança, faturação em múltiplas moedas e desenvolvimento à medida.",

    // Final CTA
    "cta.title":
      "Pronto para Modernizar a Gestão Contabilística da Sua Empresa?",
    "cta.subtitle":
      "Junte-se a milhares de PMEs africanas que utilizam aplicações conectadas para automatizar cobranças, salários, inventário e impostos.",
    "cta.exploreBtn": "Explorar o Mercado Agora",
    "cta.contactBtn": "Falar com um Especialista",

    // Footer
    "footer.tagline":
      "O sistema operacional pan-africano para empresas em expansão.",
    "footer.rights":
      "Todos os direitos reservados. MsmeBooks é uma marca tecnológica registada.",
    "footer.products": "Produtos",
    "footer.marketplace": "Mercado",
    "footer.developers": "Programadores",
    "footer.legal": "Termos Legais & Segurança",
    "footer.privacy": "Política de Privacidade",
    "footer.terms": "Termos de Serviço",
    "footer.security": "Segurança & Auditoria",

    // Currency Selector
    "curr.title": "Selecionar Moeda de Exibição",
    "curr.subtitle": "Atualize transações e preços globalmente",
    "curr.searchPlaceholder": "Pesquisar moeda, país ou código...",
    "curr.baseRate": "Moeda Base do Razão (1.00)",
    "curr.liveFx": "Taxa de Câmbio em Direto",

    // Language Selector
    "lang.title": "Idioma de Exibição",
    "lang.subtitle": "Localização Pan-Africana & Internacional",
    "lang.choose": "Escolher Idioma",

    // Workspace Drawer
    "ws.title": "Espaço de Trabalho MsmeBooks",
    "ws.subtitle": "Espaço de Trabalho Conectado MsmeBooks",
    "ws.activeFx": "Moeda Ativa",
    "ws.subscriptionTier": "Nível de Subscrição",
    "ws.baseFee": "Tarifa Base: {fee} / mês",
    "ws.estimatedMonthly": "Extrato Mensal Estimado",
    "ws.corePlan": "Plano Principal ({plan}):",
    "ws.activeAddons": "Subscrições de Módulos Ativos ({count}):",
    "ws.totalRunning": "Custo Mensal Total do Espaço:",
    "ws.activeIntegrations": "Integrações Ativas ({count})",
    "ws.synced": "Sincronizado",
    "ws.noAppsConnected": "Nenhuma aplicação conectada no momento",
    "ws.noAppsDesc":
      "Explore o mercado para conectar gateways de pagamento, WhatsApp ou extensões empresariais.",
    "ws.securityStatus": "Estado de Segurança do Espaço",
    "ws.securityDesc":
      "Todas as integrações ativas comunicam através de canais encriptados TLS 1.3 com rotação de tokens horária.",
    "ws.close": "Fechar Painel do Espaço",

    // Live Chat Widget
    "chat.title": "Suporte & Ajuda MsmeBooks",
    "chat.subtitle": "Online · Tempo de resposta médio: 2 min",
    "chat.inputPlaceholder": "Escreva a sua dúvida ou mensagem...",
    "chat.send": "Enviar",
    "chat.welcome":
      "Olá! Como podemos ajudar hoje com o mercado e as integrações do MsmeBooks?",
    "chat.quickHelp1": "Como conecto o Paystack?",
    "chat.quickHelp2": "Dúvidas sobre moedas e faturação",
    "chat.quickHelp3": "Ser um Parceiro Desenvolvedor",
  },

  es: {
    // Nav & Header
    "nav.home": "Inicio",
    "nav.products": "Productos",
    "nav.solutions": "Soluciones",
    "nav.marketplace": "Mercado",
    "nav.addons": "Módulos",
    "nav.integrations": "Integraciones",
    "nav.partners": "Socios",
    "nav.faqs": "Preguntas Frecuentes",
    "nav.contactUs": "Contáctenos",
    "nav.searchApps": "Buscar aplicaciones...",
    "nav.searchShortcut": "⌘K",
    "nav.recentlyViewed": "Vistos Recientemente",
    "nav.recentlyViewedSubtitle": "Últimas 5 aplicaciones consultadas",
    "nav.clearAll": "Borrar historial",
    "nav.noRecentApps": "No hay aplicaciones vistas recientemente.",
    "nav.myWorkspace": "Mi Espacio",
    "nav.signIn": "Iniciar Sesión",
    "nav.themeToggleLight": "Cambiar a modo claro",
    "nav.themeToggleDark": "Cambiar a modo oscuro",

    // Billing Cycle Switcher & 20% Discount
    "billing.monthly": "Mensual",
    "billing.yearly": "Anual",
    "billing.save20": "Ahorra 20%",
    "billing.discountBadge": "-20%",
    "billing.billedAnnually": "Facturado anualmente",
    "billing.billedMonthly": "Facturado mensualmente",
    "billing.annualSavings": "Ahorro anual",
    "billing.cadence": "Ciclo de Facturación",
    "billing.annualPlan": "Suscripción Anual",
    "billing.monthlyPlan": "Suscripción Mensual",
    "billing.saveBanner":
      "Facturación anual activa: 20% de descuento aplicado en todas las suscripciones",
    "billing.saveBannerCta":
      "Ahorre un 20% en todas las suscripciones eligiendo el plan anual",
    "billing.perMonth": "/ mes",
    "billing.perYear": "/ año",
    "billing.cancelAnytime":
      "Cancele o cambie en cualquier momento desde la configuración de su espacio",

    // Connection Status
    "conn.online": "En línea",
    "conn.offlineMode": "Modo Sin Conexión",
    "conn.onlineTitle":
      "En línea: Conectado a sincronización en la nube y libro mayor",
    "conn.offlineTitle":
      "Modo Sin Conexión: Operando con caché local resistente",
    "conn.connectedTitle": "Conectado & Sincronizado",
    "conn.offlineActiveTitle": "Operando en Modo Sin Conexión",
    "conn.statusLive": "Sincronización en Vivo",
    "conn.statusOffline": "Almacenamiento Local",
    "conn.connectedDesc":
      "La sincronización de la contabilidad y tasas de cambio en tiempo real están activas.",
    "conn.offlineDesc":
      "Conexión a Internet no disponible. La navegación del catálogo y operaciones pendientes continúan con total fluidez.",
    "conn.resilienceTitle": "Características de Resiliencia Sin Conexión",
    "conn.resilience1": "Caché local del catálogo y aplicaciones activo",
    "conn.resilience2": "Cola de transacciones para sincronización automática",
    "conn.resilience3":
      "Pista de auditoría por partida doble preservada localmente",
    "conn.checking": "Verificando...",
    "conn.refresh": "Probar Conexión",
    "conn.testOffline": "Simular Desconexión",
    "conn.disableSim": "Salir del Modo de Prueba",
    "conn.lastChecked": "Última verificación",

    // Products dropdown
    "prod.accountingTitle": "Contabilidad & Libro Mayor Central",
    "prod.accountingDesc": "Libro mayor, feeds bancarios, pistas de auditoría",
    "prod.posTitle": "Terminales de Punto de Venta (POS)",
    "prod.posDesc": "Cobro rápido con escáner de códigos de barras",
    "prod.inventoryTitle": "Inventario & Gestión Multialmacén",
    "prod.inventoryDesc": "Valoración en tiempo real y trazabilidad por lotes",

    // Hero Section
    "hero.badge": "El Mercado MsmeBooks",
    "hero.headlineStart":
      "Descubra las herramientas que hacen que su empresa sea",
    "hero.headlineHighlight": "Verdaderamente Imparable",
    "hero.subtitle":
      "Potencie su gestión contable con más de 150 módulos auditados, redes de pago africanas regionales, motores fiscales locales e integraciones empresariales automatizadas.",
    "hero.exploreBtn": "Explorar Todas las Herramientas",
    "hero.partnerBtn": "Asóciese con Nosotros",
    "hero.signInPrompt": "¿Ya utiliza MsmeBooks?",
    "hero.signInLink": "Inicie sesión para ver sus aplicaciones disponibles",
    "hero.connectedWorkspace": "Espacio Conectado MsmeBooks",
    "hero.tabEcosystem": "Ecosistema",
    "hero.tabSettlements": "Liquidaciones",
    "hero.tabRetail": "TPV & Inventario",
    "hero.netRevenue": "Ingresos Netos (Mes)",
    "hero.connectedApps": "Aplicaciones Conectadas",
    "hero.reconAccuracy": "Precisión de Conciliación",
    "hero.allSystemsSync": "Todos los sistemas sincronizados",
    "hero.automatedLedger": "Libro mayor automatizado",
    "hero.totalSettled": "Volumen Total Liquidado",
    "hero.pendingPayout": "Transferencia Bancaria Pendiente",
    "hero.fxSaved": "Ahorro en Comisiones de Cambio",
    "hero.todaySales": "Ventas POS de Hoy",
    "hero.averageBasket": "Ticket Promedio",
    "hero.inventoryVal": "Valoración de Inventario",
    "hero.liveSyncedStreams": "Flujos de Integración Sincronizados en Vivo",
    "hero.realTime": "Tiempo real",
    "hero.paystackSubtitle": "cobrados hoy · 48 facturas conciliadas",
    "hero.whatsappSubtitle": "1.240 recibos en PDF y enlaces de cobro enviados",
    "hero.aiInsightTitle": "Análisis Inteligente MsmeBooks",
    "hero.aiInsightSubtitle":
      "Velocidad de ventas de la sucursal +22%; reposición recomendada para 4 artículos",
    "hero.actionable": "Accionable",
    "hero.enterpriseBus": "Bus Empresarial Multi-Tenant MsmeBooks",
    "hero.aesTokens": "Tokens Seguros AES-256",

    // Search and Discovery
    "search.headline": "Equipe su Empresa",
    "search.subheadline":
      "Explore más de 150 módulos diseñados a medida, pasarelas de pago regionales y conectores automatizados para pymes africanas e internacionales en crecimiento.",
    "search.inputPlaceholder":
      "Buscar por nombre, desarrollador, categoría (ej. Paystack, Inventario, WhatsApp)...",
    "search.popularTags": "Popular:",
    "search.browseAll": "Todas las Categorías",

    // Marketplace Catalogue
    "cat.filtersTitle": "Filtros",
    "cat.resetFilters": "Restablecer",
    "cat.resetAllFilters": "Restablecer Todos los Filtros",
    "cat.productType": "Tipo de Producto",
    "cat.allTypes": "Todos los Tipos",
    "cat.addonsOnly": "Módulos Adicionales",
    "cat.integrationsOnly": "Integraciones de Terceros",
    "cat.aiToolsOnly": "Herramientas de Inteligencia Artificial",
    "cat.pricingModel": "Modelo de Precios",
    "cat.allPricing": "Todos los Precios",
    "cat.freeIncluded": "Gratuito / Incluido",
    "cat.monthlySubscription": "Suscripción Mensual",
    "cat.usageBased": "Por Uso / Transacción",
    "cat.oneTime": "Pago Único",
    "cat.regionCoverage": "Disponibilidad Regional",
    "cat.allRegions": "Todas las Regiones",
    "cat.recentlyViewedTools": "Herramientas Vistas Recientemente",
    "cat.recentSubtitle":
      "Las aplicaciones inspeccionadas aparecerán aquí para un acceso directo en un clic.",
    "cat.showingTools": "Mostrando {count} herramientas empresariales",
    "cat.noMatchTitle": "Ninguna aplicación coincide con sus criterios",
    "cat.noMatchDesc":
      "Intente ampliar su búsqueda o restablecer los filtros para ver las herramientas disponibles.",
    "cat.sortBy": "Ordenar por:",
    "cat.sortPopular": "Más Populares",
    "cat.sortNewest": "Añadidos Recientemente",
    "cat.sortRating": "Mejor Calificadas",
    "cat.sortName": "Alfabético (A-Z)",
    "cat.verifiedDeveloper": "Desarrollador Verificado",
    "cat.clearAll": "Borrar todo",
    "cat.recommendedTitle": "Recomendado para Usted",
    "cat.recommendedBadge": "Personalizado para su Espacio de Trabajo",
    "cat.recommendedSubtitle":
      "Sugerencias inteligentes seleccionadas para su sector y aplicaciones conectadas.",
    "cat.recommendedFilter": "Solo Recomendados",
    "cat.viewAllRecommendations": "Ver Todas las Recomendaciones",
    "cat.synergyWith": "Combina con {app}",
    "cat.highMatch": "Alta Afinidad",
    "cat.stackContext": "Personalizado para su empresa en {industry}",
    "cat.bulkMode": "Instalación Masiva",
    "cat.bulkSelectPrompt":
      "Seleccione varias aplicaciones disponibles para conectarlas",
    "cat.bulkSelectAllAvailable": "Seleccionar Todas ({count})",
    "cat.bulkDeselectAll": "Deseleccionar Todas",
    "cat.bulkSelectedCount": "{count} seleccionadas",
    "cat.bulkInstallBtn": "Instalar Seleccionadas ({count})",
    "cat.bulkInstalling": "Conectando...",
    "cat.bulkCancel": "Salir del Modo Masivo",
    "cat.bulkAlreadyInstalled": "Ya instalada",
    "cat.bulkComingSoonNotice": "Próximamente",

    // App Card
    "card.pricing": "Precios",
    "card.details": "Detalles",
    "card.connect": "Conectar",
    "card.connected": "Conectado",
    "card.connecting": "Conectando...",
    "card.comingSoon": "Próximamente",
    "card.notifyMe": "Notificarme",
    "card.onWaitlist": "En Lista",
    "card.disconnect": "Desconectar",
    "card.rating": "Calificación",
    "card.compare": "Comparar",
    "card.comparing": "Comparando",
    "compare.title": "Comparación Lado a Lado",
    "compare.subtitle":
      "Evalúe funciones, precios, compatibilidad y calificaciones lado a lado.",
    "compare.btn": "Comparar ({count})",
    "compare.selectMore": "Seleccione 2–3 aplicaciones",
    "compare.clear": "Limpiar",

    // App Detail Modal
    "modal.tabOverview": "Descripción General",
    "modal.tabFeatures": "Funciones & Beneficios",
    "modal.tabCompatibility": "Compatibilidad",
    "modal.tabPricing": "Precios & Términos",
    "modal.tabReleaseHistory": "Historial de Versiones",
    "modal.tabReviews": "Reseñas & Calificaciones",
    "modal.releaseNotes": "Notas de la Versión y Registro de Cambios",
    "modal.latestBadge": "Última Versión Estable",
    "modal.currentBuild": "Versión Activa Actual",
    "modal.releaseDate": "Publicado el",
    "modal.minCore": "Versión Principal Mínima de MsmeBooks",
    "modal.allReleases": "Cronología de Lanzamientos",
    "modal.noExplicitChangelog":
      "Las notas oficiales de la versión y el registro de cambios detallado son administrados por el desarrollador certificado.",
    "modal.developer": "Desarrollador",
    "modal.category": "Categoría",
    "modal.version": "Versión",
    "modal.lastUpdated": "Última Actualización",
    "modal.securityAudited": "Auditoría de Seguridad Aprobada",
    "modal.keyFeatures": "Características Clave & Beneficios",
    "modal.requirements": "Requisitos de MsmeBooks",
    "modal.minVersion": "Versión Mínima de la Plataforma",
    "modal.requiredPlan": "Plan de Suscripción Requerido",
    "modal.baseModule": "Módulo Base Ampliado",
    "modal.setupChecklist": "Lista de Verificación de Configuración",
    "modal.commercialTerms": "Términos Comerciales",
    "modal.convertedNote":
      "Convertido al tipo de cambio en tiempo real ({code} {symbol}). Precio base de catálogo: {base}",
    "modal.billingEntity": "Entidad de Facturación:",
    "modal.billingThirdParty":
      "Facturado directamente por el proveedor asociado o deducido como tarifas de transacción.",
    "modal.billingPlatform":
      "Facturado a través del estado de cuenta de su suscripción MsmeBooks.",
    "modal.cancellation":
      "Cancelación: Puede desconectar esta aplicación o cancelar renovaciones en cualquier momento desde los Ajustes de su Espacio sin penalizaciones.",
    "modal.close": "Cerrar",

    // Addons Section
    "addons.badge": "Arquitectura Modular Inspirada en WorkDo & Odoo",
    "addons.title": "Módulos Empresariales Modulares",
    "addons.subtitle":
      "Active funciones específicas a medida que su empresa escala. Cero sobrecarga, sincronización instantánea con el libro mayor.",
    "addons.activate": "Activar",
    "addons.active": "Activo",
    "addons.specs": "Especificaciones",

    // Industry Solutions
    "ind.badge": "Flujos de Trabajo Sectoriales",
    "ind.title": "Suites Sectoriales Preconfiguradas",
    "ind.subtitle":
      "Paquetes llave en mano diseñados para su modelo operativo exacto. Implemente en un solo clic planes de cuentas, perfiles de TPV y cumplimiento fiscal.",
    "ind.exploreStack": "Explorar Paquete",
    "ind.includedApps": "Aplicaciones e integraciones incluidas",
    "ind.bundlePrice": "Precio del Paquete",

    // Integrations Section
    "integ.badge": "Conectores de Ecosistema",
    "integ.title": "Banca, Pagos & Canales de Comunicación",
    "integ.subtitle":
      "Conexiones directas por API con las principales pasarelas de pago, bancos comerciales y canales de mensajería de África.",
    "integ.method": "Método",
    "integ.supportedCurrencies": "Monedas Compatibles",
    "integ.regionalCoverage": "Cobertura Regional",
    "integ.viewSpecs": "Ver Especificaciones & Docs",

    // AI Tools Section
    "ai.badge": "Inteligencia Empresarial Autónoma",
    "ai.title": "Herramientas de IA Transparentes y Auditables",
    "ai.subtitle":
      "Asistentes de aprendizaje automático deterministas que resumen la salud financiera, detectan anomalías y pronostican el flujo de caja con supervisión humana total.",
    "ai.viewSpecs": "Ver Especificaciones",

    // How It Works
    "how.badge": "Configuración Sencilla en 3 Pasos",
    "how.title": "Cómo Funciona el Mercado MsmeBooks",
    "how.subtitle":
      "Conecte herramientas esenciales en menos de tres minutos sin programar ni contratar ingenieros de integración.",
    "how.step1Title": "1. Descubra e Inspeccione",
    "how.step1Desc":
      "Consulte módulos auditados e integraciones verificadas que se ajustan a las exigencias operativas y normativas de su región.",
    "how.step2Title": "2. Conecte en Un Clic",
    "how.step2Desc":
      "Autorice conexiones OAuth o active módulos directamente en su espacio MsmeBooks con permisos acotados.",
    "how.step3Title": "3. Sincronización en Tiempo Real",
    "how.step3Desc":
      "Transacciones, asientos fiscales, clientes e inventarios se sincronizan automáticamente con cuadre por partida doble.",

    // Trust & Security
    "trust.badge": "Garantía Empresarial",
    "trust.title": "Arquitectura de Confianza, Calidad & Seguridad",
    "trust.subtitle":
      "Cada integración se ejecuta en un entorno aislado, se verifica según los estándares bancarios regionales y se audita exhaustivamente.",
    "trust.soc": "Cumplimiento SOC 2 y Protección de Datos",
    "trust.socDesc":
      "Estricto cumplimiento de las normativas de protección de datos africanas e internacionales.",
    "trust.sandbox": "Ejecución Aislada en Sandbox",
    "trust.sandboxDesc":
      "Los módulos se ejecutan en contenedores seguros con privilegios mínimos.",
    "trust.audit": "Auditorías Continuas y Automatizadas",
    "trust.auditDesc":
      "Comprobaciones diarias de vulnerabilidades y rotación automática de claves de acceso.",

    // Partner Developer Section
    "partner.badge": "Ecosistema de Desarrolladores",
    "partner.title": "Desarrolle para Miles de Pymes Africanas",
    "partner.subtitle":
      "Distribuya sus aplicaciones empresariales, pasarelas de pago locales o software sectorial a empresas en Nigeria, Guinea Ecuatorial, Kenia y otros mercados.",
    "partner.applyBtn": "Solicitar ser Socio Desarrollador",

    // FAQs
    "faq.badge": "Preguntas Frecuentes",
    "faq.title": "Todo lo que Necesita Saber",
    "faq.subtitle":
      "Respuestas detalladas sobre integraciones, protocolos de seguridad, facturación multidivisa y desarrollo a medida.",

    // Final CTA
    "cta.title": "¿Listo para Modernizar la Contabilidad de su Empresa?",
    "cta.subtitle":
      "Únase a miles de pymes africanas que utilizan aplicaciones conectadas para automatizar cobros, nóminas, inventario e impuestos.",
    "cta.exploreBtn": "Explorar el Mercado Ahora",
    "cta.contactBtn": "Hablar con un Especialista",

    // Footer
    "footer.tagline":
      "El sistema operativo panafricano para empresas en crecimiento.",
    "footer.rights":
      "Todos los derechos reservados. MsmeBooks es una marca tecnológica registrada.",
    "footer.products": "Productos",
    "footer.marketplace": "Mercado",
    "footer.developers": "Desarrolladores",
    "footer.legal": "Aspectos Legales & Seguridad",
    "footer.privacy": "Política de Privacidad",
    "footer.terms": "Términos de Servicio",
    "footer.security": "Seguridad & Auditoría",

    // Currency Selector
    "curr.title": "Seleccionar Moneda de Visualización",
    "curr.subtitle": "Actualizar transacciones y precios globalmente",
    "curr.searchPlaceholder": "Buscar moneda, país o código...",
    "curr.baseRate": "Moneda Base del Libro Mayor (1.00)",
    "curr.liveFx": "Tipo de Cambio en Tiempo Real",

    // Language Selector
    "lang.title": "Idioma de Visualización",
    "lang.subtitle": "Localización Panafricana & Internacional",
    "lang.choose": "Seleccionar Idioma",

    // Workspace Drawer
    "ws.title": "Espacio Conectado MsmeBooks",
    "ws.subtitle": "Espacio Conectado MsmeBooks",
    "ws.activeFx": "Moneda Activa",
    "ws.subscriptionTier": "Nivel de Suscripción",
    "ws.baseFee": "Tarifa Base: {fee} / mes",
    "ws.estimatedMonthly": "Estado Mensual Estimado",
    "ws.corePlan": "Plan Principal ({plan}):",
    "ws.activeAddons": "Suscripciones de Módulos Activos ({count}):",
    "ws.totalRunning": "Costo Mensual Total del Espacio:",
    "ws.activeIntegrations": "Integraciones Activas ({count})",
    "ws.synced": "Sincronizado",
    "ws.noAppsConnected": "No hay aplicaciones conectadas actualmente",
    "ws.noAppsDesc":
      "Explore el mercado para conectar pasarelas de pago, WhatsApp o extensiones de gestión.",
    "ws.securityStatus": "Estado de Seguridad del Espacio",
    "ws.securityDesc":
      "Todas las integraciones activas se comunican a través de canales cifrados TLS 1.3 con rotación horaria de tokens.",
    "ws.close": "Cerrar Panel del Espacio",

    // Live Chat Widget
    "chat.title": "Soporte & Ayuda MsmeBooks",
    "chat.subtitle": "En línea · Tiempo de respuesta medio: 2 min",
    "chat.inputPlaceholder": "Escriba su consulta o mensaje...",
    "chat.send": "Enviar",
    "chat.welcome":
      "¡Hola! ¿Cómo podemos ayudarle hoy con el mercado y las integraciones de MsmeBooks?",
    "chat.quickHelp1": "¿Cómo conecto Paystack?",
    "chat.quickHelp2": "Preguntas sobre divisas y facturación",
    "chat.quickHelp3": "Ser Socio Desarrollador",
  },
};

/**
 * Category name translations dictionary for the 22 business categories
 */
export const CATEGORY_TRANSLATIONS: Record<
  LanguageCode,
  Record<string, string>
> = {
  en: {
    "Accounting & Bookkeeping Core": "Accounting & Bookkeeping Core",
    "Payment Gateways & Wallets": "Payment Gateways & Wallets",
    "Invoicing & Billing": "Invoicing & Billing",
    "Inventory & Multi-Warehouse": "Inventory & Multi-Warehouse",
    "Point of Sale (POS)": "Point of Sale (POS)",
    "Payroll, HR & Staff Roster": "Payroll, HR & Staff Roster",
    "Taxation & Local Compliance (FIRS/GRA)":
      "Taxation & Local Compliance (FIRS/GRA)",
    "CRM & Customer Loyalty": "CRM & Customer Loyalty",
    "E-commerce & Web Stores": "E-commerce & Web Stores",
    "Banking & Direct Feeds": "Banking & Direct Feeds",
    "Analytics & Business Intelligence": "Analytics & Business Intelligence",
    "Audit & Compliance Trails": "Audit & Compliance Trails",
    "Manufacturing & Bill of Materials": "Manufacturing & Bill of Materials",
    "Procurement & Purchase Orders": "Procurement & Purchase Orders",
    "Field Service & Job Tracking": "Field Service & Job Tracking",
    "Subscription & Recurring Billing": "Subscription & Recurring Billing",
    "Logistics, Dispatch & Delivery": "Logistics, Dispatch & Delivery",
    "Expense Claims & Petty Cash": "Expense Claims & Petty Cash",
    "Document Archiving & OCR Receipts": "Document Archiving & OCR Receipts",
    "Lending & Working Capital Feeds": "Lending & Working Capital Feeds",
    "SMS, WhatsApp & Notifications": "SMS, WhatsApp & Notifications",
    "AI & Machine Learning Automations": "AI & Machine Learning Automations",
  },
  fr: {
    "Accounting & Bookkeeping Core": "Comptabilité & Grand Livre Central",
    "Payment Gateways & Wallets": "Passerelles de Paiement & Portefeuilles",
    "Invoicing & Billing": "Facturation & Émission de Factures",
    "Inventory & Multi-Warehouse": "Gestion des Stocks & Multi-Entrepôts",
    "Point of Sale (POS)": "Caisses & Terminaux de Vente (POS)",
    "Payroll, HR & Staff Roster": "Paie, Ressources Humaines & Planning",
    "Taxation & Local Compliance (FIRS/GRA)":
      "Fiscalité & Déclarations Locales (FIRS/GRA)",
    "CRM & Customer Loyalty": "CRM & Fidélité Client",
    "E-commerce & Web Stores": "E-commerce & Boutiques en Ligne",
    "Banking & Direct Feeds": "Banques & Flux Bancaires Directs",
    "Analytics & Business Intelligence": "Analyses & Décisionnel d'Entreprise",
    "Audit & Compliance Trails": "Pistes d'Audit & Contrôle de Conformité",
    "Manufacturing & Bill of Materials": "Fabrication & Nomenclatures (BOM)",
    "Procurement & Purchase Orders": "Achats & Bons de Commande",
    "Field Service & Job Tracking":
      "Interventions Terrain & Suivi de Chantiers",
    "Subscription & Recurring Billing": "Abonnements & Facturation Récurrente",
    "Logistics, Dispatch & Delivery": "Logistique, Expédition & Livraison",
    "Expense Claims & Petty Cash": "Notes de Frais & Petite Caisse",
    "Document Archiving & OCR Receipts":
      "Archivage Documentaire & Recouvrement OCR",
    "Lending & Working Capital Feeds": "Financement & Fonds de Roulement",
    "SMS, WhatsApp & Notifications": "SMS, WhatsApp & Notifications Clients",
    "AI & Machine Learning Automations": "IA & Automatisations Prédictives",
  },
  pt: {
    "Accounting & Bookkeeping Core": "Contabilidade & Razão Principal",
    "Payment Gateways & Wallets": "Gateways de Pagamento & Carteiras",
    "Invoicing & Billing": "Faturação & Cobranças",
    "Inventory & Multi-Warehouse": "Gestão de Estoque & Multi-Armazém",
    "Point of Sale (POS)": "Pontos de Venda (POS)",
    "Payroll, HR & Staff Roster": "Processamento Salarial & RH",
    "Taxation & Local Compliance (FIRS/GRA)":
      "Tributação & Conformidade Fiscal",
    "CRM & Customer Loyalty": "CRM & Fidelização de Clientes",
    "E-commerce & Web Stores": "Comércio Eletrónico & Lojas Virtuais",
    "Banking & Direct Feeds": "Banca & Feeds Bancários Diretos",
    "Analytics & Business Intelligence": "Análise & Inteligência Empresarial",
    "Audit & Compliance Trails": "Pistas de Auditoria & Conformidade",
    "Manufacturing & Bill of Materials": "Produção & Lista de Materiais",
    "Procurement & Purchase Orders": "Compras & Ordens de Aquisição",
    "Field Service & Job Tracking": "Serviços Externos & Gestão de Ordens",
    "Subscription & Recurring Billing": "Subscrições & Faturação Recorrente",
    "Logistics, Dispatch & Delivery": "Logística, Despacho & Entregas",
    "Expense Claims & Petty Cash": "Despesas & Fundo de Maneio",
    "Document Archiving & OCR Receipts": "Arquivo Digital & Recibos OCR",
    "Lending & Working Capital Feeds": "Crédito & Fundo de Maneio",
    "SMS, WhatsApp & Notifications": "SMS, WhatsApp & Alertas",
    "AI & Machine Learning Automations":
      "IA & Automatismos com Machine Learning",
  },
  es: {
    "Accounting & Bookkeeping Core": "Contabilidad & Libro Mayor Central",
    "Payment Gateways & Wallets": "Pasarelas de Pago & Billeteras",
    "Invoicing & Billing": "Facturación & Emisión de Recibos",
    "Inventory & Multi-Warehouse": "Inventario & Gestión Multialmacén",
    "Point of Sale (POS)": "Puntos de Venta (POS)",
    "Payroll, HR & Staff Roster": "Nóminas, RRHH & Cuadrante de Turnos",
    "Taxation & Local Compliance (FIRS/GRA)":
      "Tributación & Cumplimiento Fiscal",
    "CRM & Customer Loyalty": "CRM & Fidelización de Clientes",
    "E-commerce & Web Stores": "Comercio Electrónico & Tiendas Web",
    "Banking & Direct Feeds": "Banca & Feeds Bancarios Directos",
    "Analytics & Business Intelligence": "Analítica & Business Intelligence",
    "Audit & Compliance Trails": "Pistas de Auditoría & Conformidad",
    "Manufacturing & Bill of Materials": "Fabricación & Listas de Materiales",
    "Procurement & Purchase Orders": "Aprovisionamiento & Órdenes de Compra",
    "Field Service & Job Tracking": "Servicios de Campo & Gestión de Tareas",
    "Subscription & Recurring Billing":
      "Suscripciones & Facturación Recurrente",
    "Logistics, Dispatch & Delivery": "Logística, Despacho & Envíos",
    "Expense Claims & Petty Cash": "Reclamación de Gastos & Caja Chica",
    "Document Archiving & OCR Receipts": "Archivo Documental & Recibos OCR",
    "Lending & Working Capital Feeds": "Financiación & Capital de Trabajo",
    "SMS, WhatsApp & Notifications": "SMS, WhatsApp & Notificaciones",
    "AI & Machine Learning Automations":
      "IA & Automatizaciones de Machine Learning",
  },
};
