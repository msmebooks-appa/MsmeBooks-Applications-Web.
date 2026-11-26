export type LanguageCode = 'en' | 'fr' | 'pt' | 'es' | 'ar';

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flagEmoji: string;
  region: string;
  dir?: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flagEmoji: '🇬🇧',
    region: 'Global / Pan-African',
    dir: 'ltr'
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flagEmoji: '🇫🇷',
    region: 'Afrique Francophone (Sénégal, Côte d\'Ivoire, Cameroun, RDC)',
    dir: 'ltr'
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flagEmoji: '🇸🇦',
    region: 'MENA & North Africa (Egypt, Morocco, KSA, UAE, Tunisia)',
    dir: 'rtl'
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    flagEmoji: '🇵🇹',
    region: 'África Lusófona (Angola, Moçambique, Cabo Verde) & Brasil',
    dir: 'ltr'
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    flagEmoji: '🇪🇸',
    region: 'Guinea Ecuatorial, América Latina & España',
    dir: 'ltr'
  }
];

export interface TranslationDictionary {
  common: {
    save: string;
    cancel: string;
    close: string;
    search: string;
    viewAll: string;
    back: string;
    loading: string;
    free: string;
    paid: string;
    bundled: string;
    apply: string;
    selected: string;
    all: string;
    actions: string;
    success: string;
    error: string;
    contactSales: string;
    or: string;
  };
  nav: {
    bulkDiscounts: string;
    marketplace: string;
    packageBuilder: string;
    compareTiers: string;
    calculator: string;
    stories: string;
    multiBranch: string;
    faqs: string;
    customQuote: string;
    pdfBrochure: string;
    adminConsole: string;
    chatSales: string;
    scheduleDemo: string;
    specialBulkOfferMicro: string;
    topOfferText: string;
    selectCurrency: string;
    selectLanguage: string;
    selectedCount: string;
    themeToggle: string;
    themeLight: string;
    themeDark: string;
    referProgram: string;
  };
  hero: {
    badge: string;
    saveUpTo: string;
    titlePart1: string;
    titleHighlight: string;
    subtitle: string;
    exploreModules: string;
    buildPackage: string;
    requestDemo: string;
    moreModules: string;
    moreProductivity: string;
    moreSavings: string;
    statAddonsVal: string;
    statAddonsLabel: string;
    statSavingsVal: string;
    statSavingsLabel: string;
    statMarketsVal: string;
    statMarketsLabel: string;
    statAppsVal: string;
    statAppsLabel: string;
    liveSynchronized: string;
    enterpriseMode: string;
    posGross: string;
    vsLastWeek: string;
    stockCount: string;
    warehousesInSync: string;
    activatedCapabilities: string;
    modulesActive: string;
  };
  bulkBanner: {
    badge: string;
    title: string;
    subtitle: string;
    currentTier: string;
    tier1Name: string;
    tier2Name: string;
    tier3Name: string;
    tier4Name: string;
    tier5Name: string;
    tierRange: string;
    discountLabel: string;
    unlockBadge: string;
    annualBonus: string;
    bestValue: string;
    enterpriseCustom: string;
  };
  selectorBar: {
    noModulesSelected: string;
    clickToAdd: string;
    bundleTip: string;
    previewBrochure: string;
    selectedModules: string;
    activeDiscount: string;
    annualSavings: string;
    monthlyBilling: string;
    annualBilling: string;
    clearSelection: string;
    proceedCheckout: string;
    compareDock: string;
    totalPerPeriod: string;
  };
  marketplace: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterButton: string;
    filtersTitle: string;
    tierFilterTitle: string;
    tierAll: string;
    tierCore: string;
    tierAddon: string;
    industryTitle: string;
    industryAll: string;
    priceRangeTitle: string;
    priceAll: string;
    popularityTitle: string;
    sortBy: string;
    sortPopular: string;
    sortPriceLow: string;
    sortPriceHigh: string;
    sortName: string;
    resetFilters: string;
    activeFiltersCount: string;
    noModulesFound: string;
    adjustFilters: string;
    bundledFreeBadge: string;
    paidAddonBadge: string;
    popularBadge: string;
    enterpriseBadge: string;
    inCartBadge: string;
    addToBundle: string;
    inBundleBtn: string;
    viewDetailsBtn: string;
    compareCheckbox: string;
    bundledFreePrice: string;
    bundledInPlan: string;
    perMonth: string;
    perYear: string;
    showingResults: string;
  };
  tierComparison: {
    badge: string;
    title: string;
    subtitle: string;
    standard: string;
    pro: string;
    enterprise: string;
    standardDesc: string;
    proDesc: string;
    enterpriseDesc: string;
    coreFreeBundled: string;
    optionalAddon: string;
    notIncluded: string;
    choosePlan: string;
    featureHeader: string;
    posLanes: string;
    offlineSync: string;
    branches: string;
    slaSupport: string;
  };
  calculator: {
    badge: string;
    title: string;
    subtitle: string;
    selectModulesLabel: string;
    billingCycleLabel: string;
    estimatedSavings: string;
    annualBenefit: string;
    fragmentedCost: string;
    msmeCost: string;
    recalculate: string;
    savingsBadge: string;
  };
  packageBuilder: {
    badge: string;
    title: string;
    subtitle: string;
    businessType: string;
    staffCount: string;
    branchCount: string;
    warehouseCount: string;
    recommendedStack: string;
    applyAllRecommended: string;
    totalPackageCost: string;
    step1: string;
    step2: string;
    step3: string;
    visualPreviewTitle: string;
    visualPreviewSubtitle: string;
    dashboardOverview: string;
    activeWidgetsLabel: string;
    desktopLayout: string;
    compactLayout: string;
    loadMarketplaceCart: string;
    resetPreset: string;
    emptyPreviewTitle: string;
    emptyPreviewDesc: string;
    industryAutoRecommendToggle: string;
    industryAutoRecommendHint: string;
    industryAutoActive: string;
    industryManualMode: string;
  };
  multiBranch: {
    badge: string;
    title: string;
    subtitle: string;
    centralSync: string;
    interBranchTransfer: string;
    branchAccounting: string;
    cashierPermissions: string;
  };
  africaPricing: {
    badge: string;
    title: string;
    subtitle: string;
    localCurrencies: string;
    paymentMethods: string;
    instantActivation: string;
    mobileMoney: string;
    bankTransfer: string;
    cards: string;
  };
  stories: {
    badge: string;
    title: string;
    subtitle: string;
    readCaseStudy: string;
    verifiedCustomer: string;
  };
  refer: {
    badge: string;
    title: string;
    subtitle: string;
    yourReferralLink: string;
    copyLink: string;
    copied: string;
    shareWhatsApp: string;
    totalEarned: string;
  };
  faqs: {
    badge: string;
    title: string;
    subtitle: string;
    haveMoreQuestions: string;
    talkToSales: string;
    chatWhatsApp: string;
  };
  modals: {
    checkout: {
      title: string;
      step1: string;
      step2: string;
      step3: string;
      couponPlaceholder: string;
      applyCoupon: string;
      subtotal: string;
      bulkDiscount: string;
      grandTotal: string;
      placeOrder: string;
      securedBy: string;
      businessName: string;
      contactEmail: string;
      phoneNumber: string;
    };
    quote: {
      title: string;
      subtitle: string;
      fullName: string;
      companyName: string;
      email: string;
      phone: string;
      branches: string;
      notes: string;
      submit: string;
      quoteSent: string;
    };
    demo: {
      title: string;
      subtitle: string;
      selectDate: string;
      submitDemo: string;
      demoBooked: string;
      name: string;
      email: string;
    };
    brochure: {
      title: string;
      subtitle: string;
      downloadBtn: string;
    };
    compare: {
      title: string;
      subtitle: string;
      removeModule: string;
      emptyState: string;
      categoryAndTier: string;
      pricingRow: string;
      specsRow: string;
    };
    chat: {
      title: string;
      online: string;
      placeholder: string;
      quickQuestions: string;
      send: string;
    };
  };
  categories: {
    accounting: { name: string; description: string };
    pos: { name: string; description: string };
    inventory: { name: string; description: string };
    sales_crm: { name: string; description: string };
    purchasing: { name: string; description: string };
    ecommerce: { name: string; description: string };
    operations: { name: string; description: string };
    industry: { name: string; description: string };
    marketing: { name: string; description: string };
    subscriptions: { name: string; description: string };
    helpdesk: { name: string; description: string };
    documents: { name: string; description: string };
    manufacturing_mrp: { name: string; description: string };
    hrm_talent: { name: string; description: string };
    integrations_ai: { name: string; description: string };
    tax_compliance: { name: string; description: string };
    payment_gateways: { name: string; description: string };
    apps_integrations: { name: string; description: string };
    communication_messaging: { name: string; description: string };
    security_access: { name: string; description: string };
    expert_support: { name: string; description: string };
  };
  footer: {
    tag: string;
    coreAddons: string;
    solutionsProof: string;
    africanHubs: string;
    rights: string;
    privacy: string;
    terms: string;
    sla: string;
  };
  connection: {
    online: string;
    offline: string;
    syncing: string;
    cloudConnected: string;
    offlineModeActive: string;
    offlineDesc: string;
    simulateToggle: string;
    autoSyncNote: string;
  };
  scrollGuide: {
    controllerTitle: string;
    scrollUp: string;
    scrollDown: string;
    toTop: string;
    toBottom: string;
    pageScrolled: string;
    jumpTo: string;
    guideLabel: string;
    next: string;
  };
  globalSearch: {
    placeholder: string;
    mobilePlaceholder: string;
    allTab: string;
    modulesTab: string;
    helpTab: string;
    pricingTab: string;
    popularTitle: string;
    quickShortcutsTitle: string;
    noResults: string;
    askAiBtn: string;
    moreNav: string;
    videoTestimonials: string;
    resultsLabel: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    common: {
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      search: 'Search',
      viewAll: 'View All',
      back: 'Back',
      loading: 'Loading...',
      free: 'Free',
      paid: 'Paid',
      bundled: 'Bundled',
      apply: 'Apply',
      selected: 'Selected',
      all: 'All',
      actions: 'Actions',
      success: 'Success',
      error: 'Error',
      contactSales: 'Contact Sales',
      or: 'or'
    },
    nav: {
      bulkDiscounts: 'Bulk Discounts',
      marketplace: 'Modules Marketplace',
      packageBuilder: 'Package Builder',
      compareTiers: 'Compare Tiers',
      calculator: 'Savings Calculator',
      stories: 'Stories',
      multiBranch: 'Multi-Branch',
      faqs: 'FAQs',
      customQuote: 'Custom Quote',
      pdfBrochure: 'PDF Brochure',
      adminConsole: 'Admin Console',
      chatSales: 'Live Sales Chat',
      scheduleDemo: 'Schedule Demo',
      specialBulkOfferMicro: 'Special Bulk Offer Live',
      topOfferText: 'Save up to 40% when you bundle multiple MsmeBooks business add-on modules.',
      selectCurrency: 'Select Currency',
      selectLanguage: 'Language',
      selectedCount: 'Selected',
      themeToggle: 'Toggle Theme',
      themeLight: 'Light Mode',
      themeDark: 'Dark Mode',
      referProgram: 'Refer a Business & Earn'
    },
    hero: {
      badge: 'Official Special Bulk Offer',
      saveUpTo: 'Save Up to 40%',
      titlePart1: 'Power Up Your Business With More',
      titleHighlight: 'MsmeBooks Modules',
      subtitle: 'Add the tools your business needs, unlock more capabilities and save more when you activate multiple MsmeBooks modules together.',
      exploreModules: 'Explore Add-On Modules',
      buildPackage: 'Build Your Custom Package',
      requestDemo: 'Request Demo',
      moreModules: 'More Modules',
      moreProductivity: 'More Productivity',
      moreSavings: 'More Savings',
      statAddonsVal: '400+',
      statAddonsLabel: 'Add-On Modules',
      statSavingsVal: 'Up to 40%',
      statSavingsLabel: 'Bulk Bundle Savings',
      statMarketsVal: '20+',
      statMarketsLabel: 'African & Global Markets',
      statAppsVal: '250+',
      statAppsLabel: 'Integrated Applications',
      liveSynchronized: 'Live Synchronized',
      enterpriseMode: 'Enterprise Mode',
      posGross: "Today's Total POS Gross",
      vsLastWeek: '↑ 18.4% vs last week',
      stockCount: 'Multi-Branch Stock Count',
      warehousesInSync: '4 Warehouses in sync',
      activatedCapabilities: 'Activated Add-On Capabilities',
      modulesActive: '7 Modules Active'
    },
    bulkBanner: {
      badge: 'Tiered Bulk Discount Structure',
      title: 'The More You Add, The More You Save',
      subtitle: 'Activate modules individually or combine them to automatically unlock tiered volume discounts on all your MsmeBooks business tools.',
      currentTier: 'Your Current Tier',
      tier1Name: 'Starter Boost',
      tier2Name: 'Growing Business',
      tier3Name: 'Scale-Up Accelerator',
      tier4Name: 'Enterprise Power Stack',
      tier5Name: 'Custom Enterprise Suite',
      tierRange: 'Modules',
      discountLabel: 'Off Standard Rates',
      unlockBadge: 'Automatic volume discount',
      annualBonus: '+ Additional 20% savings on Annual Billing',
      bestValue: 'Most Popular Value',
      enterpriseCustom: 'Custom Multi-Company Enterprise'
    },
    selectorBar: {
      noModulesSelected: 'No modules selected yet.',
      clickToAdd: "Click '+ Add Module' on any card below to start building your bulk bundle!",
      bundleTip: 'Bundling 2+ modules immediately unlocks automatic bulk savings!',
      previewBrochure: 'Preview PDF Proposal',
      selectedModules: 'selected modules',
      activeDiscount: 'bulk discount unlocked!',
      annualSavings: 'Includes 20% annual discount',
      monthlyBilling: 'Monthly',
      annualBilling: 'Annual (-20%)',
      clearSelection: 'Clear Cart',
      proceedCheckout: 'Proceed to Checkout',
      compareDock: 'Compare Selection',
      totalPerPeriod: 'Total'
    },
    marketplace: {
      title: 'MsmeBooks Business Modules Marketplace',
      subtitle: 'Browse 400+ enterprise-grade modules tailored for Nigerian, Pan-African and global commerce. Bundle 2 or more to trigger volume discounts.',
      searchPlaceholder: 'Search by module name, feature, or keyword (e.g., POS, Payroll, Tax, Inventory)...',
      filterButton: 'Filter Modules',
      filtersTitle: 'Marketplace Filters',
      tierFilterTitle: 'Module Tier & Bundling',
      tierAll: 'All Modules (48)',
      tierCore: 'Core Modules (Bundled Free)',
      tierAddon: 'Paid Extra Add-Ons',
      industryTitle: 'Industry Sector',
      industryAll: 'All Industries',
      priceRangeTitle: 'Monthly Price Range',
      priceAll: 'Any Price',
      popularityTitle: 'Popularity & Badges',
      sortBy: 'Sort by:',
      sortPopular: 'Most Popular',
      sortPriceLow: 'Price: Low to High',
      sortPriceHigh: 'Price: High to Low',
      sortName: 'Alphabetical (A-Z)',
      resetFilters: 'Reset All Filters',
      activeFiltersCount: 'Active filter(s)',
      noModulesFound: 'No modules matched your search or filters.',
      adjustFilters: 'Try adjusting your search criteria or clearing active filters.',
      bundledFreeBadge: 'BUNDLED FREE',
      paidAddonBadge: 'PAID ADD-ON',
      popularBadge: 'POPULAR',
      enterpriseBadge: 'ENTERPRISE',
      inCartBadge: 'IN YOUR BUNDLE',
      addToBundle: '+ Add to Bundle',
      inBundleBtn: '✓ In Bundle',
      viewDetailsBtn: 'Details & Specs',
      compareCheckbox: 'Compare',
      bundledFreePrice: 'FREE',
      bundledInPlan: 'Bundled in Base Plan',
      perMonth: '/mo',
      perYear: '/yr',
      showingResults: 'Showing'
    },
    tierComparison: {
      badge: 'Transparent Tier Architecture',
      title: 'Compare Standard, Pro & Enterprise Tiers',
      subtitle: 'Understand what is bundled free in your base subscription vs. which specialized modules can be added individually or via the bulk offer.',
      standard: 'Standard Plan',
      pro: 'Professional Plan',
      enterprise: 'Enterprise Plan',
      standardDesc: 'Ideal for single retail shops, solo accountants, and micro merchants.',
      proDesc: 'Perfect for growing businesses with multiple staff, registers, and warehouses.',
      enterpriseDesc: 'Designed for large multi-branch chains, manufacturing plants, and group holding companies.',
      coreFreeBundled: 'Bundled Free (₦0)',
      optionalAddon: 'Available as Paid Add-On',
      notIncluded: 'Not Available',
      choosePlan: 'Select This Tier',
      featureHeader: 'Core Capability Matrix',
      posLanes: 'POS Registers & Lanes',
      offlineSync: 'Offline Synchronization',
      branches: 'Supported Branches / Depots',
      slaSupport: 'Dedicated SLA & Support'
    },
    calculator: {
      badge: 'Interactive Financial Simulation',
      title: 'Calculate Your Exact Savings & ROI',
      subtitle: 'See how much your business saves per month and year by consolidating fragmented software into MsmeBooks.',
      selectModulesLabel: 'Modules in Your Stack',
      billingCycleLabel: 'Billing Period',
      estimatedSavings: 'Total Estimated Savings',
      annualBenefit: 'Annual Cumulative Value',
      fragmentedCost: 'Estimated Competitor Cost',
      msmeCost: 'With MsmeBooks Bulk Discount',
      recalculate: 'Update Simulation',
      savingsBadge: 'Instant Bundle Savings'
    },
    packageBuilder: {
      badge: 'Intelligent Setup',
      title: 'Interactive Custom Package Builder',
      subtitle: 'Answer a few questions about your business setup to receive an instant, AI-optimized module recommendation with bulk discounts.',
      businessType: 'Select Your Business Type',
      staffCount: 'Number of Staff / Cashiers',
      branchCount: 'Number of Physical Outlets / Branches',
      warehouseCount: 'Storage Depots / Warehouses',
      recommendedStack: 'Recommended Modules Stack',
      applyAllRecommended: 'Add All Recommended to Cart',
      totalPackageCost: 'Bundle Package Total',
      step1: '1. Business Profile',
      step2: '2. Operational Scale',
      step3: '3. Curated Recommendation',
      visualPreviewTitle: 'Live Dashboard Visual Preview',
      visualPreviewSubtitle: 'Watch your simplified MsmeBooks workspace reorganize in real time as you toggle modules, branches, and warehouses.',
      dashboardOverview: 'Core Overview',
      activeWidgetsLabel: 'Active Module Widgets',
      desktopLayout: 'Desktop',
      compactLayout: 'Compact',
      loadMarketplaceCart: 'Load Marketplace Cart',
      resetPreset: 'Reset Preset',
      emptyPreviewTitle: 'Base MsmeBooks Cloud Core Active',
      emptyPreviewDesc: 'Toggle any add-on module above to preview its dedicated widget inside your dashboard layout.',
      industryAutoRecommendToggle: 'Recommended Based on Industry',
      industryAutoRecommendHint: 'Automatically selects relevant modules when you pick an industry',
      industryAutoActive: 'Auto-matched for',
      industryManualMode: 'Manual selection active'
    },
    multiBranch: {
      badge: 'Multi-Entity Scale',
      title: 'Multi-Branch & Multi-Company Architecture',
      subtitle: 'Manage multiple retail outlets, franchises, pharmacies, or sister companies with centralized oversight and localized autonomy.',
      centralSync: 'Real-time Cloud Synchronization',
      interBranchTransfer: 'Inter-Branch Stock Transfers',
      branchAccounting: 'Per-Branch P&L & Balance Sheet',
      cashierPermissions: 'Role-Based Cashier Access'
    },
    africaPricing: {
      badge: 'Pan-African & Global Coverage',
      title: 'Transact in Your Local African Currency',
      subtitle: 'Pay smoothly in NGN, GHS, KES, ZAR, UGX, RWF, XOF, USD, EUR, and GBP with direct integrations into Paystack, Flutterwave, and Mobile Money.',
      localCurrencies: 'Supported Currencies',
      paymentMethods: 'Integrated Payment Gateways',
      instantActivation: 'Instant Digital Provisioning',
      mobileMoney: 'Mobile Money & USSD',
      bankTransfer: 'Direct Local Bank Transfers',
      cards: 'Debit & Credit Cards'
    },
    stories: {
      badge: 'Proven Impact',
      title: 'Customer Success Stories Across Africa',
      subtitle: 'Discover how fast-growing businesses across Nigeria, Ghana, and Kenya replaced fragmented software with MsmeBooks.',
      readCaseStudy: 'Read Case Study',
      verifiedCustomer: 'Verified Business Client'
    },
    refer: {
      badge: 'Community Rewards',
      title: 'Refer a Business & Earn Subscription Credits',
      subtitle: 'Earn 15% recurring credits on every SME you refer to MsmeBooks. Help fellow entrepreneurs scale while lowering your own software bill.',
      yourReferralLink: 'Your Unique Referral Link',
      copyLink: 'Copy Referral Link',
      copied: 'Copied to clipboard!',
      shareWhatsApp: 'Share on WhatsApp',
      totalEarned: 'Available Credits'
    },
    faqs: {
      badge: 'Clarity & Transparency',
      title: 'Frequently Asked Questions',
      subtitle: 'Everything you need to know about the MsmeBooks Special Bulk Offer, billing, data security, and onboarding.',
      haveMoreQuestions: 'Have a specific question not answered here?',
      talkToSales: 'Speak with an Enterprise Advisor',
      chatWhatsApp: 'Chat with Sales on WhatsApp'
    },
    modals: {
      checkout: {
        title: 'Complete Your Module Activation',
        step1: '1. Review Bundle',
        step2: '2. Business Info',
        step3: '3. Payment',
        couponPlaceholder: 'Promo / Referral code (e.g., SCALEUP)',
        applyCoupon: 'Apply Code',
        subtotal: 'Base Subtotal',
        bulkDiscount: 'Special Bulk Discount',
        grandTotal: 'Total Due Today',
        placeOrder: 'Confirm & Activate Modules',
        securedBy: 'Secured by 256-bit bank-grade encryption',
        businessName: 'Business / Company Name',
        contactEmail: 'Business Email Address',
        phoneNumber: 'Phone / WhatsApp Number'
      },
      quote: {
        title: 'Request Custom Enterprise Quote',
        subtitle: 'For large retail chains, multi-national distribution, or bespoke module integrations.',
        fullName: 'Full Name',
        companyName: 'Company Name',
        email: 'Business Email',
        phone: 'Phone / WhatsApp',
        branches: 'Estimated Branches / Outlets',
        notes: 'Additional Requirements / Existing Software',
        submit: 'Send Quote Request',
        quoteSent: 'Quote Request Submitted!'
      },
      demo: {
        title: 'Schedule a Personalized Demo Walkthrough',
        subtitle: 'Join a senior solution architect for a 25-minute live screen walkthrough of your selected modules.',
        selectDate: 'Preferred Date & Time',
        submitDemo: 'Book 1-on-1 Walkthrough',
        demoBooked: 'Walkthrough Confirmed!',
        name: 'Your Name',
        email: 'Business Email'
      },
      brochure: {
        title: 'Download Executive PDF Brochure',
        subtitle: 'Comprehensive summary of your selected modules, pricing, tier discounts, and technical specs for management review.',
        downloadBtn: 'Download Official PDF Proposal'
      },
      compare: {
        title: 'Module Comparison Matrix',
        subtitle: 'Compare selected modules side-by-side on features, category, technical requirements, and pricing.',
        removeModule: 'Remove',
        emptyState: 'Select 2 or 3 modules from the marketplace to compare them side-by-side.',
        categoryAndTier: 'Category & Tier',
        pricingRow: 'Pricing & Billing',
        specsRow: 'Technical Specifications'
      },
      chat: {
        title: 'MsmeBooks Sales & Advisory',
        online: 'Online • Typical reply under 2 mins',
        placeholder: 'Type your inquiry or question here...',
        quickQuestions: 'Quick Questions:',
        send: 'Send'
      }
    },
    categories: {
      accounting: {
        name: 'Accounting & Finance',
        description: 'General ledger, tax, AP/AR, cash flow, asset depreciation and multi-company reporting.'
      },
      pos: {
        name: 'POS & Retail',
        description: 'Fast barcode checkout, restaurant tables, supermarket lanes, receipts and loyalty.'
      },
      inventory: {
        name: 'Inventory & Warehouse',
        description: 'Multi-branch stock transfers, batch/expiry alerts, serial tracking and automated reorders.'
      },
      sales_crm: {
        name: 'Sales & CRM',
        description: 'Lead management, sales pipelines, proforma invoices, quotes and commissions.'
      },
      purchasing: {
        name: 'Purchasing & Suppliers',
        description: 'Purchase requests, goods received notes (GRN), vendor portals and payment vouchers.'
      },
      ecommerce: {
        name: 'E-Commerce & Digital',
        description: 'Online storefront, automated catalog sync, payments and dispatch tracking.'
      },
      operations: {
        name: 'Employees & Operations',
        description: 'Biometric attendance, leave management, staff expense approvals and project tasks.'
      },
      industry: {
        name: 'Industry-Specific Solutions',
        description: 'Pre-configured workflows tailored for Pharmacy, Hotels, Schools, Construction & more.'
      },
      marketing: {
        name: 'Marketing & Growth',
        description: 'Email campaigns, social media scheduling, SMS/WhatsApp automation, events, surveys and referrals.'
      },
      subscriptions: {
        name: 'Subscriptions & Rentals',
        description: 'Recurring SaaS billing, equipment & asset leasing, service retainers, contracts and installments.'
      },
      helpdesk: {
        name: 'Helpdesk & Field Service',
        description: 'Omnichannel support ticketing, technician dispatch, live chat, appointments and warranty claims.'
      },
      documents: {
        name: 'Documents & Productivity',
        description: 'Document vaults, AI receipt OCR, digital e-signatures, company wiki and live BI spreadsheets.'
      },
      manufacturing_mrp: {
        name: 'Manufacturing, Quality & Maintenance',
        description: 'MRP work centers, quality checkpoints, preventative equipment maintenance, PLM and IoT scale bridge.'
      },
      hrm_talent: {
        name: 'HRM, Talent & Performance',
        description: 'Applicant tracking (ATS), employee appraisals, staff training academy and shift roster planning.'
      },
      integrations_ai: {
        name: 'AI, Payments & Developer Add-Ons',
        description: 'AI business copilot, REST API & webhooks studio, custom PDF report designer and audit backups.'
      },
      tax_compliance: {
        name: 'Africa & Global Tax Compliance',
        description: 'Free FIRS/VAT/WHT tax management and ZATCA, FBR, NRS, KRA, GRA, SA & EU e-invoicing with SME & Enterprise volume plans.'
      },
      payment_gateways: {
        name: 'Payment Gateway, Banks & Mobile Money',
        description: 'One-time integration connectors for African & global payment gateways, local banks and mobile money wallets.'
      },
      apps_integrations: {
        name: 'Apps Integrations',
        description: 'Automate workflows and sync messaging, project boards, CRM & analytics via Zapier, n8n, Make, Jira, Asana, Trello & SMS gateways.'
      },
      communication_messaging: {
        name: 'Communication, Automation & Messaging, Calendar & Social Media',
        description: 'Team chat, WhatsApp Cloud API, SMS & cloud telephony, shared calendars, video meetings, web forms and social media publishing.'
      },
      security_access: {
        name: 'Security & Access Control',
        description: 'Zero-trust SSO logins, Google Authenticator 2FA, reCAPTCHA protection, login device revocation, automated backups and health diagnostics.'
      },
      expert_support: {
        name: 'Expert Support',
        description: '24/7 priority ticketing SLAs, dedicated African ERP customer success managers and bespoke custom integration engineering.'
      }
    },
    footer: {
      tag: 'MsmeBooks is an all-in-one Accounting, POS, Inventory and Business Management Platform designed for micro, small and medium-sized businesses across Africa and worldwide.',
      coreAddons: 'Core Add-Ons',
      solutionsProof: 'Solutions & Proof',
      africanHubs: 'African Hubs',
      rights: 'All rights reserved. Registered SaaS Business Platform.',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      sla: 'SLA & Security'
    },
    connection: {
      online: 'Online',
      offline: 'Offline Mode',
      syncing: 'Syncing Data...',
      cloudConnected: 'Cloud Sync Connected',
      offlineModeActive: 'Offline POS & Local Cache Active',
      offlineDesc: 'Operating offline with local data cache. You can continue configuring packages, browsing modules, and queueing orders.',
      simulateToggle: 'Simulate Offline Mode',
      autoSyncNote: 'Automatic background sync will resume as soon as internet connection is restored.'
    },
    scrollGuide: {
      controllerTitle: 'Page Navigator',
      scrollUp: 'Previous Section',
      scrollDown: 'Next Section',
      toTop: 'Back to Top',
      toBottom: 'Jump to Bottom',
      pageScrolled: 'Page Progress',
      jumpTo: 'Jump to',
      guideLabel: 'In-Page Guide',
      next: 'Next'
    },
    globalSearch: {
      placeholder: 'Search modules, help, pricing...',
      mobilePlaceholder: 'Search modules, help articles, or plans...',
      allTab: 'All',
      modulesTab: 'Modules',
      helpTab: 'Help & FAQs',
      pricingTab: 'Pricing Plans',
      popularTitle: 'Popular Searches',
      quickShortcutsTitle: 'Quick Platform Shortcuts',
      noResults: 'No exact matches found for',
      askAiBtn: 'Ask AI Sales Assistant',
      moreNav: 'More',
      videoTestimonials: 'Video Stories',
      resultsLabel: 'results'
    }
  },
  fr: {
    common: {
      save: 'Enregistrer',
      cancel: 'Annuler',
      close: 'Fermer',
      search: 'Rechercher',
      viewAll: 'Voir tout',
      back: 'Retour',
      loading: 'Chargement...',
      free: 'Gratuit',
      paid: 'Payant',
      bundled: 'Inclus',
      apply: 'Appliquer',
      selected: 'Sélectionné(s)',
      all: 'Tous',
      actions: 'Actions',
      success: 'Succès',
      error: 'Erreur',
      contactSales: 'Contacter les ventes',
      or: 'ou'
    },
    nav: {
      bulkDiscounts: 'Remises de groupe',
      marketplace: 'Place de marché des modules',
      packageBuilder: 'Générateur de forfait',
      compareTiers: 'Comparer les forfaits',
      calculator: "Calculateur d'économies",
      stories: 'Témoignages',
      multiBranch: 'Multi-succursales',
      faqs: 'FAQ',
      customQuote: 'Devis personnalisé',
      pdfBrochure: 'Brochure PDF',
      adminConsole: "Console d'administration",
      chatSales: 'Chat commercial en direct',
      scheduleDemo: 'Planifier une démo',
      specialBulkOfferMicro: 'Offre groupée spéciale en direct',
      topOfferText: 'Économisez jusqu\'à 40% en regroupant plusieurs modules complémentaires MsmeBooks.',
      selectCurrency: 'Choisir la devise',
      selectLanguage: 'Langue',
      selectedCount: 'Sélectionnés',
      themeToggle: 'Changer de thème',
      themeLight: 'Mode Clair',
      themeDark: 'Mode Sombre',
      referProgram: 'Parrainer une entreprise et gagner'
    },
    hero: {
      badge: 'Offre Groupée Spéciale Officielle',
      saveUpTo: "Jusqu'à 40% d'économie",
      titlePart1: 'Propulsez votre entreprise avec les',
      titleHighlight: 'Modules MsmeBooks',
      subtitle: "Ajoutez les outils dont votre entreprise a besoin, débloquez plus de fonctionnalités et économisez davantage en activant plusieurs modules MsmeBooks ensemble.",
      exploreModules: 'Explorer les modules complémentaires',
      buildPackage: 'Construire votre forfait sur mesure',
      requestDemo: 'Demander une démo',
      moreModules: 'Plus de modules',
      moreProductivity: 'Plus de productivité',
      moreSavings: "Plus d'économies",
      statAddonsVal: '400+',
      statAddonsLabel: 'Modules complémentaires',
      statSavingsVal: "Jusqu'à 40%",
      statSavingsLabel: 'Remise sur forfait groupé',
      statMarketsVal: '20+',
      statMarketsLabel: 'Marchés africains & mondiaux',
      statAppsVal: '250+',
      statAppsLabel: 'Applications intégrées',
      liveSynchronized: 'Synchronisé en direct',
      enterpriseMode: 'Mode Entreprise',
      posGross: 'Chiffre d’affaires POS du jour',
      vsLastWeek: '↑ 18,4% par rapport à la semaine dernière',
      stockCount: 'Inventaire multi-succursales',
      warehousesInSync: '4 Entrepôts synchronisés',
      activatedCapabilities: 'Fonctionnalités activées',
      modulesActive: '7 Modules actifs'
    },
    bulkBanner: {
      badge: 'Grille tarifaire dégressive par volume',
      title: 'Plus vous ajoutez, plus vous économisez',
      subtitle: 'Activez les modules individuellement ou combinez-les pour débloquer automatiquement des remises de volume échelonnées sur tous vos outils MsmeBooks.',
      currentTier: 'Votre palier actuel',
      tier1Name: 'Pack Découverte',
      tier2Name: 'Croissance PME',
      tier3Name: 'Accélérateur Scale-Up',
      tier4Name: 'Suite Puissance Entreprise',
      tier5Name: 'Suite Entreprise Personnalisée',
      tierRange: 'Modules',
      discountLabel: 'De réduction sur tarifs standards',
      unlockBadge: 'Remise sur volume automatique',
      annualBonus: '+ 20% d’économie supplémentaire sur facturation annuelle',
      bestValue: 'Meilleur rapport qualité-prix',
      enterpriseCustom: 'Déploiement Groupe & Holding'
    },
    selectorBar: {
      noModulesSelected: 'Aucun module sélectionné pour le moment.',
      clickToAdd: "Cliquez sur '+ Ajouter le module' pour commencer à composer votre pack groupé !",
      bundleTip: 'Combiner 2+ modules débloque immédiatement les remises automatiques !',
      previewBrochure: 'Aperçu de la proposition PDF',
      selectedModules: 'modules sélectionnés',
      activeDiscount: 'de remise groupée débloquée !',
      annualSavings: 'Inclut 20% de remise annuelle',
      monthlyBilling: 'Mensuel',
      annualBilling: 'Annuel (-20%)',
      clearSelection: 'Vider le panier',
      proceedCheckout: 'Passer à la caisse',
      compareDock: 'Comparer la sélection',
      totalPerPeriod: 'Total'
    },
    marketplace: {
      title: 'Place de marché des modules MsmeBooks',
      subtitle: 'Parcourez 400+ modules professionnels conçus pour le commerce nigérian, panafricain et international. Regroupez 2 modules ou plus pour déclencher les remises par palier.',
      searchPlaceholder: 'Rechercher par nom de module, fonction ou mot-clé (ex: Caisse, Paie, Taxes, Stock)...',
      filterButton: 'Filtrer les modules',
      filtersTitle: 'Filtres de la place de marché',
      tierFilterTitle: 'Formule & Tarification du module',
      tierAll: 'Tous les modules (48)',
      tierCore: 'Modules de base (Inclus gratuitement)',
      tierAddon: 'Modules complémentaires payants',
      industryTitle: "Secteur d'activité",
      industryAll: 'Tous les secteurs',
      priceRangeTitle: 'Fourchette de prix mensuel',
      priceAll: 'Tous les prix',
      popularityTitle: 'Popularité & Statut',
      sortBy: 'Trier par :',
      sortPopular: 'Plus populaires',
      sortPriceLow: 'Prix : Croissant',
      sortPriceHigh: 'Prix : Décroissant',
      sortName: 'Alphabétique (A-Z)',
      resetFilters: 'Réinitialiser tous les filtres',
      activeFiltersCount: 'Filtre(s) actif(s)',
      noModulesFound: 'Aucun module ne correspond à vos critères de recherche.',
      adjustFilters: 'Essayez de modifier votre recherche ou de réinitialiser vos filtres.',
      bundledFreeBadge: 'INCLUS GRATUIT',
      paidAddonBadge: 'OPTION PAYANTE',
      popularBadge: 'POPULAIRE',
      enterpriseBadge: 'ENTREPRISE',
      inCartBadge: 'DANS VOTRE PACK',
      addToBundle: '+ Ajouter au pack',
      inBundleBtn: '✓ Dans le pack',
      viewDetailsBtn: 'Détails & Spécifications',
      compareCheckbox: 'Comparer',
      bundledFreePrice: 'GRATUIT',
      bundledInPlan: 'Inclus dans le forfait de base',
      perMonth: '/mois',
      perYear: '/an',
      showingResults: 'Affichage de'
    },
    tierComparison: {
      badge: 'Structure des forfaits transparente',
      title: 'Comparer les forfaits Standard, Pro & Entreprise',
      subtitle: 'Découvrez ce qui est inclus gratuitement dans votre abonnement de base et quels modules spécialisés peuvent être ajoutés à la carte ou via l’offre groupée.',
      standard: 'Forfait Standard',
      pro: 'Forfait Professionnel',
      enterprise: 'Forfait Entreprise',
      standardDesc: 'Idéal pour boutiques indépendantes, commerçants de proximité et comptables solo.',
      proDesc: 'Parfait pour entreprises en expansion avec plusieurs caisses et entrepôts.',
      enterpriseDesc: 'Conçu pour grands réseaux multi-succursales, usines et holdings.',
      coreFreeBundled: 'Inclus Gratuitement (0 FCFA)',
      optionalAddon: 'Disponible en option payante',
      notIncluded: 'Non disponible',
      choosePlan: 'Choisir ce forfait',
      featureHeader: 'Matrice des capacités clés',
      posLanes: 'Lignes de caisse & Terminaux POS',
      offlineSync: 'Synchronisation hors-ligne',
      branches: 'Succursales / Dépôts supportés',
      slaSupport: 'Support dédié & SLA garanti'
    },
    calculator: {
      badge: 'Simulation financière interactive',
      title: 'Calculez vos économies réelles et votre ROI',
      subtitle: 'Constatez combien votre entreprise économise chaque mois et année en remplaçant des logiciels dispersés par MsmeBooks.',
      selectModulesLabel: 'Modules dans votre formule',
      billingCycleLabel: 'Période de facturation',
      estimatedSavings: 'Économies totales estimées',
      annualBenefit: 'Valeur cumulée annuelle',
      fragmentedCost: 'Coût estimé des concurrents',
      msmeCost: 'Avec la remise groupée MsmeBooks',
      recalculate: 'Actualiser la simulation',
      savingsBadge: 'Économie immédiate débloquée'
    },
    packageBuilder: {
      badge: 'Configuration Intelligente',
      title: 'Générateur de forfait sur mesure interactif',
      subtitle: 'Répondez à quelques questions sur votre activité pour obtenir une recommandation de modules optimisée par IA avec remises groupées.',
      businessType: 'Sélectionnez votre type d’entreprise',
      staffCount: 'Nombre d’employés / caissiers',
      branchCount: 'Nombre de points de vente / succursales',
      warehouseCount: 'Entrepôts / dépôts de stockage',
      recommendedStack: 'Modules recommandés pour vous',
      applyAllRecommended: 'Ajouter toute la sélection au panier',
      totalPackageCost: 'Total du pack recommandé',
      step1: '1. Profil de l’entreprise',
      step2: '2. Taille opérationnelle',
      step3: '3. Recommandation sur mesure',
      visualPreviewTitle: 'Aperçu visuel du tableau de bord',
      visualPreviewSubtitle: 'Visualisez votre espace MsmeBooks simplifié se réorganiser en temps réel selon vos modules, succursales et entrepôts.',
      dashboardOverview: 'Vue centrale',
      activeWidgetsLabel: 'Widgets actifs',
      desktopLayout: 'Bureau',
      compactLayout: 'Compact',
      loadMarketplaceCart: 'Charger le panier',
      resetPreset: 'Réinitialiser',
      emptyPreviewTitle: 'Noyau Cloud MsmeBooks actif',
      emptyPreviewDesc: 'Activez un module ci-dessus pour prévisualiser son widget dans votre tableau de bord.',
      industryAutoRecommendToggle: 'Recommandé selon le secteur',
      industryAutoRecommendHint: 'Sélectionne automatiquement les modules adaptés à votre secteur d’activité',
      industryAutoActive: 'Sélection auto pour',
      industryManualMode: 'Sélection manuelle active'
    },
    multiBranch: {
      badge: 'Échelle multi-entités',
      title: 'Architecture Multi-Succursales & Multi-Sociétés',
      subtitle: 'Gérez plusieurs magasins de détail, franchises, pharmacies ou filiales avec une supervision centrale et une autonomie locale.',
      centralSync: 'Synchronisation cloud en temps réel',
      interBranchTransfer: 'Transferts de stock inter-dépôts',
      branchAccounting: 'Compte de résultat & bilan par succursale',
      cashierPermissions: 'Gestion des rôles et accès caissiers'
    },
    africaPricing: {
      badge: 'Couverture Panafricaine & Internationale',
      title: 'Payez dans votre monnaie locale africaine',
      subtitle: 'Réglez facilement en XOF, XAF, NGN, GHS, KES, ZAR, USD, EUR et GBP grâce à nos intégrations directes avec Paystack, Flutterwave et Mobile Money (Orange, Wave, MTN, M-Pesa).',
      localCurrencies: 'Devises acceptées',
      paymentMethods: 'Passerelles de paiement intégrées',
      instantActivation: 'Activation numérique immédiate',
      mobileMoney: 'Mobile Money & USSD',
      bankTransfer: 'Virements bancaires locaux directs',
      cards: 'Cartes bancaires (Visa, Mastercard)'
    },
    stories: {
      badge: 'Impact vérifié',
      title: 'Témoignages de clients à travers l’Afrique',
      subtitle: 'Découvrez comment des PME dynamiques au Sénégal, en Côte d’Ivoire, au Cameroun et au Nigeria ont simplifié leur gestion avec MsmeBooks.',
      readCaseStudy: 'Lire le témoignage',
      verifiedCustomer: 'Client entreprise vérifié'
    },
    refer: {
      badge: 'Programme Communauté',
      title: 'Parrainez une entreprise & gagnez des crédits',
      subtitle: 'Gagnez 15% de crédits récurrents sur chaque entreprise parrainée sur MsmeBooks. Aidez vos confrères entrepreneurs tout en réduisant votre facture logicielle.',
      yourReferralLink: 'Votre lien de parrainage unique',
      copyLink: 'Copier le lien',
      copied: 'Lien copié dans le presse-papier !',
      shareWhatsApp: 'Partager sur WhatsApp',
      totalEarned: 'Crédits disponibles'
    },
    faqs: {
      badge: 'Transparence & Sérénité',
      title: 'Foire Aux Questions (FAQ)',
      subtitle: 'Tout ce que vous devez savoir sur l’offre groupée spéciale MsmeBooks, la facturation, la sécurité des données et l’intégration.',
      haveMoreQuestions: 'Vous avez une question spécifique ?',
      talkToSales: 'Échanger avec un conseiller entreprise',
      chatWhatsApp: 'Discuter avec l’équipe commerciale sur WhatsApp'
    },
    modals: {
      checkout: {
        title: 'Finalisez l’activation de vos modules',
        step1: '1. Vérifier le pack',
        step2: '2. Coordonnées entreprise',
        step3: '3. Paiement',
        couponPlaceholder: 'Code promo / parrainage (ex: SCALEUP)',
        applyCoupon: 'Appliquer le code',
        subtotal: 'Sous-total de base',
        bulkDiscount: 'Remise spéciale groupée',
        grandTotal: 'Total à régler aujourd’hui',
        placeOrder: 'Confirmer & Activer les modules',
        securedBy: 'Paiement sécurisé par cryptage bancaire SSL 256 bits',
        businessName: 'Nom de l’entreprise / Société',
        contactEmail: 'Adresse e-mail professionnelle',
        phoneNumber: 'Numéro de téléphone / WhatsApp'
      },
      quote: {
        title: 'Demande de devis entreprise personnalisé',
        subtitle: 'Pour chaînes de distribution, réseaux multi-pays ou intégrations sur mesure.',
        fullName: 'Nom complet',
        companyName: 'Nom de l’entreprise',
        email: 'E-mail professionnel',
        phone: 'Téléphone / WhatsApp',
        branches: 'Nombre de succursales estimé',
        notes: 'Besoins particuliers / Outils actuels',
        submit: 'Envoyer la demande de devis',
        quoteSent: 'Demande de devis envoyée avec succès !'
      },
      demo: {
        title: 'Réserver une démonstration personnalisée',
        subtitle: 'Rejoignez un architecte solution pour une session guidée en direct de 25 minutes sur vos modules choisis.',
        selectDate: 'Date et heure souhaitées',
        submitDemo: 'Réserver la session 1-à-1',
        demoBooked: 'Démonstration confirmée !',
        name: 'Votre nom',
        email: 'E-mail professionnel'
      },
      brochure: {
        title: 'Télécharger la brochure PDF exécutive',
        subtitle: 'Synthèse détaillée de vos modules sélectionnés, tarifs, remises de palier et prérequis techniques pour votre direction.',
        downloadBtn: 'Télécharger la proposition officielle en PDF'
      },
      compare: {
        title: 'Matrice de comparaison des modules',
        subtitle: 'Comparez côte à côte les modules sélectionnés sur leurs fonctionnalités, prérequis techniques et tarifs.',
        removeModule: 'Retirer',
        emptyState: 'Sélectionnez 2 ou 3 modules depuis la place de marché pour les comparer côte à côte.',
        categoryAndTier: 'Catégorie & Formule',
        pricingRow: 'Tarification & Facturation',
        specsRow: 'Spécifications techniques'
      },
      chat: {
        title: 'Conseil & Ventes MsmeBooks',
        online: 'En ligne • Réponse moyenne en moins de 2 min',
        placeholder: 'Tapez votre question ici...',
        quickQuestions: 'Questions fréquentes :',
        send: 'Envoyer'
      }
    },
    categories: {
      accounting: {
        name: 'Comptabilité & Finance',
        description: 'Grand livre, déclarations fiscales, créances/dettes, flux de trésorerie, amortissements et consolidation multi-sociétés.'
      },
      pos: {
        name: 'Point de Vente & Commerce (POS)',
        description: 'Encaissement rapide par code-barres, gestion de tables, supermarchés, tickets et fidélité client.'
      },
      inventory: {
        name: 'Stocks & Entrepôts',
        description: 'Transferts inter-dépôts, alertes péremption et lots, suivi numéros de série et réapprovisionnement automatique.'
      },
      sales_crm: {
        name: 'Ventes & CRM',
        description: 'Gestion des prospects, cycle commercial, factures proforma, devis et commissions commerciaux.'
      },
      purchasing: {
        name: 'Achats & Fournisseurs',
        description: 'Demandes d’achats, bons de réception (BR), portail fournisseurs et bons de décaissement.'
      },
      ecommerce: {
        name: 'E-Commerce & Digital',
        description: 'Boutique en ligne intégrée, synchronisation du catalogue, paiements en ligne et suivi des expéditions.'
      },
      operations: {
        name: 'Ressources Humaines & Opérations',
        description: 'Pointage biométrique, gestion des congés, notes de frais et suivi des projets.'
      },
      industry: {
        name: 'Solutions Métiers Spécifiques',
        description: 'Processus pré-configurés pour Pharmacies, Hôtels, Écoles, BTP & Santé.'
      },
      marketing: {
        name: 'Marketing & Croissance',
        description: 'Campagnes e-mail, réseaux sociaux, automatisation SMS/WhatsApp, événements, sondages et parrainages.'
      },
      subscriptions: {
        name: 'Abonnements & Locations',
        description: 'Facturation récurrente, location de matériel, contrats de service, SLA et paiements échelonnés.'
      },
      helpdesk: {
        name: 'Support Client & Interventions Terrain',
        description: 'Billetterie omnicanale, gestion des techniciens terrain, chat en direct, rendez-vous et SAV.'
      },
      documents: {
        name: 'Documents & Productivité',
        description: 'GED documentaire, OCR IA des factures, signatures électroniques, wiki interne et tableurs BI.'
      },
      manufacturing_mrp: {
        name: 'Production, Qualité & Maintenance',
        description: 'Postes de charge MRP, contrôles qualité, maintenance préventive, PLM et passerelle IoT.'
      },
      hrm_talent: {
        name: 'RH, Talents & Performance',
        description: 'Recrutement (ATS), évaluations annuelles, formation e-learning et planification des équipes.'
      },
      integrations_ai: {
        name: 'IA, Paiements & Outils Développeurs',
        description: 'Copilote IA décisionnel, API REST & Webhooks, éditeur de rapports PDF et sauvegardes d’audit.'
      },
      tax_compliance: {
        name: 'Conformité Fiscale Afrique & Monde',
        description: 'Gestion fiscale gratuite (FIRS/TVA/RAS) et facturation électronique ZATCA, FBR, NRS, KRA, GRA, SA & UE pour PME et Grandes Entreprises.'
      },
      payment_gateways: {
        name: 'Passerelles de Paiement, Banques & Mobile Money',
        description: 'Connecteurs d’intégration unique pour passerelles africaines et mondiales, banques et mobile money.'
      },
      apps_integrations: {
        name: 'Intégrations d’Applications',
        description: 'Automatisez vos flux et connectez Zapier, n8n, Make, Jira, Asana, Trello, Pipedrive et vos passerelles SMS.'
      },
      communication_messaging: {
        name: 'Communication, Messagerie, Calendriers & Réseaux Sociaux',
        description: 'Chat d’équipe, API WhatsApp Cloud, téléphonie SMS, calendriers partagés, visioconférence et publication sociale.'
      },
      security_access: {
        name: 'Sécurité & Contrôle d’Accès',
        description: 'Connexions SSO, 2FA Google Authenticator, protection reCAPTCHA, gestion des appareils connectés et sauvegardes.'
      },
      expert_support: {
        name: 'Support Expert',
        description: 'Assistance prioritaire 24/7 avec SLA, responsable de compte dédié et intégrations sur mesure.'
      }
    },
    footer: {
      tag: 'MsmeBooks est une plateforme de gestion intégrée (Comptabilité, Caisse POS, Stocks et ERP) conçue pour les micro, petites et moyennes entreprises en Afrique et à l’international.',
      coreAddons: 'Modules Principaux',
      solutionsProof: 'Solutions & Références',
      africanHubs: 'Pôles Africains',
      rights: 'Tous droits réservés. Plateforme SaaS enregistrée.',
      privacy: 'Politique de confidentialité',
      terms: 'Conditions d’utilisation',
      sla: 'SLA & Sécurité'
    },
    connection: {
      online: 'En ligne',
      offline: 'Mode hors-ligne',
      syncing: 'Synchronisation...',
      cloudConnected: 'Synchronisé avec le Cloud',
      offlineModeActive: 'Caisse & Cache Local Actifs',
      offlineDesc: 'Fonctionnement hors-ligne avec cache local. Vous pouvez continuer à configurer vos modules et enregistrer vos commandes.',
      simulateToggle: 'Simuler le mode hors-ligne',
      autoSyncNote: 'La synchronisation automatique reprendra dès le rétablissement de la connexion internet.'
    },
    scrollGuide: {
      controllerTitle: 'Guide de navigation',
      scrollUp: 'Section précédente',
      scrollDown: 'Section suivante',
      toTop: 'Retour en haut',
      toBottom: 'Bas de page',
      pageScrolled: 'Progression de page',
      jumpTo: 'Aller à',
      guideLabel: 'Guide de la page',
      next: 'Suivant'
    },
    globalSearch: {
      placeholder: 'Rechercher modules, aide, tarifs...',
      mobilePlaceholder: 'Rechercher modules, articles d’aide ou forfaits...',
      allTab: 'Tout',
      modulesTab: 'Modules',
      helpTab: 'Aide & FAQ',
      pricingTab: 'Tarifs & Plans',
      popularTitle: 'Recherches populaires',
      quickShortcutsTitle: 'Raccourcis rapides',
      noResults: 'Aucun résultat exact pour',
      askAiBtn: 'Demander à l’assistant IA',
      moreNav: 'Plus',
      videoTestimonials: 'Témoignages vidéo',
      resultsLabel: 'résultats'
    }
  },
  pt: {
    common: {
      save: 'Guardar',
      cancel: 'Cancelar',
      close: 'Fechar',
      search: 'Pesquisar',
      viewAll: 'Ver Todos',
      back: 'Voltar',
      loading: 'A carregar...',
      free: 'Grátis',
      paid: 'Pago',
      bundled: 'Incluído',
      apply: 'Aplicar',
      selected: 'Selecionado(s)',
      all: 'Todos',
      actions: 'Ações',
      success: 'Sucesso',
      error: 'Erro',
      contactSales: 'Contactar Vendas',
      or: 'ou'
    },
    nav: {
      bulkDiscounts: 'Descontos por Volume',
      marketplace: 'Mercado de Módulos',
      packageBuilder: 'Criador de Pacotes',
      compareTiers: 'Comparar Planos',
      calculator: 'Calculadora de Poupança',
      stories: 'Casos de Sucesso',
      multiBranch: 'Multifiliais',
      faqs: 'Perguntas Frequentes',
      customQuote: 'Cotação Personalizada',
      pdfBrochure: 'Brochura em PDF',
      adminConsole: 'Painel de Administração',
      chatSales: 'Chat de Vendas ao Vivo',
      scheduleDemo: 'Agendar Demonstração',
      specialBulkOfferMicro: 'Oferta Especial por Volume Ativa',
      topOfferText: 'Poupe até 40% ao agrupar múltiplos módulos adicionais MsmeBooks.',
      selectCurrency: 'Selecionar Moeda',
      selectLanguage: 'Idioma',
      selectedCount: 'Selecionados',
      themeToggle: 'Alternar Tema',
      themeLight: 'Modo Claro',
      themeDark: 'Modo Escuro',
      referProgram: 'Indicar uma Empresa & Ganhar'
    },
    hero: {
      badge: 'Oferta Especial Oficial por Volume',
      saveUpTo: 'Poupe Até 40%',
      titlePart1: 'Impulsione o seu negócio com os',
      titleHighlight: 'Módulos MsmeBooks',
      subtitle: 'Adicione as ferramentas que o seu negócio precisa, desbloqueie mais capacidades e poupe mais ao ativar múltiplos módulos MsmeBooks em conjunto.',
      exploreModules: 'Explorar Módulos Adicionais',
      buildPackage: 'Construir Pacote Personalizado',
      requestDemo: 'Solicitar Demonstração',
      moreModules: 'Mais Módulos',
      moreProductivity: 'Mais Produtividade',
      moreSavings: 'Mais Poupança',
      statAddonsVal: '400+',
      statAddonsLabel: 'Módulos Adicionais',
      statSavingsVal: 'Até 40%',
      statSavingsLabel: 'Poupança no Pacote',
      statMarketsVal: '20+',
      statMarketsLabel: 'Mercados Africanos e Globais',
      statAppsVal: '250+',
      statAppsLabel: 'Aplicações Integradas',
      liveSynchronized: 'Sincronizado em Tempo Real',
      enterpriseMode: 'Modo Empresarial',
      posGross: 'Faturação Total POS Hoje',
      vsLastWeek: '↑ 18,4% face à semana anterior',
      stockCount: 'Inventário Multifiliais',
      warehousesInSync: '4 Armazéns em sincronia',
      activatedCapabilities: 'Funcionalidades Ativadas',
      modulesActive: '7 Módulos Ativos'
    },
    bulkBanner: {
      badge: 'Estrutura Escalonada de Descontos',
      title: 'Quanto Mais Adiciona, Mais Poupa',
      subtitle: 'Ative módulos individualmente ou combine-os para desbloquear automaticamente descontos de volume em todas as ferramentas MsmeBooks.',
      currentTier: 'O Seu Escalão Atual',
      tier1Name: 'Início Rápido',
      tier2Name: 'Negócio em Crescimento',
      tier3Name: 'Acelerador de Expansão',
      tier4Name: 'Potência Empresarial',
      tier5Name: 'Suite Corporativa Personalizada',
      tierRange: 'Módulos',
      discountLabel: 'De Desconto Sobre Tarifas Normais',
      unlockBadge: 'Desconto de volume automático',
      annualBonus: '+ 20% de poupança adicional na faturação anual',
      bestValue: 'Mais Escolhido',
      enterpriseCustom: 'Solução para Grupos e Grandes Empresas'
    },
    selectorBar: {
      noModulesSelected: 'Nenhum módulo selecionado de momento.',
      clickToAdd: "Clique em '+ Adicionar Módulo' num cartão abaixo para compor o seu pacote!",
      bundleTip: 'Combinar 2 ou mais módulos desbloqueia imediatamente descontos automáticos!',
      previewBrochure: 'Pré-visualizar Proposta em PDF',
      selectedModules: 'módulos selecionados',
      activeDiscount: 'de desconto por volume desbloqueado!',
      annualSavings: 'Inclui 20% de desconto anual',
      monthlyBilling: 'Mensal',
      annualBilling: 'Anual (-20%)',
      clearSelection: 'Limpar Carrinho',
      proceedCheckout: 'Avançar para o Pagamento',
      compareDock: 'Comparar Selecionados',
      totalPerPeriod: 'Total'
    },
    marketplace: {
      title: 'Mercado de Módulos MsmeBooks',
      subtitle: 'Descubra mais de 400 módulos concebidos para o comércio africano e global. Agrupe 2 ou mais para desbloquear descontos progressivos por volume.',
      searchPlaceholder: 'Pesquisar por nome, funcionalidade ou palavra-chave (ex: POS, Salários, Impostos, Stock)...',
      filterButton: 'Filtrar Módulos',
      filtersTitle: 'Filtros do Mercado',
      tierFilterTitle: 'Nível & Modelo de Preço',
      tierAll: 'Todos os Módulos (48)',
      tierCore: 'Módulos Base (Incluídos Grátis)',
      tierAddon: 'Módulos Adicionais Pagos',
      industryTitle: 'Setor de Atividade',
      industryAll: 'Todos os Setores',
      priceRangeTitle: 'Intervalo de Preço Mensal',
      priceAll: 'Qualquer Preço',
      popularityTitle: 'Popularidade & Destaques',
      sortBy: 'Ordenar por:',
      sortPopular: 'Mais Populares',
      sortPriceLow: 'Preço: Menor para Maior',
      sortPriceHigh: 'Preço: Maior para Menor',
      sortName: 'Ordem Alfabética (A-Z)',
      resetFilters: 'Limpar Todos os Filtros',
      activeFiltersCount: 'Filtro(s) ativo(s)',
      noModulesFound: 'Nenhum módulo encontrado para a sua pesquisa ou filtros.',
      adjustFilters: 'Tente alterar os termos de pesquisa ou limpar os filtros ativos.',
      bundledFreeBadge: 'INCLUÍDO GRÁTIS',
      paidAddonBadge: 'MÓDULO PAGO',
      popularBadge: 'POPULAR',
      enterpriseBadge: 'EMPRESARIAL',
      inCartBadge: 'NO SEU PACOTE',
      addToBundle: '+ Adicionar ao Pacote',
      inBundleBtn: '✓ No Pacote',
      viewDetailsBtn: 'Detalhes & Requisitos',
      compareCheckbox: 'Comparar',
      bundledFreePrice: 'GRÁTIS',
      bundledInPlan: 'Incluído no Plano Base',
      perMonth: '/mês',
      perYear: '/ano',
      showingResults: 'A mostrar'
    },
    tierComparison: {
      badge: 'Transparência de Planos',
      title: 'Comparar Planos Standard, Pro e Enterprise',
      subtitle: 'Veja claramente o que está incluído sem custos no seu plano base e quais os módulos especializados que podem ser adicionados individualmente ou no pacote.',
      standard: 'Plano Standard',
      pro: 'Plano Profissional',
      enterprise: 'Plano Enterprise',
      standardDesc: 'Ideal para lojas individuais, contabilistas independentes e pequenos comércios.',
      proDesc: 'Excelente para empresas em expansão com vários funcionários, caixas e armazéns.',
      enterpriseDesc: 'Desenhado para redes com múltiplas filiais, indústrias e holdings.',
      coreFreeBundled: 'Incluído Grátis (0 Kz / 0 MT)',
      optionalAddon: 'Disponível como Módulo Adicional',
      notIncluded: 'Não Disponível',
      choosePlan: 'Escolher Este Plano',
      featureHeader: 'Matriz de Funcionalidades',
      posLanes: 'Terminais de Venda POS',
      offlineSync: 'Sincronização Offline',
      branches: 'Filiais e Armazéns Suportados',
      slaSupport: 'Suporte Dedicado & Acordo SLA'
    },
    calculator: {
      badge: 'Simulação Financeira Interativa',
      title: 'Calcule a Sua Poupança Real e o Retorno (ROI)',
      subtitle: 'Comprove quanto a sua empresa poupa por mês e ano ao unificar ferramentas dispersas no MsmeBooks.',
      selectModulesLabel: 'Módulos no Seu Pacote',
      billingCycleLabel: 'Período de Faturação',
      estimatedSavings: 'Poupança Total Estimada',
      annualBenefit: 'Valor Acumulado Anual',
      fragmentedCost: 'Custo Estimado da Concorrência',
      msmeCost: 'Com o Desconto por Volume MsmeBooks',
      recalculate: 'Atualizar Simulação',
      savingsBadge: 'Poupança Imediata Ativada'
    },
    packageBuilder: {
      badge: 'Configuração Inteligente',
      title: 'Criador Interativo de Pacotes Personalizados',
      subtitle: 'Responda a algumas perguntas sobre o seu negócio para receber uma recomendação otimizada por IA com descontos automáticos por volume.',
      businessType: 'Selecione o Tipo de Negócio',
      staffCount: 'Número de Funcionários / Operadores',
      branchCount: 'Número de Lojas Físicas / Filiais',
      warehouseCount: 'Armazéns / Depósitos de Stock',
      recommendedStack: 'Módulos Recomendados para Si',
      applyAllRecommended: 'Adicionar Todos os Recomendados ao Carrinho',
      totalPackageCost: 'Total do Pacote Recomendado',
      step1: '1. Perfil do Negócio',
      step2: '2. Dimensão Operacional',
      step3: '3. Recomendação Personalizada',
      visualPreviewTitle: 'Pré-visualização Visual do Painel',
      visualPreviewSubtitle: 'Veja o seu espaço de trabalho MsmeBooks reorganizar-se em tempo real ao ajustar módulos, filiais e armazéns.',
      dashboardOverview: 'Visão Geral',
      activeWidgetsLabel: 'Widgets Ativos',
      desktopLayout: 'Computador',
      compactLayout: 'Compacto',
      loadMarketplaceCart: 'Carregar Carrinho',
      resetPreset: 'Repor Predefinição',
      emptyPreviewTitle: 'Núcleo Cloud MsmeBooks Ativo',
      emptyPreviewDesc: 'Ative qualquer módulo acima para visualizar o respetivo widget no painel.',
      industryAutoRecommendToggle: 'Recomendado com Base na Indústria',
      industryAutoRecommendHint: 'Seleciona automaticamente os módulos relevantes ao escolher o setor',
      industryAutoActive: 'Seleção automática para',
      industryManualMode: 'Seleção manual ativa'
    },
    multiBranch: {
      badge: 'Escala Multi-Entidades',
      title: 'Arquitetura Multifiliais & Multi-Empresas',
      subtitle: 'Gerencie múltiplas lojas, franquias, farmácias ou empresas subsidiárias com supervisão central e independência operacional local.',
      centralSync: 'Sincronização em Nuvem em Tempo Real',
      interBranchTransfer: 'Transferência de Stock Entre Armazéns',
      branchAccounting: 'Demonstração de Resultados por Filial',
      cashierPermissions: 'Permissões e Controlo de Acesso por Operador'
    },
    africaPricing: {
      badge: 'Cobertura Lusófona, Africana e Global',
      title: 'Efetue Transações na Sua Moeda Local',
      subtitle: 'Pague com facilidade em AOA (Kwanza), MZN (Metical), CVE (Escudo), NGN, USD, EUR e GBP com integração direta em gateways bancários e Mobile Money.',
      localCurrencies: 'Moedas Suportadas',
      paymentMethods: 'Meios de Pagamento Integrados',
      instantActivation: 'Ativação Digital Imediata',
      mobileMoney: 'Mobile Money & Pagamentos Móveis',
      bankTransfer: 'Transferências Bancárias Diretas',
      cards: 'Cartões de Débito e Crédito'
    },
    stories: {
      badge: 'Resultados Comprovados',
      title: 'Casos de Sucesso de Clientes em África',
      subtitle: 'Descubra como pequenas e médias empresas em Angola, Moçambique e em todo o continente substituíram sistemas isolados pelo MsmeBooks.',
      readCaseStudy: 'Ler Caso de Sucesso',
      verifiedCustomer: 'Cliente Empresarial Verificado'
    },
    refer: {
      badge: 'Recompensas Comunitárias',
      title: 'Indique uma Empresa e Ganhe Créditos',
      subtitle: 'Receba 15% em créditos recorrentes por cada PME indicada para o MsmeBooks. Ajude outros empresários enquanto reduz os seus próprios custos de software.',
      yourReferralLink: 'O Seu Link Exclusivo de Indicação',
      copyLink: 'Copiar Link',
      copied: 'Copiado para a área de transferência!',
      shareWhatsApp: 'Partilhar no WhatsApp',
      totalEarned: 'Créditos Disponíveis'
    },
    faqs: {
      badge: 'Clareza e Confiança',
      title: 'Perguntas Frequentes (FAQ)',
      subtitle: 'Tudo o que precisa de saber sobre a Oferta Especial por Volume MsmeBooks, faturação, segurança de dados e formação.',
      haveMoreQuestions: 'Tem alguma dúvida que não esteja listada?',
      talkToSales: 'Falar com um Consultor Empresarial',
      chatWhatsApp: 'Conversar com a Equipa de Vendas no WhatsApp'
    },
    modals: {
      checkout: {
        title: 'Concluir Ativação dos Módulos',
        step1: '1. Rever Pacote',
        step2: '2. Dados da Empresa',
        step3: '3. Pagamento',
        couponPlaceholder: 'Código de Desconto / Indicação (ex: SCALEUP)',
        applyCoupon: 'Aplicar Código',
        subtotal: 'Subtotal Base',
        bulkDiscount: 'Desconto Especial por Volume',
        grandTotal: 'Total a Pagar Hoje',
        placeOrder: 'Confirmar e Ativar Módulos',
        securedBy: 'Protegido por encriptação bancária SSL de 256 bits',
        businessName: 'Nome da Empresa / Negócio',
        contactEmail: 'E-mail Profissional',
        phoneNumber: 'Telefone / WhatsApp'
      },
      quote: {
        title: 'Solicitar Cotação Empresarial Personalizada',
        subtitle: 'Para grandes redes de distribuição, empresas multinacionais ou integrações de software à medida.',
        fullName: 'Nome Completo',
        companyName: 'Nome da Empresa',
        email: 'E-mail Profissional',
        phone: 'Telefone / WhatsApp',
        branches: 'Número Estimado de Filiais',
        notes: 'Requisitos Adicionais / Software Atual',
        submit: 'Enviar Pedido de Cotação',
        quoteSent: 'Pedido de Cotação Enviado com Sucesso!'
      },
      demo: {
        title: 'Agendar Demonstração Personalizada',
        subtitle: 'Participe numa sessão guiada ao vivo de 25 minutos com um especialista para conhecer os módulos selecionados.',
        selectDate: 'Data e Hora de Preferência',
        submitDemo: 'Confirmar Sessão Individual',
        demoBooked: 'Demonstração Confirmada!',
        name: 'O Seu Nome',
        email: 'E-mail Profissional'
      },
      brochure: {
        title: 'Descarregar Brochura Executiva em PDF',
        subtitle: 'Resumo completo dos módulos selecionados, preços, escalões de desconto e especificações técnicas para análise da administração.',
        downloadBtn: 'Descarregar Proposta Oficial em PDF'
      },
      compare: {
        title: 'Matriz de Comparação de Módulos',
        subtitle: 'Compare lado a lado os módulos selecionados quanto a funcionalidades, categoria, requisitos técnicos e preços.',
        removeModule: 'Remover',
        emptyState: 'Selecione 2 ou 3 módulos no mercado para os comparar lado a lado.',
        categoryAndTier: 'Categoria & Nível',
        pricingRow: 'Preço & Faturação',
        specsRow: 'Especificações Técnicas'
      },
      chat: {
        title: 'Apoio Comercial MsmeBooks',
        online: 'Online • Resposta média em menos de 2 min',
        placeholder: 'Escreva a sua mensagem ou pergunta aqui...',
        quickQuestions: 'Perguntas Frequentes:',
        send: 'Enviar'
      }
    },
    categories: {
      accounting: {
        name: 'Contabilidade & Finanças',
        description: 'Razão geral, impostos, contas a pagar e receber, fluxo de caixa, amortizações e relatórios multi-empresas.'
      },
      pos: {
        name: 'Ponto de Venda & Retalho (POS)',
        description: 'Registo rápido com código de barras, gestão de mesas, supermercados, recibos e programas de fidelização.'
      },
      inventory: {
        name: 'Inventário & Armazém',
        description: 'Transferências entre filiais, controlo de lotes e validades, números de série e encomendas automáticas.'
      },
      sales_crm: {
        name: 'Vendas & CRM',
        description: 'Gestão de leads, funil de vendas, faturas pró-forma, orçamentos e comissões da equipa comercial.'
      },
      purchasing: {
        name: 'Compras & Fornecedores',
        description: 'Requisições de compra, notas de receção (GRN), portal de fornecedores e comprovativos de pagamento.'
      },
      ecommerce: {
        name: 'Comércio Eletrónico & Digital',
        description: 'Loja online integrada, sincronização automática de catálogo, pagamentos e rastreio de entregas.'
      },
      operations: {
        name: 'Recursos Humanos & Operações',
        description: 'Assiduidade biométrica, gestão de férias e faltas, aprovação de despesas e tarefas de projetos.'
      },
      industry: {
        name: 'Soluções Setoriais Especializadas',
        description: 'Fluxos de trabalho pré-configurados para Farmácias, Hotéis, Escolas, Construção e Clínicas.'
      },
      marketing: {
        name: 'Marketing & Crescimento',
        description: 'Campanhas de e-mail, redes sociais, automação SMS/WhatsApp, eventos, inquéritos e referências.'
      },
      subscriptions: {
        name: 'Subscrições & Alugueres',
        description: 'Faturação recorrente, aluguer de equipamentos, contratos de serviço SLA e planos em prestações.'
      },
      helpdesk: {
        name: 'Helpdesk & Assistência Técnica',
        description: 'Gestão de tickets omnicanal, despacho de técnicos de campo, chat ao vivo, marcações e garantias.'
      },
      documents: {
        name: 'Documentos & Produtividade',
        description: 'Arquivo documental (DMS), OCR IA para faturas, assinaturas digitais, wiki interna e folhas BI.'
      },
      manufacturing_mrp: {
        name: 'Produção, Qualidade & Manutenção',
        description: 'Centros de trabalho MRP, inspeções de qualidade, manutenção preventiva, PLM e integração IoT.'
      },
      hrm_talent: {
        name: 'RH, Talento & Desempenho',
        description: 'Recrutamento (ATS), avaliações de desempenho, academia de formação e escalas de turnos.'
      },
      integrations_ai: {
        name: 'IA, Pagamentos & Extensões Dev',
        description: 'Copiloto IA de negócios, estúdio API REST & Webhooks, editor visual de PDF e cópias de auditoria.'
      },
      tax_compliance: {
        name: 'Conformidade Fiscal África & Global',
        description: 'Gestão fiscal gratuita (FIRS/IVA/WHT) e faturação eletrónica ZATCA, FBR, NRS, KRA, GRA, SA & UE para PME e Empresas.'
      },
      payment_gateways: {
        name: 'Gateways de Pagamento, Bancos & Mobile Money',
        description: 'Conectores de integração única para gateways africanos e globais, bancos locais e carteiras móveis.'
      },
      apps_integrations: {
        name: 'Integrações de Aplicações',
        description: 'Automatize fluxos e ligue Zapier, n8n, Make, Jira, Asana, Trello, Pipedrive e gateways SMS.'
      },
      communication_messaging: {
        name: 'Comunicação, Mensagens, Calendários & Redes Sociais',
        description: 'Chat de equipa, API WhatsApp Cloud, telefonia SMS, calendários partilhados, videoconferência e redes sociais.'
      },
      security_access: {
        name: 'Segurança & Controlo de Acesso',
        description: 'Logins SSO, autenticação 2FA Google Authenticator, reCAPTCHA, gestão de dispositivos e cópias de segurança.'
      },
      expert_support: {
        name: 'Suporte Especializado',
        description: 'Tickets prioritários 24/7 com SLA, gestor de sucesso dedicado e consultoria de integrações personalizadas.'
      }
    },
    footer: {
      tag: 'O MsmeBooks é uma plataforma completa de Contabilidade, POS, Inventário e Gestão Empresarial desenhada para micro, pequenas e médias empresas em África e no mundo.',
      coreAddons: 'Módulos Principais',
      solutionsProof: 'Soluções & Referências',
      africanHubs: 'Centros Regionais',
      rights: 'Todos os direitos reservados. Plataforma SaaS Registada.',
      privacy: 'Política de Privacidade',
      terms: 'Termos de Serviço',
      sla: 'SLA & Segurança'
    },
    connection: {
      online: 'Online',
      offline: 'Modo Offline',
      syncing: 'A sincronizar dados...',
      cloudConnected: 'Sincronizado com a Cloud',
      offlineModeActive: 'POS e Cache Local Ativos',
      offlineDesc: 'A operar em modo offline com cache local. Pode continuar a configurar pacotes e registar transações com segurança.',
      simulateToggle: 'Simular Modo Offline',
      autoSyncNote: 'A sincronização automática em segundo plano será retomada assim que a internet voltar.'
    },
    scrollGuide: {
      controllerTitle: 'Navegador de Página',
      scrollUp: 'Secção Anterior',
      scrollDown: 'Próxima Secção',
      toTop: 'Voltar ao Topo',
      toBottom: 'Fim da Página',
      pageScrolled: 'Progresso da Página',
      jumpTo: 'Ir para',
      guideLabel: 'Guia de Navegação',
      next: 'Seguinte'
    },
    globalSearch: {
      placeholder: 'Pesquisar módulos, ajuda, planos...',
      mobilePlaceholder: 'Pesquisar módulos, artigos de ajuda ou planos...',
      allTab: 'Todos',
      modulesTab: 'Módulos',
      helpTab: 'Ajuda & FAQ',
      pricingTab: 'Planos & Preços',
      popularTitle: 'Pesquisas Populares',
      quickShortcutsTitle: 'Atalhos Rápidos',
      noResults: 'Sem resultados exatos para',
      askAiBtn: 'Perguntar ao Assistente IA',
      moreNav: 'Mais',
      videoTestimonials: 'Histórias em Vídeo',
      resultsLabel: 'resultados'
    }
  },
  es: {
    common: {
      save: 'Guardar',
      cancel: 'Cancelar',
      close: 'Cerrar',
      search: 'Buscar',
      viewAll: 'Ver Todo',
      back: 'Volver',
      loading: 'Cargando...',
      free: 'Gratis',
      paid: 'De pago',
      bundled: 'Incluido',
      apply: 'Aplicar',
      selected: 'Seleccionado(s)',
      all: 'Todos',
      actions: 'Acciones',
      success: 'Éxito',
      error: 'Error',
      contactSales: 'Contactar Ventas',
      or: 'o'
    },
    nav: {
      bulkDiscounts: 'Descuentos por Volumen',
      marketplace: 'Mercado de Módulos',
      packageBuilder: 'Creador de Paquetes',
      compareTiers: 'Comparar Planes',
      calculator: 'Calculadora de Ahorro',
      stories: 'Historias de Éxito',
      multiBranch: 'Multi-sucursales',
      faqs: 'Preguntas Frecuentes',
      customQuote: 'Cotización Personalizada',
      pdfBrochure: 'Folleto en PDF',
      adminConsole: 'Consola de Administración',
      chatSales: 'Chat de Ventas en Vivo',
      scheduleDemo: 'Programar Demostración',
      specialBulkOfferMicro: 'Oferta Especial por Volumen Activa',
      topOfferText: 'Ahorre hasta un 40% al combinar varios módulos adicionales MsmeBooks.',
      selectCurrency: 'Seleccionar Moneda',
      selectLanguage: 'Idioma',
      selectedCount: 'Seleccionados',
      themeToggle: 'Alternar Tema',
      themeLight: 'Modo Claro',
      themeDark: 'Modo Oscuro',
      referProgram: 'Recomendar una Empresa & Ganar'
    },
    hero: {
      badge: 'Oferta Especial Oficial por Volumen',
      saveUpTo: 'Ahorre Hasta 40%',
      titlePart1: 'Potencie su empresa con más',
      titleHighlight: 'Módulos MsmeBooks',
      subtitle: 'Incorpore las herramientas que su negocio necesita, desbloquee nuevas funciones y ahorre más al activar varios módulos MsmeBooks juntos.',
      exploreModules: 'Explorar Módulos Adicionales',
      buildPackage: 'Crear Paquete a Medida',
      requestDemo: 'Solicitar Demostración',
      moreModules: 'Más Módulos',
      moreProductivity: 'Más Productividad',
      moreSavings: 'Más Ahorro',
      statAddonsVal: '400+',
      statAddonsLabel: 'Módulos Adicionales',
      statSavingsVal: 'Hasta 40%',
      statSavingsLabel: 'Ahorro por Paquete',
      statMarketsVal: '20+',
      statMarketsLabel: 'Mercados Africanos y Globales',
      statAppsVal: '250+',
      statAppsLabel: 'Aplicaciones Integradas',
      liveSynchronized: 'Sincronizado en Vivo',
      enterpriseMode: 'Modo Empresa',
      posGross: 'Ventas Totales POS Hoy',
      vsLastWeek: '↑ 18,4% frente a la semana anterior',
      stockCount: 'Inventario Multi-sucursal',
      warehousesInSync: '4 Almacenes sincronizados',
      activatedCapabilities: 'Funcionalidades Activas',
      modulesActive: '7 Módulos Activos'
    },
    bulkBanner: {
      badge: 'Estructura Escalonada de Descuentos',
      title: 'Cuanto Más Añade, Más Ahorra',
      subtitle: 'Active módulos de manera individual o combínelos para obtener descuentos automáticos por volumen en todas sus herramientas MsmeBooks.',
      currentTier: 'Su Nivel Actual',
      tier1Name: 'Impulso Inicial',
      tier2Name: 'Negocio en Crecimiento',
      tier3Name: 'Acelerador de Expansión',
      tier4Name: 'Potencia Empresarial',
      tier5Name: 'Suite Corporativa a Medida',
      tierRange: 'Módulos',
      discountLabel: 'De Descuento Sobre Tarifas Estándar',
      unlockBadge: 'Descuento por volumen automático',
      annualBonus: '+ 20% de ahorro adicional en facturación anual',
      bestValue: 'Mayor Rendimiento',
      enterpriseCustom: 'Solución Corporativa y Grupos'
    },
    selectorBar: {
      noModulesSelected: 'No hay módulos seleccionados aún.',
      clickToAdd: "Haga clic en '+ Añadir Módulo' en cualquier tarjeta para armar su paquete.",
      bundleTip: '¡Combinar 2 o más módulos activa ahorros automáticos inmediatos!',
      previewBrochure: 'Vista Previa de la Propuesta PDF',
      selectedModules: 'módulos seleccionados',
      activeDiscount: 'de descuento por volumen activo',
      annualSavings: 'Incluye 20% de descuento anual',
      monthlyBilling: 'Mensual',
      annualBilling: 'Anual (-20%)',
      clearSelection: 'Vaciar Carrito',
      proceedCheckout: 'Proceder al Pago',
      compareDock: 'Comparar Selección',
      totalPerPeriod: 'Total'
    },
    marketplace: {
      title: 'Mercado de Módulos MsmeBooks',
      subtitle: 'Explore más de 400 módulos empresariales adaptados para el comercio africano y global. Combine 2 o más para activar descuentos por volumen.',
      searchPlaceholder: 'Buscar por nombre, funcionalidad o palabra clave (ej. TPV, Nóminas, Impuestos, Inventario)...',
      filterButton: 'Filtrar Módulos',
      filtersTitle: 'Filtros del Mercado',
      tierFilterTitle: 'Nivel y Modelo de Precio',
      tierAll: 'Todos los Módulos (48)',
      tierCore: 'Módulos Base (Incluidos Gratis)',
      tierAddon: 'Módulos Adicionales de Pago',
      industryTitle: 'Sector Comercial',
      industryAll: 'Todos los Sectores',
      priceRangeTitle: 'Rango de Precio Mensual',
      priceAll: 'Cualquier Precio',
      popularityTitle: 'Popularidad y Estado',
      sortBy: 'Ordenar por:',
      sortPopular: 'Más Populares',
      sortPriceLow: 'Precio: Menor a Mayor',
      sortPriceHigh: 'Precio: Mayor a Menor',
      sortName: 'Alfabético (A-Z)',
      resetFilters: 'Restablecer Filtros',
      activeFiltersCount: 'Filtro(s) activo(s)',
      noModulesFound: 'No se encontraron módulos con los criterios seleccionados.',
      adjustFilters: 'Pruebe a modificar su búsqueda o restablecer los filtros activos.',
      bundledFreeBadge: 'INCLUIDO GRATIS',
      paidAddonBadge: 'MÓDULO DE PAGO',
      popularBadge: 'POPULAR',
      enterpriseBadge: 'EMPRESARIAL',
      inCartBadge: 'EN SU PAQUETE',
      addToBundle: '+ Añadir al Paquete',
      inBundleBtn: '✓ En el Paquete',
      viewDetailsBtn: 'Detalles y Requisitos',
      compareCheckbox: 'Comparar',
      bundledFreePrice: 'GRATIS',
      bundledInPlan: 'Incluido en el Plan Base',
      perMonth: '/mes',
      perYear: '/año',
      showingResults: 'Mostrando'
    },
    tierComparison: {
      badge: 'Transparencia de Planes',
      title: 'Comparar Planes Standard, Pro y Enterprise',
      subtitle: 'Conozca en detalle qué funciones están incluidas gratis en su plan base y cuáles pueden añadirse individualmente o mediante la oferta por volumen.',
      standard: 'Plan Standard',
      pro: 'Plan Profesional',
      enterprise: 'Plan Enterprise',
      standardDesc: 'Ideal para comercios minoristas, contables independientes y micropymes.',
      proDesc: 'Excelente para empresas en crecimiento con múltiples empleados, cajas y almacenes.',
      enterpriseDesc: 'Diseñado para cadenas multi-sucursal, fábricas y grupos corporativos.',
      coreFreeBundled: 'Incluido Gratis (0 XAF / 0 USD)',
      optionalAddon: 'Disponible como Módulo de Pago',
      notIncluded: 'No Disponible',
      choosePlan: 'Elegir Este Plan',
      featureHeader: 'Matriz de Capacidades Clave',
      posLanes: 'Cajas Registradoras y Terminales POS',
      offlineSync: 'Sincronización Fuera de Línea',
      branches: 'Sucursales y Depósitos Soportados',
      slaSupport: 'Soporte Prioritario y SLA Garantizado'
    },
    calculator: {
      badge: 'Simulación Financiera Interactiva',
      title: 'Calcule su Ahorro Exacto y Retorno de Inversión (ROI)',
      subtitle: 'Compruebe cuánto ahorra su empresa cada mes y año unificando sistemas aislados en MsmeBooks.',
      selectModulesLabel: 'Módulos en su Paquete',
      billingCycleLabel: 'Período de Facturación',
      estimatedSavings: 'Ahorro Total Estimado',
      annualBenefit: 'Valor Acumulado Anual',
      fragmentedCost: 'Coste Estimado de Competidores',
      msmeCost: 'Con Descuento por Volumen MsmeBooks',
      recalculate: 'Actualizar Simulación',
      savingsBadge: 'Ahorro Inmediato Activo'
    },
    packageBuilder: {
      badge: 'Configuración Asistida',
      title: 'Creador Interactivo de Paquetes a Medida',
      subtitle: 'Responda a unas breves preguntas sobre su operativa para recibir una recomendación optimizada por IA con descuentos por volumen.',
      businessType: 'Seleccione su Tipo de Negocio',
      staffCount: 'Número de Empleados / Cajeros',
      branchCount: 'Número de Puntos de Venta / Sucursales',
      warehouseCount: 'Almacenes / Naves de Stock',
      recommendedStack: 'Módulos Recomendados para Usted',
      applyAllRecommended: 'Añadir Todos los Recomendados al Carrito',
      totalPackageCost: 'Total del Paquete Recomendado',
      step1: '1. Perfil del Negocio',
      step2: '2. Escala Operativa',
      step3: '3. Recomendación Personalizada',
      visualPreviewTitle: 'Vista Previa Visual del Panel',
      visualPreviewSubtitle: 'Observe cómo su espacio de trabajo MsmeBooks se actualiza en tiempo real al activar módulos, sucursales y almacenes.',
      dashboardOverview: 'Resumen Central',
      activeWidgetsLabel: 'Widgets Activos',
      desktopLayout: 'Escritorio',
      compactLayout: 'Compacto',
      loadMarketplaceCart: 'Cargar Carrito',
      resetPreset: 'Restablecer',
      emptyPreviewTitle: 'Núcleo Cloud MsmeBooks Activo',
      emptyPreviewDesc: 'Active cualquier módulo arriba para previsualizar su widget en el diseño del panel.',
      industryAutoRecommendToggle: 'Recomendado según la Industria',
      industryAutoRecommendHint: 'Selecciona automáticamente los módulos relevantes al elegir su sector',
      industryAutoActive: 'Selección automática para',
      industryManualMode: 'Selección manual activa'
    },
    multiBranch: {
      badge: 'Escala Multi-Entidad',
      title: 'Arquitectura Multi-Sucursal y Multi-Empresa',
      subtitle: 'Administre múltiples tiendas, franquicias, farmacias o filiales con control centralizado y agilidad local independiente.',
      centralSync: 'Sincronización en la Nube en Tiempo Real',
      interBranchTransfer: 'Traslado de Mercancías entre Sucursales',
      branchAccounting: 'Pérdidas y Ganancias por Sucursal',
      cashierPermissions: 'Permisos y Control de Acceso por Cajero'
    },
    africaPricing: {
      badge: 'Cobertura Panafricana e Internacional',
      title: 'Opere en su Moneda Local Africana',
      subtitle: 'Pague con total comodidad en XAF, XOF, NGN, GHS, KES, ZAR, USD, EUR y GBP con integración directa en Paystack, Flutterwave y Dinero Móvil.',
      localCurrencies: 'Monedas Aceptadas',
      paymentMethods: 'Pasarelas de Pago Integradas',
      instantActivation: 'Activación Digital Inmediata',
      mobileMoney: 'Dinero Móvil y Pagos USSD',
      bankTransfer: 'Transferencias Bancarias Locales',
      cards: 'Tarjetas de Débito y Crédito'
    },
    stories: {
      badge: 'Casos Reales',
      title: 'Historias de Éxito de Clientes en África',
      subtitle: 'Vea cómo pymes y comercios en crecimiento reemplazaron herramientas aisladas con la suite integral MsmeBooks.',
      readCaseStudy: 'Leer Caso de Éxito',
      verifiedCustomer: 'Cliente Corporativo Verificado'
    },
    refer: {
      badge: 'Recompensas de Comunidad',
      title: 'Recomiende una Empresa y Gane Créditos',
      subtitle: 'Gane un 15% recurrente en créditos por cada pyme que refiera a MsmeBooks. Ayude a otros emprendedores mientras reduce sus propios costes de software.',
      yourReferralLink: 'Su Enlace Único de Referencia',
      copyLink: 'Copiar Enlace',
      copied: '¡Enlace copiado al portapapeles!',
      shareWhatsApp: 'Compartir en WhatsApp',
      totalEarned: 'Créditos Disponibles'
    },
    faqs: {
      badge: 'Claridad y Confianza',
      title: 'Preguntas Frecuentes (FAQ)',
      subtitle: 'Todo lo que necesita saber sobre la Oferta Especial por Volumen de MsmeBooks, facturación, seguridad y puesta en marcha.',
      haveMoreQuestions: '¿Tiene alguna consulta específica?',
      talkToSales: 'Hablar con un Asesor Corporativo',
      chatWhatsApp: 'Chatear con el Equipo de Ventas en WhatsApp'
    },
    modals: {
      checkout: {
        title: 'Completar Activación de Módulos',
        step1: '1. Revisar Paquete',
        step2: '2. Datos de la Empresa',
        step3: '3. Pago',
        couponPlaceholder: 'Código de Promoción / Referencia (ej. SCALEUP)',
        applyCoupon: 'Aplicar Código',
        subtotal: 'Subtotal Base',
        bulkDiscount: 'Descuento Especial por Volumen',
        grandTotal: 'Total a Pagar Hoy',
        placeOrder: 'Confirmar y Activar Módulos',
        securedBy: 'Protegido con cifrado bancario SSL de 256 bits',
        businessName: 'Nombre de la Empresa / Comercio',
        contactEmail: 'Correo Electrónico de Negocio',
        phoneNumber: 'Teléfono / WhatsApp'
      },
      quote: {
        title: 'Solicitar Cotización Empresarial Personalizada',
        subtitle: 'Para grandes cadenas minoristas, distribución multinacional o integraciones a medida.',
        fullName: 'Nombre Completo',
        companyName: 'Nombre de la Empresa',
        email: 'Correo Electrónico',
        phone: 'Teléfono / WhatsApp',
        branches: 'Número Estimado de Sucursales',
        notes: 'Requerimientos Adicionales / Software Actual',
        submit: 'Enviar Solicitud de Cotización',
        quoteSent: '¡Solicitud de Cotización Enviada con Éxito!'
      },
      demo: {
        title: 'Programar Demostración Personalizada',
        subtitle: 'Conéctese con un arquitecto de soluciones para un recorrido interactivo de 25 minutos con sus módulos seleccionados.',
        selectDate: 'Fecha y Hora Preferida',
        submitDemo: 'Reservar Sesión 1 a 1',
        demoBooked: '¡Demostración Confirmada!',
        name: 'Su Nombre',
        email: 'Correo de la Empresa'
      },
      brochure: {
        title: 'Descargar Folleto Ejecutivo en PDF',
        subtitle: 'Resumen completo de los módulos seleccionados, precios, descuentos y especificaciones técnicas para evaluación de directiva.',
        downloadBtn: 'Descargar Propuesta Oficial en PDF'
      },
      compare: {
        title: 'Matriz Comparativa de Módulos',
        subtitle: 'Compare lado a lado los módulos seleccionados en funcionalidades, categoría, requisitos técnicos y precios.',
        removeModule: 'Eliminar',
        emptyState: 'Seleccione 2 o 3 módulos del mercado para compararlos cara a cara.',
        categoryAndTier: 'Categoría y Nivel',
        pricingRow: 'Precios y Facturación',
        specsRow: 'Especificaciones Técnicas'
      },
      chat: {
        title: 'Atención Comercial MsmeBooks',
        online: 'En línea • Respuesta habitual en menos de 2 min',
        placeholder: 'Escriba su consulta o pregunta aquí...',
        quickQuestions: 'Preguntas Rápidas:',
        send: 'Enviar'
      }
    },
    categories: {
      accounting: {
        name: 'Contabilidad y Finanzas',
        description: 'Libro mayor, impuestos, cobros y pagos, flujo de caja, amortizaciones e informes multi-empresa.'
      },
      pos: {
        name: 'Punto de Venta y Comercio (TPV/POS)',
        description: 'Cobro rápido con código de barras, gestión de comandas, supermercados, tickets y fidelización.'
      },
      inventory: {
        name: 'Inventario y Almacén',
        description: 'Traspasos entre sucursales, control de lotes y caducidad, números de serie y pedidos automáticos.'
      },
      sales_crm: {
        name: 'Ventas y CRM',
        description: 'Gestión de clientes potenciales, embudos de venta, facturas proforma, presupuestos y comisiones.'
      },
      purchasing: {
        name: 'Compras y Proveedores',
        description: 'Solicitudes de compra, albaranes de entrega (GRN), portal de proveedores y comprobantes de pago.'
      },
      ecommerce: {
        name: 'Comercio Electrónico y Digital',
        description: 'Tienda en línea integrada, sincronización automática de catálogo, pasarelas de pago y envíos.'
      },
      operations: {
        name: 'Recursos Humanos y Operaciones',
        description: 'Control horario biométrico, gestión de vacaciones y ausencias, liquidación de gastos y proyectos.'
      },
      industry: {
        name: 'Soluciones Sectoriales Especializadas',
        description: 'Flujos de trabajo preconfigurados para Farmacias, Hoteles, Colegios, Construcción y Clínicas.'
      },
      marketing: {
        name: 'Marketing y Crecimiento',
        description: 'Campañas de email, redes sociales, automatización SMS/WhatsApp, eventos, encuestas y referidos.'
      },
      subscriptions: {
        name: 'Suscripciones y Alquileres',
        description: 'Facturación recurrente, alquiler de equipos, contratos de servicio SLA y pagos a plazos.'
      },
      helpdesk: {
        name: 'Soporte Técnico y Servicio en Campo',
        description: 'Tickets omnicanal, despacho de técnicos, chat en vivo, reservas en línea y gestión de garantías.'
      },
      documents: {
        name: 'Documentos y Productividad',
        description: 'Gestor documental (DMS), OCR con IA para facturas, firma electrónica, wiki interna y hojas BI.'
      },
      manufacturing_mrp: {
        name: 'Fabricación, Calidad y Mantenimiento',
        description: 'Centros de trabajo MRP, control de calidad, mantenimiento preventivo, PLM y puente IoT.'
      },
      hrm_talent: {
        name: 'RRHH, Talento y Desempeño',
        description: 'Selección de personal (ATS), evaluaciones de objetivos, formación LMS y cuadrantes de turnos.'
      },
      integrations_ai: {
        name: 'IA, Pagos y Extensiones Dev',
        description: 'Copiloto IA empresarial, API REST y Webhooks, diseñador de PDF y copias de seguridad auditadas.'
      },
      tax_compliance: {
        name: 'Cumplimiento Fiscal África y Global',
        description: 'Gestión fiscal gratuita (FIRS/IVA/WHT) y facturación electrónica ZATCA, FBR, NRS, KRA, GRA, SA y UE para PYMEs y Empresas.'
      },
      payment_gateways: {
        name: 'Pasarelas de Pago, Bancos y Dinero Móvil',
        description: 'Conectores de integración única para pasarelas africanas y globales, bancos locales y billeteras móviles.'
      },
      apps_integrations: {
        name: 'Integraciones de Aplicaciones',
        description: 'Automatiza flujos y conecta Zapier, n8n, Make, Jira, Asana, Trello, Pipedrive y pasarelas SMS.'
      },
      communication_messaging: {
        name: 'Comunicación, Mensajería, Calendarios y Redes Sociales',
        description: 'Chat de equipo, API WhatsApp Cloud, telefonía SMS, calendarios compartidos, videollamadas y redes sociales.'
      },
      security_access: {
        name: 'Seguridad y Control de Acceso',
        description: 'Inicios SSO, 2FA con Google Authenticator, protección reCAPTCHA, gestión de dispositivos y copias de seguridad.'
      },
      expert_support: {
        name: 'Soporte Experto',
        description: 'Tickets prioritarios 24/7 con SLA, gerente de éxito dedicado y consultoría de integraciones a medida.'
      }
    },
    footer: {
      tag: 'MsmeBooks es una plataforma integral de Contabilidad, TPV/POS, Inventario y Gestión Empresarial creada para micro, pequeñas y medianas empresas en África y en todo el mundo.',
      coreAddons: 'Módulos Principales',
      solutionsProof: 'Soluciones y Casos',
      africanHubs: 'Centros Regionales',
      rights: 'Todos los derechos reservados. Plataforma SaaS Registrada.',
      privacy: 'Política de Privacidad',
      terms: 'Términos de Servicio',
      sla: 'SLA y Seguridad'
    },
    connection: {
      online: 'En línea',
      offline: 'Modo sin conexión',
      syncing: 'Sincronizando datos...',
      cloudConnected: 'Sincronizado con la Nube',
      offlineModeActive: 'TPV y Caché Local Activos',
      offlineDesc: 'Operando en modo sin conexión con caché local. Puede continuar configurando paquetes y registrando pedidos con total normalidad.',
      simulateToggle: 'Simular Modo sin conexión',
      autoSyncNote: 'La sincronización automática en segundo plano se reanudará en cuanto se restablezca la conexión a internet.'
    },
    scrollGuide: {
      controllerTitle: 'Navegador de Página',
      scrollUp: 'Sección Anterior',
      scrollDown: 'Siguiente Sección',
      toTop: 'Volver al Inicio',
      toBottom: 'Ir al Final',
      pageScrolled: 'Progreso de Página',
      jumpTo: 'Ir a',
      guideLabel: 'Guía de la Página',
      next: 'Siguiente'
    },
    globalSearch: {
      placeholder: 'Buscar módulos, ayuda, planes...',
      mobilePlaceholder: 'Buscar módulos, artículos de ayuda o planes...',
      allTab: 'Todo',
      modulesTab: 'Módulos',
      helpTab: 'Ayuda y FAQ',
      pricingTab: 'Planes y Precios',
      popularTitle: 'Búsquedas Populares',
      quickShortcutsTitle: 'Accesos Rápidos',
      noResults: 'No se encontraron coincidencias para',
      askAiBtn: 'Preguntar al Asistente IA',
      moreNav: 'Más',
      videoTestimonials: 'Historias en Video',
      resultsLabel: 'resultados'
    }
  },
  ar: {
    common: {
      save: 'حفظ',
      cancel: 'إلغاء',
      close: 'إغلاق',
      search: 'بحث',
      viewAll: 'عرض الكل',
      back: 'رجوع',
      loading: 'جارٍ التحميل...',
      free: 'مجاني',
      paid: 'إضافة مدفوعة',
      bundled: 'مشمول مجاناً في الخطة',
      apply: 'تطبيق',
      selected: 'محدد',
      all: 'الكل',
      actions: 'إجراءات',
      success: 'تم بنجاح',
      error: 'خطأ',
      contactSales: 'تواصل مع المبيعات',
      or: 'أو'
    },
    nav: {
      bulkDiscounts: 'خصومات الباقات',
      marketplace: 'سوق الوحدات',
      packageBuilder: 'بناء الباقة',
      compareTiers: 'مقارنة الخطط',
      calculator: 'حاسبة التوفير',
      stories: 'قصص النجاح',
      multiBranch: 'تعدد الفروع',
      faqs: 'الأسئلة الشائعة',
      customQuote: 'طلب عرض سعر',
      pdfBrochure: 'كتيّب PDF',
      adminConsole: 'لوحة الإدارة',
      chatSales: 'استشارة المبيعات',
      scheduleDemo: 'حجز عرض حي',
      specialBulkOfferMicro: 'عرض الباقات الخاصة',
      topOfferText: 'عرض خاص للشركات: وفر حتى 40% على الباقات المتكاملة + تفعيل سحابي فوري',
      selectCurrency: 'اختر العملة',
      selectLanguage: 'اختر اللغة',
      selectedCount: 'محدد',
      themeToggle: 'تبديل المظهر',
      themeLight: 'نهاري',
      themeDark: 'ليلي',
      referProgram: 'برنامج الإحالة'
    },
    hero: {
      badge: 'عرض الباقات المجمعة — خصم حتى 40%',
      saveUpTo: 'وفر حتى 40%',
      titlePart1: 'تحكّم في كامل أعمالك عبر',
      titleHighlight: 'باقة وحدات مخصصة',
      subtitle: 'اختر ما تحتاجه فقط من المحاسبة، نقاط البيع، المخزون، الرواتب والامتثال الضريبي في منصة سحابية موحدة.',
      exploreModules: 'استكشف سوق الوحدات',
      buildPackage: 'أنشئ باقتك',
      requestDemo: 'اطلب عرضاً توضيحياً',
      moreModules: 'وحدات أكثر',
      moreProductivity: 'إنتاجية أعلى',
      moreSavings: 'توفير أكبر',
      statAddonsVal: '+400',
      statAddonsLabel: 'وحدة عمل متخصصة',
      statSavingsVal: '40%',
      statSavingsLabel: 'أقصى خصم للباقات',
      statMarketsVal: '54',
      statMarketsLabel: 'سوق أفريقي وعالمي',
      statAppsVal: '+250',
      statAppsLabel: 'تطبيق متكامل',
      liveSynchronized: 'مزامنة سحابية لحظية',
      enterpriseMode: 'وضع المؤسسات',
      posGross: 'إجمالي مبيعات اليوم',
      vsLastWeek: 'مقارنة بالأسبوع الماضي',
      stockCount: 'حالة المخزون',
      warehousesInSync: 'مستودعات متزامنة',
      activatedCapabilities: 'القدرات المفعلة',
      modulesActive: 'وحدة نشطة'
    },
    bulkBanner: {
      badge: 'خصومات حجم الباقات',
      title: 'كلما أضفت وحدات أكثر، انخفضت التكلفة أكثر',
      subtitle: 'يتم احتساب خصومات الباقات تلقائياً فور اختيار الوحدات دون الحاجة لأكواد ترويجية.',
      currentTier: 'مستواك الحالي',
      tier1Name: 'إضافة فردية',
      tier2Name: 'باقة الأعمال',
      tier3Name: 'توفير متقدم',
      tier4Name: 'أقصى خصم مجمع',
      tier5Name: 'نشر المؤسسات',
      tierRange: 'وحدات',
      discountLabel: 'خصم',
      unlockBadge: 'تفعيل فوري',
      annualBonus: '+20% توفير إضافي مع الفوترة السنوية',
      bestValue: 'أفضل قيمة',
      enterpriseCustom: 'تسعير مخصص'
    },
    selectorBar: {
      noModulesSelected: 'لم يتم اختيار وحدات إضافية بعد',
      clickToAdd: 'انقر على «إضافة للباقة» في أي وحدة بالأسفل لفتح خصم الباقات.',
      bundleTip: 'نصيحة: اختر وحدتين على الأقل لبدء خصم 15%، أو 6+ لخصم 25%.',
      previewBrochure: 'معاينة الكتيب',
      selectedModules: 'الوحدات المختارة',
      activeDiscount: 'الخصم المطبق',
      annualSavings: 'توفير الفوترة السنوية',
      monthlyBilling: 'شهري',
      annualBilling: 'سنوي (-20%)',
      clearSelection: 'مسح التحديد',
      proceedCheckout: 'إتمام الطلب الآن',
      compareDock: 'مقارنة المختار',
      totalPerPeriod: 'الإجمالي'
    },
    marketplace: {
      title: 'سوق وحدات الأعمال والربط',
      subtitle: 'اختر الوحدات المجانية الأساسية والإضافات الاحترافية التي تناسب حجم نشاطك التجاري.',
      searchPlaceholder: 'ابحث بالاسم أو الميزة أو القطاع (مثل: الفاتورة، المخزون، واتساب)...',
      filterButton: 'تصفية',
      filtersTitle: 'خيارات التصفية',
      tierFilterTitle: 'فئة الوحدة',
      tierAll: 'جميع الوحدات',
      tierCore: 'أساسية مجانية',
      tierAddon: 'إضافات مدفوعة',
      industryTitle: 'القطاع',
      industryAll: 'جميع القطاعات',
      priceRangeTitle: 'نطاق السعر',
      priceAll: 'كل الأسعار',
      popularityTitle: 'الأكثر طلباً',
      sortBy: 'ترتيب حسب',
      sortPopular: 'الأكثر شعبية',
      sortPriceLow: 'السعر: من الأقل',
      sortPriceHigh: 'السعر: من الأعلى',
      sortName: 'الاسم (أ-ي)',
      resetFilters: 'إعادة تعيين الفلاتر',
      activeFiltersCount: 'فلاتر نشطة',
      noModulesFound: 'لم يتم العثور على وحدات مطابقة',
      adjustFilters: 'جرّب تعديل كلمات البحث أو مسح الفلاتر المطبقة.',
      bundledFreeBadge: 'مشمول مجاناً',
      paidAddonBadge: 'إضافة مدفوعة',
      popularBadge: 'شائع',
      enterpriseBadge: 'للمؤسسات',
      inCartBadge: 'في باقتك',
      addToBundle: 'إضافة للباقة',
      inBundleBtn: 'مضاف للباقة',
      viewDetailsBtn: 'التفاصيل',
      compareCheckbox: 'مقارنة',
      bundledFreePrice: 'مجاني',
      bundledInPlan: 'مشمول بالخطة الأساسية',
      perMonth: '/شهر',
      perYear: '/سنة',
      showingResults: 'عرض النتائج'
    },
    tierComparison: {
      badge: 'قارن الباقات',
      title: 'اختر خطة التأسيس المناسبة لنمو أعمالك',
      subtitle: 'جميع الخطط تشمل الوحدات الأساسية المجانية، مع مرونة إضافة الوحدات المتخصصة في أي وقت.',
      standard: 'الأساسية',
      pro: 'الاحترافية للنمو',
      enterprise: 'المؤسسات المتعددة',
      standardDesc: 'للمشاريع الناشئة والمتاجر الفردية التي تحتاج محاسبة ونقطة بيع موثوقة.',
      proDesc: 'للشركات النامية متعددة الفروع مع مستودعات وموافقات إدارية.',
      enterpriseDesc: 'للمجموعات التجارية والمصانع متعددة الشركات والربط البرمجي الكامل.',
      coreFreeBundled: 'مشمول مجاناً',
      optionalAddon: 'إضافة اختيارية',
      notIncluded: 'غير مشمول',
      choosePlan: 'تحديد هذا المسار',
      featureHeader: 'الميزة / الوحدة',
      posLanes: 'أجهزة نقاط البيع',
      offlineSync: 'العمل دون إنترنت',
      branches: 'الفروع والمخازن',
      slaSupport: 'الدعم الفني واتفاقية SLA'
    },
    calculator: {
      badge: 'حاسبة العائد والتوفير',
      title: 'احسب توفير باقتك مقارنة بالأنظمة المتفرقة',
      subtitle: 'شاهد حجم التوفير السنوي عند دمج المحاسبة ونقاط البيع والرواتب في MsmeBooks.',
      selectModulesLabel: 'عدد الوحدات المفعلة',
      billingCycleLabel: 'دورة الفوترة',
      estimatedSavings: 'التوفير المقدر',
      annualBenefit: 'الوفورات السنوية المتوقعة',
      fragmentedCost: 'تكلفة الأنظمة المنفصلة',
      msmeCost: 'تكلفة باقة MsmeBooks',
      recalculate: 'تطبيق في المنشئ',
      savingsBadge: 'توفير مضمون'
    },
    packageBuilder: {
      badge: 'منشئ الباقة الذكي',
      title: 'صمّم هيكل أعمالك ومعاينة لوحة التحكم الحية',
      subtitle: 'اضبط عدد المستخدمين والفروع والمستودعات وحدد الوحدات لبناء عرض سعر رسمي فوري.',
      businessType: 'نوع النشاط التجاري',
      staffCount: 'المستخدمون',
      branchCount: 'الفروع',
      warehouseCount: 'المستودعات',
      recommendedStack: 'المجموعة المقترحة لقطاعك',
      applyAllRecommended: 'تطبيق الباقة المقترحة',
      totalPackageCost: 'إجمالي تكلفة الباقة',
      step1: '1. ملف النشاط',
      step2: '2. السعة والفروع',
      step3: '3. الوحدات المختارة',
      visualPreviewTitle: 'معاينة مساحة عمل MsmeBooks',
      visualPreviewSubtitle: 'محاكاة حية لأداء الوحدات المختارة في لوحة التحكم.',
      dashboardOverview: 'نظرة عامة',
      activeWidgetsLabel: 'الوحدات النشطة',
      desktopLayout: 'عرض سطح المكتب',
      compactLayout: 'عرض مضغوط',
      loadMarketplaceCart: 'تحميل من السوق',
      resetPreset: 'إعادة ضبط',
      emptyPreviewTitle: 'باقتك فارغة حالياً',
      emptyPreviewDesc: 'أضف وحدات من السوق أو فعّل الباقة التلقائية لمعاينة التغطية التشغيلية.',
      industryAutoRecommendToggle: 'اقتراح تلقائي حسب القطاع',
      industryAutoRecommendHint: 'تحديد أفضل الوحدات تلقائياً عند تغيير النشاط.',
      industryAutoActive: 'الاقتراح التلقائي نشط',
      industryManualMode: 'التحكم اليدوي'
    },
    multiBranch: {
      badge: 'تعدد الفروع والمستودعات',
      title: 'مراقبة مركزية لحظية لكل فروعك ومستودعاتك',
      subtitle: 'اعرف مبيعات كل كاشير وحركة المخزون بين المستودعات لحظياً حتى عند انقطاع الإنترنت.',
      centralSync: 'مزامنة مركزية لحظية',
      interBranchTransfer: 'تحويلات آمنة بين الفروع',
      branchAccounting: 'تقارير أرباح وخسائر لكل فرع',
      cashierPermissions: 'صلاحيات دقيقة للكاشير والمدراء'
    },
    africaPricing: {
      badge: 'تسعير مرن لأفريقيا والعالم',
      title: 'ادفع بعملتك المحلية وعبر بوابات الدفع المعتمدة',
      subtitle: 'دعم كامل للعملات المحلية ووسائل الدفع الإقليمية والعالمية مع تفعيل فوري.',
      localCurrencies: 'عملات محلية متعددة',
      paymentMethods: 'بوابات دفع إقليمية وعالمية',
      instantActivation: 'تفعيل سحابي فوري',
      mobileMoney: 'المحافظ الإلكترونية',
      bankTransfer: 'التحويل البنكي المباشر',
      cards: 'البطاقات البنكية العالمية'
    },
    stories: {
      badge: 'شهادات العملاء',
      title: 'تثق بنا آلاف الشركات في أفريقيا والشرق الأوسط',
      subtitle: 'اكتشف كيف ضاعفت المتاجر والصيدليات والمصانع كفاءتها مع MsmeBooks.',
      readCaseStudy: 'قراءة دراسة الحالة',
      verifiedCustomer: 'عميل موثق'
    },
    refer: {
      badge: 'شركاء النمو والإحالة',
      title: 'اربح عمولات متكررة عند ترشيح MsmeBooks',
      subtitle: 'شارك رابط الإحالة الخاص بك واحصل على مكافآت مع كل اشتراك باقة جديد.',
      yourReferralLink: 'رابط الإحالة الخاص بك',
      copyLink: 'نسخ الرابط',
      copied: 'تم النسخ!',
      shareWhatsApp: 'مشاركة عبر واتساب',
      totalEarned: 'إجمالي العمولات المكتسبة'
    },
    faqs: {
      badge: 'الأسئلة المتكررة',
      title: 'إجابات سريعة حول باقات MsmeBooks',
      subtitle: 'كل ما تحتاج معرفته حول الخصومات والتفعيل والدعم الفني.',
      haveMoreQuestions: 'هل لديك استفسار إضافي؟',
      talkToSales: 'تحدث مع مستشار المبيعات',
      chatWhatsApp: 'محادثة واتساب'
    },
    modals: {
      checkout: {
        title: 'إتمام الطلب الآمن',
        step1: 'بيانات النشاط',
        step2: 'مراجعة الباقة',
        step3: 'الدفع والتفعيل',
        couponPlaceholder: 'أدخل كود الخصم',
        applyCoupon: 'تطبيق الكود',
        subtotal: 'المجموع الفرعي',
        bulkDiscount: 'خصم الباقة المجمعة',
        grandTotal: 'الإجمالي النهائي',
        placeOrder: 'تأكيد وتفعيل الباقة',
        securedBy: 'دفع مشفر وآمن 256-bit',
        businessName: 'اسم الشركة / المتجر',
        contactEmail: 'البريد الإلكتروني الرسمي',
        phoneNumber: 'رقم الهاتف / واتساب'
      },
      quote: {
        title: 'طلب عرض سعر مخصص للمؤسسات',
        subtitle: 'احصل على تسعير رسمي مصمم لعدد فروعك ومتطلبات الربط الخاصة بك.',
        fullName: 'الاسم الكامل',
        companyName: 'اسم الشركة',
        email: 'البريد الإلكتروني',
        phone: 'رقم الجوال',
        branches: 'عدد الفروع',
        notes: 'ملاحظات ومتطلبات إضافية',
        submit: 'إرسال طلب العرض',
        quoteSent: 'تم إرسال طلبك بنجاح!'
      },
      demo: {
        title: 'حجز جلسة عرض مباشر مع خبير',
        subtitle: 'شاهد عرضاً عملياً حياً للوحدات التي اخترتها.',
        selectDate: 'اختر الموعد المناسب',
        submitDemo: 'تأكيد الموعد',
        demoBooked: 'تم حجز العرض بنجاح!',
        name: 'الاسم',
        email: 'البريد الإلكتروني'
      },
      brochure: {
        title: 'إنشاء كتيب وعرض السعر التنفيذي PDF',
        subtitle: 'ملف رسمي قابل للطباعة والمشاركة مع الإدارة المالية.',
        downloadBtn: 'تحميل الكتيب بصيغة PDF'
      },
      compare: {
        title: 'مقارنة الوحدات جنباً إلى جنب',
        subtitle: 'قارن المواصفات الفنية والميزات والأسعار قبل الإضافة لباقتك.',
        removeModule: 'إزالة من المقارنة',
        emptyState: 'اختر وحدتين على الأقل للمقارنة.',
        categoryAndTier: 'الفئة والمستوى',
        pricingRow: 'التسعير والخصم',
        specsRow: 'المواصفات الفنية'
      },
      chat: {
        title: 'مستشار مبيعات MsmeBooks الذكي',
        online: 'متصل الآن',
        placeholder: 'اسأل عن أي وحدة أو اطلب ترشيح باقة...',
        quickQuestions: 'أسئلة سريعة',
        send: 'إرسال'
      }
    },
    categories: {
      accounting: {
        name: 'المحاسبة والمالية',
        description: 'دفتر الأستاذ العام، الذمم الدائنة والمدينة، التدفقات النقدية، الأصول والتقارير المالية.'
      },
      pos: {
        name: 'نقاط البيع والتجزئة',
        description: 'كاشير سريع بالباركود، طاولات المطاعم، السوبرماركت، الصيدليات والولاء.'
      },
      inventory: {
        name: 'المخزون والمستودعات',
        description: 'تحويلات المخزون بين الفروع، تتبع الدفعات والصلاحية، الأرقام التسلسلية وإعادة الطلب.'
      },
      sales_crm: {
        name: 'المبيعات وإدارة العملاء CRM',
        description: 'العملاء المحتملون، مسار الصفقات، عروض الأسعار والفواتير المبدئية والعمولات.'
      },
      purchasing: {
        name: 'المشتريات والموردون',
        description: 'طلبات الشراء، أذون الاستلام GRN، بوابة الموردين ومطابقة الفواتير.'
      },
      ecommerce: {
        name: 'التجارة الإلكترونية والرقمية',
        description: 'متجر إلكتروني متكامل، مزامنة المخزون اللحظية، المدفوعات والشحن.'
      },
      operations: {
        name: 'الموارد البشرية والعمليات',
        description: 'الحضور بالبصمة، الإجازات، مصاريف الموظفين، المهام وسير الموافقات.'
      },
      industry: {
        name: 'حلول القطاعات المتخصصة',
        description: 'أنظمة مهيأة مسبقاً للصيدليات، الفنادق، المدارس، المقاولات، المطاعم وغيرها.'
      },
      marketing: {
        name: 'التسويق والنمو',
        description: 'حملات البريد، جدولة الشبكات الاجتماعية، رسائل SMS وواتساب وبرامج الولاء.'
      },
      subscriptions: {
        name: 'الاشتراكات والتأجير',
        description: 'الفوترة الدورية، تأجير المعدات والأصول، العقود، الدفعات والتقسيط.'
      },
      helpdesk: {
        name: 'الدعم الفني والخدمة الميدانية',
        description: 'تذاكر الدعم متعددة القنوات، توجيه الفنيين، الدردشة الحية والضمان.'
      },
      documents: {
        name: 'المستندات والإنتاجية',
        description: 'أرشفة الوثائق، قراءة الفواتير بالذكاء الاصطناعي OCR، التوقيع الرقمي والويكي.'
      },
      manufacturing_mrp: {
        name: 'التصنيع والجودة والصيانة',
        description: 'مراكز العمل MRP، نقاط فحص الجودة، الصيانة الوقائية وربط IoT.'
      },
      hrm_talent: {
        name: 'المواهب والأداء الوظيفي',
        description: 'التوظيف ATS، تقييمات الأداء، التدريب الإلكتروني وجداول المناوبات.'
      },
      integrations_ai: {
        name: 'الذكاء الاصطناعي وأدوات المطورين',
        description: 'مساعد الأعمال الذكي، بوابة REST API وWebhooks ومصمم تقارير PDF.'
      },
      tax_compliance: {
        name: 'الامتثال الضريبي والفوترة الإلكترونية',
        description: 'إدارة الضرائب المجانية والفوترة الإلكترونية ZATCA وFBR وNRS وKRA وEU.'
      },
      payment_gateways: {
        name: 'بوابات الدفع والبنوك والمحافظ',
        description: 'تكامل فوري لمرة واحدة مع بوابات الدفع الإقليمية والعالمية والبنوك.'
      },
      apps_integrations: {
        name: 'ربط التطبيقات والأتمتة',
        description: 'أتمتة العمليات والربط مع Zapier وn8n وMake وJira وHubSpot وبوابات SMS.'
      },
      communication_messaging: {
        name: 'الاتصالات، الرسائل، التقويم والتواصل الاجتماعي',
        description: 'دردشة الفرق، واتساب Cloud API، الرسائل والاتصالات السحابية، التقاويم واجتماعات الفيديو.'
      },
      security_access: {
        name: 'الأمان والتحكم في الوصول',
        description: 'تسجيل الدخول الموحد SSO، المصادقة الثنائية 2FA، حماية reCAPTCHA، إدارة الأجهزة والنسخ الاحتياطي.'
      },
      expert_support: {
        name: 'الدعم المتخصص والخدمات الاستشارية',
        description: 'تذاكر أولوية على مدار الساعة 24/7، مدير نجاح عملاء مخصص واستشارات التكامل البرمجي.'
      }
    },
    footer: {
      tag: 'MsmeBooks منصة سحابية متكاملة للمحاسبة، نقاط البيع، المخزون وإدارة الأعمال للشركات الصغيرة والمتوسطة في أفريقيا والعالم.',
      coreAddons: 'الوحدات الأساسية',
      solutionsProof: 'الحلول والتجارب',
      africanHubs: 'المراكز الإقليمية',
      rights: 'جميع الحقوق محفوظة لمنصة MsmeBooks السحابية.',
      privacy: 'سياسة الخصوصية',
      terms: 'شروط الخدمة',
      sla: 'الأمان ومستوى الخدمة'
    },
    connection: {
      online: 'متصل',
      offline: 'وضع عدم الاتصال',
      syncing: 'جارٍ المزامنة...',
      cloudConnected: 'متصل بالمزامنة السحابية',
      offlineModeActive: 'وضع الكاشير والذاكرة المحلية نشط',
      offlineDesc: 'تعمل الآن دون إنترنت مع حفظ تلقائي في الذاكرة المحلية وسيتم رفع البيانات فور عودة الاتصال.',
      simulateToggle: 'محاكاة وضع عدم الاتصال',
      autoSyncNote: 'ستُستأنف المزامنة التلقائية في الخلفية فور عودة الاتصال بالإنترنت.'
    },
    scrollGuide: {
      controllerTitle: 'متصفح الصفحة',
      scrollUp: 'القسم السابق',
      scrollDown: 'القسم التالي',
      toTop: 'العودة للأعلى',
      toBottom: 'الانتقال للأسفل',
      pageScrolled: 'نسبة التصفح',
      jumpTo: 'الانتقال إلى',
      guideLabel: 'دليل الصفحة',
      next: 'التالي'
    },
    globalSearch: {
      placeholder: 'ابحث عن الوحدات، المساعدة، الخطط...',
      mobilePlaceholder: 'ابحث عن الوحدات أو الأسئلة أو الأسعار...',
      allTab: 'الكل',
      modulesTab: 'الوحدات',
      helpTab: 'المساعدة والأسئلة',
      pricingTab: 'الخطط والأسعار',
      popularTitle: 'عمليات البحث الشائعة',
      quickShortcutsTitle: 'روابط سريعة',
      noResults: 'لم يتم العثور على نتائج لـ',
      askAiBtn: 'اسأل المساعد الذكي',
      moreNav: 'المزيد',
      videoTestimonials: 'قصص بالفيديو',
      resultsLabel: 'نتيجة'
    }
  }
};
