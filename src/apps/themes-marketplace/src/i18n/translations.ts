import { LanguageCode } from "../types/marketplace";

export interface MarketplaceTranslations {
  nav: {
    announcementNew: string;
    announcementText: string;
    becomeVendor: string;
    admin: string;
    docsSupport: string;
    searchPlaceholder: string;
    searchBtn: string;
    aiFinder: string;
    studio: string;
    bundleBuilder: string;
    allMarketplace: string;
    websiteThemes: string;
    ecommercePos: string;
    bookingHospitality: string;
    businessVat: string;
    digitalAssets: string;
    freeTemplates: string;
    onlineLabel: string;
    offlineLabel: string;
    offlineHint: string;
    darkModeLabel: string;
    lightModeLabel: string;
  };
  hero: {
    badge: string;
    badgeSub: string;
    headlineStart: string;
    headlineAccent: string;
    subtitle: string;
    searchPlaceholder: string;
    searchBtn: string;
    popularLabel: string;
    exploreBtn: string;
    browseFreeBtn: string;
    previewDemo: string;
    details: string;
    val1Title: string;
    val1Desc: string;
    val2Title: string;
    val2Desc: string;
    val3Title: string;
    val3Desc: string;
    val4Title: string;
    val4Desc: string;
    recommendedTitle: string;
    recommendedSubtitle: string;
    recommendedIndustryPrefix: string;
    recommendedCategoryPrefix: string;
    recommendedTagPrefix: string;
    recommendedPopularPrefix: string;
    recommendedPreviewBtn: string;
    recommendedQuickBuyBtn: string;
    recommendedInstallFreeBtn: string;
    spotlightEyebrow: string;
    spotlightTitle: string;
    spotlightSubtitle: string;
    spotlightViewProfileLink: string;
    spotlightFeaturedTemplates: string;
  };
  filters: {
    allPrices: string;
    freeOnly: string;
    premium: string;
    onSale: string;
    reset: string;
    showing: string;
    templatesWord: string;
    sortPopular: string;
    sortLatest: string;
    sortRating: string;
    sortDownloads: string;
    sortPriceLow: string;
    sortPriceHigh: string;
    filterByModule: string;
    filterByTag: string;
    catalogHeadingAll: string;
    catalogSubheading: string;
    noResultsTitle: string;
    noResultsDesc: string;
    resetAllFilters: string;
    showingRange: string;
    ofWord: string;
    viewMoreBtn: string;
    previousPage: string;
    nextPage: string;
    autoLoadLabel: string;
    autoLoadingText: string;
    perPageLabel: string;
    allTemplatesShown: string;
  };
  card: {
    freeBadge: string;
    premiumBadge: string;
    bestSeller: string;
    staffPick: string;
    livePreview: string;
    fullDemo: string;
    specs: string;
    installDirect: string;
    addToCart: string;
    inCart: string;
    quickBuy: string;
    freeLabel: string;
    officialFreeLicense: string;
    standardCommercial: string;
    installs: string;
    openLivePage: string;
    quickView: string;
    themeCostLabel: string;
    implementationFeeLabel: string;
    includeSetupBtn: string;
    connectBackOffice: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    browseTemplates: string;
    bundleSelectHint: string;
    openBundleBuilder: string;
    promoPlaceholder: string;
    apply: string;
    subtotal: string;
    bundleDiscount: string;
    promoDiscount: string;
    vatTax: string;
    estimatedTotal: string;
    proceedCheckout: string;
  };
  checkout: {
    title: string;
    subtitle: string;
    orderSummary: string;
    bundleSummaryTitle: string;
    bundleTierLabel: string;
    bundleSavingsLabel: string;
    quickBuyBadge: string;
    totalDue: string;
    step1Title: string;
    step2Title: string;
    selectGatewayBtn: string;
    authorizeBtn: string;
  };
  dashboard: {
    title: string;
    verifiedBuyer: string;
    tabPurchases: string;
    tabLicenses: string;
    tabInvoices: string;
    tabWorkspaces: string;
    tabWishlist: string;
    sortByLabel: string;
    sortRecentlyAdded: string;
    sortVendorName: string;
    sortMostUsed: string;
    downloadPdf: string;
    viewReceipt: string;
  };
  scroll: {
    scrollUp: string;
    scrollDown: string;
  };
}

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  label: string;
  nativeName: string;
  flag: string;
}> = [
  { code: "en", label: "EN", nativeName: "English", flag: "🇬🇧" },
  { code: "fr", label: "FR", nativeName: "Français", flag: "🇫🇷" },
  { code: "pt", label: "PT", nativeName: "Português", flag: "🇵🇹" },
  { code: "es", label: "ES", nativeName: "Español", flag: "🇪🇸" },
];

export const TRANSLATIONS: Record<LanguageCode, MarketplaceTranslations> = {
  en: {
    nav: {
      announcementNew: "NEW",
      announcementText:
        "Integrated with MsmeBooks Accounting & POS ecosystem • Direct 1-Click Installation",
      becomeVendor: "Become a Vendor",
      admin: "Admin",
      docsSupport: "Docs & Support",
      searchPlaceholder: "Search themes, POS templates, industries, tags...",
      searchBtn: "Search",
      aiFinder: "AI Finder",
      studio: "Studio",
      bundleBuilder: "Bundles",
      allMarketplace: "All Marketplace",
      websiteThemes: "Website Themes",
      ecommercePos: "Ecommerce & POS",
      bookingHospitality: "Booking & Hospitality",
      businessVat: "Business & VAT Invoicing",
      digitalAssets: "Digital Assets & UI Kits",
      freeTemplates: "100% Free Templates",
      onlineLabel: "Online",
      offlineLabel: "Offline Mode",
      offlineHint: "Offline mode active — cached catalog browsing enabled",
      darkModeLabel: "Dark theme",
      lightModeLabel: "Light theme",
    },
    hero: {
      badge: "The Official MsmeBooks Ecosystem Marketplace",
      badgeSub: "Zero Duplicate Gateways • Direct 1-Click Store Deployment",
      headlineStart: "Build Your Business Website.",
      headlineAccent: "Bring Your Ideas to Life.",
      subtitle:
        "Discover professional website themes, e-commerce storefronts, and business templates engineered specifically to scale your business with MsmeBooks Accounting, POS, Inventory, Business Management and Industry specific Tools and Application.",
      searchPlaceholder:
        "Search themes, templates, industries and tags (e.g. SaaS, Tax-Compliant)...",
      searchBtn: "Search",
      popularLabel: "Popular:",
      exploreBtn: "Explore All Templates",
      browseFreeBtn: "Browse Free Templates",
      previewDemo: "Preview Demo",
      details: "Details",
      val1Title: "1-Click MsmeBooks Install",
      val1Desc: "Deploy directly into your active workspace",
      val2Title: "African & Global Payments",
      val2Desc: "Paystack, M-Pesa, Ozow, Fawry & Stripe",
      val3Title: "Live POS & Ledger Sync",
      val3Desc: "Zero stock discrepancy or duplicate entry",
      val4Title: "Free & Verified Themes",
      val4Desc: "Official compliance for VAT, eTIMS & SARS",
      recommendedTitle: "Recommended for You",
      recommendedSubtitle:
        "Tailored to your previously purchased categories and business industries",
      recommendedIndustryPrefix: "Matches your industry:",
      recommendedCategoryPrefix: "Similar category:",
      recommendedTagPrefix: "Related feature:",
      recommendedPopularPrefix: "Top rated in:",
      recommendedPreviewBtn: "Demo",
      recommendedQuickBuyBtn: "Quick Buy",
      recommendedInstallFreeBtn: "Connect Free",
      spotlightEyebrow: "Vendor Spotlight",
      spotlightTitle: "Top-Rated Ecosystem Author",
      spotlightSubtitle:
        "Recognized for verified template performance, fast support SLA, and native MsmeBooks sync",
      spotlightViewProfileLink: "View Full Vendor Profile",
      spotlightFeaturedTemplates: "Featured Templates by Author",
    },
    filters: {
      allPrices: "All Prices",
      freeOnly: "Free Only",
      premium: "Premium",
      onSale: "On Sale",
      reset: "Reset",
      showing: "Showing",
      templatesWord: "templates",
      sortPopular: "Most Popular",
      sortLatest: "Newest Arrivals",
      sortRating: "Highest Rated",
      sortDownloads: "Most Downloaded",
      sortPriceLow: "Price: Low to High",
      sortPriceHigh: "Price: High to Low",
      filterByModule: "Filter by MsmeBooks Module:",
      filterByTag: "Discover by Tag:",
      catalogHeadingAll: "All Verified Marketplace Templates",
      catalogSubheading:
        "Showing verified digital products with direct MsmeBooks ledger integration.",
      noResultsTitle: "No templates match your exact filters",
      noResultsDesc:
        "Try clearing some module checkboxes, tags, or selecting a broader category.",
      resetAllFilters: "Reset All Search Filters",
      showingRange: "Showing",
      ofWord: "of",
      viewMoreBtn: "View More",
      previousPage: "Prev",
      nextPage: "Next",
      autoLoadLabel: "Auto-load on scroll",
      autoLoadingText: "Loading next page of templates...",
      perPageLabel: "Per page:",
      allTemplatesShown: "All matching templates displayed",
    },
    card: {
      freeBadge: "100% Free",
      premiumBadge: "Premium",
      bestSeller: "Best Seller",
      staffPick: "Staff Pick",
      livePreview: "Live Preview",
      fullDemo: "Full Demo",
      specs: "Specs",
      installDirect: "Connect Free",
      addToCart: "Add to Cart",
      inCart: "In Cart",
      quickBuy: "Quick Buy",
      freeLabel: "Free",
      officialFreeLicense: "MsmeBooks Back Office Sync",
      standardCommercial: "Standard Commercial",
      installs: "installs",
      openLivePage: "Open Live Page",
      quickView: "Quick View",
      themeCostLabel: "Theme Cost",
      implementationFeeLabel: "Implementation",
      includeSetupBtn: "Book Setup",
      connectBackOffice: "Connect Free with MsmeBooks Back Office Tools",
    },
    cart: {
      title: "Your Shopping Cart",
      emptyTitle: "Your cart is empty",
      emptyDesc:
        "Explore our verified marketplace themes, POS designs, and tax invoice templates to get started.",
      browseTemplates: "Browse Templates",
      bundleSelectHint:
        "Select 2+ paid items for 10% off or 3+ items for 20% Bundle Savings",
      openBundleBuilder: "Bundle Builder (Save up to 20%)",
      promoPlaceholder: "Promo code (e.g. MSMEPROMO20)",
      apply: "Apply",
      subtotal: "Subtotal",
      bundleDiscount: "Bundle Discount",
      promoDiscount: "Promo Discount",
      vatTax: "Regional VAT / Sales Tax",
      estimatedTotal: "Estimated Total",
      proceedCheckout: "Proceed to Secure Checkout",
    },
    checkout: {
      title: "MsmeBooks Verified Secure Checkout",
      subtitle: "Reusing MsmeBooks deployed payment gateway integrations",
      orderSummary: "Order Summary",
      bundleSummaryTitle: "Bundle Summary",
      bundleTierLabel: "Bundle Tier Applied",
      bundleSavingsLabel: "Total Bundle Savings",
      quickBuyBadge: "Express Quick Buy",
      totalDue: "Total Due",
      step1Title: "1. Customer Account & MsmeBooks Workspace",
      step2Title: "2. Payment Region",
      selectGatewayBtn: "Select Regional Payment Gateway",
      authorizeBtn: "Authorize Payment",
    },
    dashboard: {
      title: "Customer Account Dashboard",
      verifiedBuyer: "Verified Buyer",
      tabPurchases: "My Purchases & Downloads",
      tabLicenses: "Active Licenses",
      tabInvoices: "Invoices & Tax Receipts",
      tabWorkspaces: "Connected Workspaces",
      tabWishlist: "My Wishlist",
      sortByLabel: "Sort by:",
      sortRecentlyAdded: "Recently Added",
      sortVendorName: "Vendor Name",
      sortMostUsed: "Most Used",
      downloadPdf: "Download PDF",
      viewReceipt: "View Receipt",
    },
    scroll: {
      scrollUp: "Scroll up",
      scrollDown: "Scroll down",
    },
  },
  fr: {
    nav: {
      announcementNew: "NOUVEAU",
      announcementText:
        "Intégré à l’écosystème MsmeBooks Comptabilité & PDV • Installation en 1 clic",
      becomeVendor: "Devenir Vendeur",
      admin: "Admin",
      docsSupport: "Docs & Support",
      searchPlaceholder: "Rechercher thèmes, modèles PDV, secteurs, tags...",
      searchBtn: "Rechercher",
      aiFinder: "Assistant IA",
      studio: "Studio",
      bundleBuilder: "Packs",
      allMarketplace: "Toute la Place de Marché",
      websiteThemes: "Thèmes Web",
      ecommercePos: "E-commerce & PDV",
      bookingHospitality: "Réservation & Hôtellerie",
      businessVat: "Facturation TVA & Entreprise",
      digitalAssets: "Ressources UI & Figma",
      freeTemplates: "Modèles 100% Gratuits",
      onlineLabel: "En ligne",
      offlineLabel: "Mode Hors Ligne",
      offlineHint: "Mode hors ligne actif — navigation en cache disponible",
      darkModeLabel: "Mode sombre",
      lightModeLabel: "Mode clair",
    },
    hero: {
      badge: "Place de Marché Officielle MsmeBooks",
      badgeSub: "Zéro Passerelle Dupliquée • Déploiement Direct en 1 Clic",
      headlineStart: "Créez Votre Site Professionnel.",
      headlineAccent: "Donnez Vie à Vos Idées.",
      subtitle:
        "Découvrez des thèmes web professionnels, boutiques e-commerce et modèles conçus pour développer votre entreprise avec MsmeBooks Comptabilité, PDV et Stock.",
      searchPlaceholder:
        "Rechercher thèmes, modèles, secteurs ou tags (ex: SaaS, Tax-Compliant)...",
      searchBtn: "Rechercher",
      popularLabel: "Populaire :",
      exploreBtn: "Explorer Tous les Modèles",
      browseFreeBtn: "Voir Modèles Gratuits",
      previewDemo: "Voir Démo",
      details: "Détails",
      val1Title: "Installation en 1 Clic",
      val1Desc: "Déployez directement dans votre espace actif",
      val2Title: "Paiements Africains & Mondiaux",
      val2Desc: "Paystack, M-Pesa, Ozow, Fawry & Stripe",
      val3Title: "Synchro PDV & Grand Livre",
      val3Desc: "Zéro écart de stock ni double saisie",
      val4Title: "Thèmes Gratuits & Vérifiés",
      val4Desc: "Conformité officielle TVA, eTIMS & SARS",
      recommendedTitle: "Recommandé pour Vous",
      recommendedSubtitle:
        "Sélectionné selon vos catégories et secteurs d’activité déjà achetés",
      recommendedIndustryPrefix: "Secteur compatible :",
      recommendedCategoryPrefix: "Catégorie similaire :",
      recommendedTagPrefix: "Fonctionnalité liée :",
      recommendedPopularPrefix: "Mieux noté en :",
      recommendedPreviewBtn: "Démo",
      recommendedQuickBuyBtn: "Achat Rapide",
      recommendedInstallFreeBtn: "Connecter Gratuit",
      spotlightEyebrow: "Vendeur en Vedette",
      spotlightTitle: "Auteur le Mieux Noté",
      spotlightSubtitle:
        "Reconnu pour la qualité du code, un support rapide et la synchro native MsmeBooks",
      spotlightViewProfileLink: "Voir le Profil Complet du Vendeur",
      spotlightFeaturedTemplates: "Modèles en Vedette de l’Auteur",
    },
    filters: {
      allPrices: "Tous Prix",
      freeOnly: "Gratuits",
      premium: "Premium",
      onSale: "En Promo",
      reset: "Réinitialiser",
      showing: "Affichage de",
      templatesWord: "modèles",
      sortPopular: "Plus Populaires",
      sortLatest: "Nouveautés",
      sortRating: "Mieux Notés",
      sortDownloads: "Plus Téléchargés",
      sortPriceLow: "Prix : Croissant",
      sortPriceHigh: "Prix : Décroissant",
      filterByModule: "Filtrer par Module MsmeBooks :",
      filterByTag: "Découvrir par Tag :",
      catalogHeadingAll: "Tous les Modèles Vérifiés",
      catalogSubheading:
        "Produits numériques vérifiés avec intégration directe MsmeBooks.",
      noResultsTitle: "Aucun modèle ne correspond à vos filtres",
      noResultsDesc:
        "Essayez de désélectionner certains modules ou tags pour élargir votre recherche.",
      resetAllFilters: "Réinitialiser Tous les Filtres",
      showingRange: "Affichage",
      ofWord: "sur",
      viewMoreBtn: "Voir Plus",
      previousPage: "Préc.",
      nextPage: "Suiv.",
      autoLoadLabel: "Chargement auto au défilement",
      autoLoadingText: "Chargement de la page suivante...",
      perPageLabel: "Par page :",
      allTemplatesShown: "Tous les modèles correspondants sont affichés",
    },
    card: {
      freeBadge: "100% Gratuit",
      premiumBadge: "Premium",
      bestSeller: "Meilleure Vente",
      staffPick: "Choix Équipe",
      livePreview: "Aperçu Live",
      fullDemo: "Démo Complète",
      specs: "Détails",
      installDirect: "Connecter Gratuit",
      addToCart: "Ajouter au Panier",
      inCart: "Dans le Panier",
      quickBuy: "Achat Rapide",
      freeLabel: "Gratuit",
      officialFreeLicense: "Synchro Back-Office MsmeBooks",
      standardCommercial: "Licence Commerciale",
      installs: "installations",
      openLivePage: "Ouvrir Page Live",
      quickView: "Aperçu Rapide",
      themeCostLabel: "Coût Thème",
      implementationFeeLabel: "Implémentation",
      includeSetupBtn: "Réserver Config",
      connectBackOffice:
        "Connecter Gratuitement aux Outils Back-Office MsmeBooks",
    },
    cart: {
      title: "Votre Panier",
      emptyTitle: "Votre panier est vide",
      emptyDesc:
        "Explorez nos thèmes vérifiés, modèles PDV et factures fiscales pour commencer.",
      browseTemplates: "Parcourir les Modèles",
      bundleSelectHint:
        "Sélectionnez 2+ articles (-10%) ou 3+ articles (-20% Pack)",
      openBundleBuilder: "Créateur de Pack (-20%)",
      promoPlaceholder: "Code promo (ex: MSMEPROMO20)",
      apply: "Appliquer",
      subtotal: "Sous-total",
      bundleDiscount: "Remise Pack",
      promoDiscount: "Remise Promo",
      vatTax: "TVA / Taxe Régionale",
      estimatedTotal: "Total Estimé",
      proceedCheckout: "Passer au Paiement Sécurisé",
    },
    checkout: {
      title: "Paiement Sécurisé Vérifié MsmeBooks",
      subtitle: "Réutilisation des passerelles de paiement déployées MsmeBooks",
      orderSummary: "Résumé de Commande",
      bundleSummaryTitle: "Résumé du Pack",
      bundleTierLabel: "Palier Pack Appliqué",
      bundleSavingsLabel: "Économies Totales du Pack",
      quickBuyBadge: "Achat Rapide Express",
      totalDue: "Total à Payer",
      step1Title: "1. Compte Client & Espace MsmeBooks",
      step2Title: "2. Région de Paiement",
      selectGatewayBtn: "Choisir la Passerelle Régionale",
      authorizeBtn: "Autoriser le Paiement",
    },
    dashboard: {
      title: "Tableau de Bord Client",
      verifiedBuyer: "Acheteur Vérifié",
      tabPurchases: "Achats & Téléchargements",
      tabLicenses: "Licences Actives",
      tabInvoices: "Factures & Reçus Fiscaux",
      tabWorkspaces: "Espaces Connectés",
      tabWishlist: "Ma Liste d’Envies",
      sortByLabel: "Trier par :",
      sortRecentlyAdded: "Ajoutés Récemment",
      sortVendorName: "Nom du Vendeur",
      sortMostUsed: "Plus Utilisés",
      downloadPdf: "Télécharger PDF",
      viewReceipt: "Voir Reçu",
    },
    scroll: {
      scrollUp: "Défiler vers le haut",
      scrollDown: "Défiler vers le bas",
    },
  },
  pt: {
    nav: {
      announcementNew: "NOVO",
      announcementText:
        "Integrado com o ecossistema MsmeBooks Contabilidade & POS • Instalação em 1 Clique",
      becomeVendor: "Seja Vendedor",
      admin: "Admin",
      docsSupport: "Docs e Suporte",
      searchPlaceholder: "Pesquisar temas, modelos POS, indústrias, tags...",
      searchBtn: "Pesquisar",
      aiFinder: "Assistente IA",
      studio: "Estúdio",
      bundleBuilder: "Pacotes",
      allMarketplace: "Todo o Marketplace",
      websiteThemes: "Temas Web",
      ecommercePos: "E-commerce e POS",
      bookingHospitality: "Reservas e Hotelaria",
      businessVat: "Faturação IVA e Negócios",
      digitalAssets: "Ativos Digitais e UI Kits",
      freeTemplates: "Modelos 100% Grátis",
      onlineLabel: "Online",
      offlineLabel: "Modo Offline",
      offlineHint: "Modo offline ativo — navegação em cache disponível",
      darkModeLabel: "Tema escuro",
      lightModeLabel: "Tema claro",
    },
    hero: {
      badge: "Marketplace Oficial do Ecossistema MsmeBooks",
      badgeSub: "Zero Gateways Duplicados • Implantação Direta em 1 Clique",
      headlineStart: "Crie o Site da Sua Empresa.",
      headlineAccent: "Dê Vida às Suas Ideias.",
      subtitle:
        "Descubra temas profissionais, lojas virtuais e modelos empresariais feitos para escalar seu negócio com MsmeBooks Contabilidade, POS e Estoque.",
      searchPlaceholder:
        "Pesquisar temas, modelos, indústrias ou tags (ex: SaaS, Mobile-First)...",
      searchBtn: "Pesquisar",
      popularLabel: "Populares:",
      exploreBtn: "Explorar Todos os Modelos",
      browseFreeBtn: "Ver Modelos Grátis",
      previewDemo: "Ver Demo",
      details: "Detalhes",
      val1Title: "Instalação em 1 Clique",
      val1Desc: "Implante direto no seu workspace ativo",
      val2Title: "Pagamentos Africanos e Globais",
      val2Desc: "Paystack, M-Pesa, Ozow, Fawry e Stripe",
      val3Title: "Sincronia POS e Livro Razão",
      val3Desc: "Zero divergência de estoque ou duplicidade",
      val4Title: "Temas Grátis e Verificados",
      val4Desc: "Conformidade oficial IVA, eTIMS e SARS",
      recommendedTitle: "Recomendado para Você",
      recommendedSubtitle:
        "Com base nas categorias e indústrias das suas compras anteriores",
      recommendedIndustryPrefix: "Combina com sua indústria:",
      recommendedCategoryPrefix: "Categoria semelhante:",
      recommendedTagPrefix: "Recurso relacionado:",
      recommendedPopularPrefix: "Mais bem avaliado:",
      recommendedPreviewBtn: "Demo",
      recommendedQuickBuyBtn: "Compra Rápida",
      recommendedInstallFreeBtn: "Conectar Grátis",
      spotlightEyebrow: "Destaque de Vendedor",
      spotlightTitle: "Autor Melhor Avaliado",
      spotlightSubtitle:
        "Reconhecido pelo desempenho verificado, SLA rápido e sincronização nativa MsmeBooks",
      spotlightViewProfileLink: "Ver Perfil Completo do Vendedor",
      spotlightFeaturedTemplates: "Modelos em Destaque do Autor",
    },
    filters: {
      allPrices: "Todos Preços",
      freeOnly: "Grátis",
      premium: "Premium",
      onSale: "Promoção",
      reset: "Limpar",
      showing: "Exibindo",
      templatesWord: "modelos",
      sortPopular: "Mais Populares",
      sortLatest: "Mais Recentes",
      sortRating: "Melhor Avaliados",
      sortDownloads: "Mais Baixados",
      sortPriceLow: "Preço: Menor para Maior",
      sortPriceHigh: "Preço: Maior para Menor",
      filterByModule: "Filtrar por Módulo MsmeBooks:",
      filterByTag: "Descobrir por Tag:",
      catalogHeadingAll: "Todos os Modelos Verificados",
      catalogSubheading:
        "Produtos digitais verificados com integração direta MsmeBooks.",
      noResultsTitle: "Nenhum modelo corresponde aos filtros",
      noResultsDesc:
        "Tente limpar algumas tags ou módulos para ampliar sua busca.",
      resetAllFilters: "Redefinir Todos os Filtros",
      showingRange: "Exibindo",
      ofWord: "de",
      viewMoreBtn: "Ver Mais",
      previousPage: "Ant.",
      nextPage: "Próx.",
      autoLoadLabel: "Carregar auto ao rolar",
      autoLoadingText: "Carregando próxima página...",
      perPageLabel: "Por página:",
      allTemplatesShown: "Todos os modelos correspondentes exibidos",
    },
    card: {
      freeBadge: "100% Grátis",
      premiumBadge: "Premium",
      bestSeller: "Mais Vendido",
      staffPick: "Destaque",
      livePreview: "Prévia Live",
      fullDemo: "Demo Completa",
      specs: "Especificações",
      installDirect: "Conectar Grátis",
      addToCart: "Adicionar",
      inCart: "No Carrinho",
      quickBuy: "Compra Rápida",
      freeLabel: "Grátis",
      officialFreeLicense: "Sincronia Back-Office MsmeBooks",
      standardCommercial: "Licença Comercial",
      installs: "instalações",
      openLivePage: "Abrir Página Live",
      quickView: "Vista Rápida",
      themeCostLabel: "Custo do Tema",
      implementationFeeLabel: "Implementação",
      includeSetupBtn: "Contratar Setup",
      connectBackOffice:
        "Conectar Grátis com Ferramentas Back-Office MsmeBooks",
    },
    cart: {
      title: "Seu Carrinho",
      emptyTitle: "Seu carrinho está vazio",
      emptyDesc:
        "Explore nossos temas verificados, designs POS e modelos fiscais para começar.",
      browseTemplates: "Explorar Modelos",
      bundleSelectHint:
        "Selecione 2+ itens (-10%) ou 3+ itens (-20% em Pacotes)",
      openBundleBuilder: "Montar Pacote (-20%)",
      promoPlaceholder: "Código promocional (ex: MSMEPROMO20)",
      apply: "Aplicar",
      subtotal: "Subtotal",
      bundleDiscount: "Desconto de Pacote",
      promoDiscount: "Desconto Promo",
      vatTax: "IVA / Imposto Regional",
      estimatedTotal: "Total Estimado",
      proceedCheckout: "Ir para Checkout Seguro",
    },
    checkout: {
      title: "Checkout Seguro Verificado MsmeBooks",
      subtitle: "Reutilizando integrações de pagamento implantadas MsmeBooks",
      orderSummary: "Resumo do Pedido",
      bundleSummaryTitle: "Resumo do Pacote",
      bundleTierLabel: "Faixa de Pacote Aplicada",
      bundleSavingsLabel: "Economia Total no Pacote",
      quickBuyBadge: "Compra Rápida Express",
      totalDue: "Total a Pagar",
      step1Title: "1. Conta do Cliente e Workspace MsmeBooks",
      step2Title: "2. Região de Pagamento",
      selectGatewayBtn: "Selecionar Gateway Regional",
      authorizeBtn: "Autorizar Pagamento",
    },
    dashboard: {
      title: "Painel da Conta do Cliente",
      verifiedBuyer: "Comprador Verificado",
      tabPurchases: "Minhas Compras e Downloads",
      tabLicenses: "Licenças Ativas",
      tabInvoices: "Faturas e Recibos Fiscais",
      tabWorkspaces: "Workspaces Conectados",
      tabWishlist: "Lista de Desejos",
      sortByLabel: "Ordenar por:",
      sortRecentlyAdded: "Adicionados Recentemente",
      sortVendorName: "Nome do Vendedor",
      sortMostUsed: "Mais Usados",
      downloadPdf: "Baixar PDF",
      viewReceipt: "Ver Recibo",
    },
    scroll: {
      scrollUp: "Rolar para cima",
      scrollDown: "Rolar para baixo",
    },
  },
  es: {
    nav: {
      announcementNew: "NUEVO",
      announcementText:
        "Integrado con el ecosistema MsmeBooks Contabilidad y PDV • Instalación en 1 Clic",
      becomeVendor: "Ser Vendedor",
      admin: "Admin",
      docsSupport: "Docs y Soporte",
      searchPlaceholder:
        "Buscar temas, plantillas PDV, industrias, etiquetas...",
      searchBtn: "Buscar",
      aiFinder: "Buscador IA",
      studio: "Estudio",
      bundleBuilder: "Paquetes",
      allMarketplace: "Todo el Marketplace",
      websiteThemes: "Temas Web",
      ecommercePos: "Ecommerce y PDV",
      bookingHospitality: "Reservas y Hotelería",
      businessVat: "Facturación IVA y Negocios",
      digitalAssets: "Activos Digitales y UI Kits",
      freeTemplates: "Plantillas 100% Gratis",
      onlineLabel: "En línea",
      offlineLabel: "Modo Sin Conexión",
      offlineHint: "Modo sin conexión activo — navegación en caché disponible",
      darkModeLabel: "Modo oscuro",
      lightModeLabel: "Modo claro",
    },
    hero: {
      badge: "Marketplace Oficial del Ecosistema MsmeBooks",
      badgeSub: "Cero Pasarelas Duplicadas • Despliegue Directo en 1 Clic",
      headlineStart: "Construye Tu Sitio Empresarial.",
      headlineAccent: "Haz Realidad Tus Ideas.",
      subtitle:
        "Descubre temas web profesionales, tiendas online y plantillas diseñadas específicamente para escalar tu negocio con MsmeBooks Contabilidad, PDV e Inventario.",
      searchPlaceholder:
        "Buscar temas, plantillas, industrias o tags (ej: SaaS, Tax-Compliant)...",
      searchBtn: "Buscar",
      popularLabel: "Popular:",
      exploreBtn: "Explorar Todas las Plantillas",
      browseFreeBtn: "Ver Plantillas Gratis",
      previewDemo: "Ver Demo",
      details: "Detalles",
      val1Title: "Instalación en 1 Clic",
      val1Desc: "Despliega directo en tu espacio activo",
      val2Title: "Pagos Africanos y Globales",
      val2Desc: "Paystack, M-Pesa, Ozow, Fawry y Stripe",
      val3Title: "Sincronía PDV y Contabilidad",
      val3Desc: "Cero discrepancias de stock o doble entrada",
      val4Title: "Temas Gratis y Verificados",
      val4Desc: "Cumplimiento oficial IVA, eTIMS y SARS",
      recommendedTitle: "Recomendado para Ti",
      recommendedSubtitle:
        "Sugerido según las categorías e industrias de tus compras anteriores",
      recommendedIndustryPrefix: "Ideal para tu industria:",
      recommendedCategoryPrefix: "Categoría similar:",
      recommendedTagPrefix: "Función relacionada:",
      recommendedPopularPrefix: "Mejor valorado:",
      recommendedPreviewBtn: "Demo",
      recommendedQuickBuyBtn: "Compra Rápida",
      recommendedInstallFreeBtn: "Conectar Gratis",
      spotlightEyebrow: "Vendedor Destacado",
      spotlightTitle: "Autor Mejor Valorado",
      spotlightSubtitle:
        "Reconocido por rendimiento verificado, soporte rápido y sincronización nativa MsmeBooks",
      spotlightViewProfileLink: "Ver Perfil Completo del Vendedor",
      spotlightFeaturedTemplates: "Plantillas Destacadas del Autor",
    },
    filters: {
      allPrices: "Todos Precios",
      freeOnly: "Solo Gratis",
      premium: "Premium",
      onSale: "En Oferta",
      reset: "Restablecer",
      showing: "Mostrando",
      templatesWord: "plantillas",
      sortPopular: "Más Populares",
      sortLatest: "Más Recientes",
      sortRating: "Mejor Valoradas",
      sortDownloads: "Más Descargadas",
      sortPriceLow: "Precio: Menor a Mayor",
      sortPriceHigh: "Precio: Mayor a Menor",
      filterByModule: "Filtrar por Módulo MsmeBooks:",
      filterByTag: "Descubrir por Etiqueta:",
      catalogHeadingAll: "Todas las Plantillas Verificadas",
      catalogSubheading:
        "Productos digitales verificados con integración directa a MsmeBooks.",
      noResultsTitle: "Ninguna plantilla coincide con tus filtros",
      noResultsDesc:
        "Prueba limpiar algunos módulos o etiquetas para ampliar tu búsqueda.",
      resetAllFilters: "Restablecer Todos los Filtros",
      showingRange: "Mostrando",
      ofWord: "de",
      viewMoreBtn: "Ver Más",
      previousPage: "Ant.",
      nextPage: "Sig.",
      autoLoadLabel: "Carga auto al desplazarse",
      autoLoadingText: "Cargando siguiente página...",
      perPageLabel: "Por página:",
      allTemplatesShown: "Se muestran todas las plantillas",
    },
    card: {
      freeBadge: "100% Gratis",
      premiumBadge: "Premium",
      bestSeller: "Más Vendido",
      staffPick: "Recomendado",
      livePreview: "Vista Previa",
      fullDemo: "Demo Completa",
      specs: "Detalles",
      installDirect: "Conectar Gratis",
      addToCart: "Añadir al Carrito",
      inCart: "En el Carrito",
      quickBuy: "Compra Rápida",
      freeLabel: "Gratis",
      officialFreeLicense: "Sincronía Back-Office MsmeBooks",
      standardCommercial: "Licencia Comercial",
      installs: "instalaciones",
      openLivePage: "Abrir Página Live",
      quickView: "Vista Rápida",
      themeCostLabel: "Costo del Tema",
      implementationFeeLabel: "Implementación",
      includeSetupBtn: "Solicitar Setup",
      connectBackOffice:
        "Conectar Gratis con Herramientas Back-Office MsmeBooks",
    },
    cart: {
      title: "Tu Carrito de Compras",
      emptyTitle: "Tu carrito está vacío",
      emptyDesc:
        "Explora nuestros temas verificados, diseños PDV y plantillas fiscales para comenzar.",
      browseTemplates: "Explorar Plantillas",
      bundleSelectHint:
        "Elige 2+ artículos (-10%) o 3+ artículos (-20% Descuento Pack)",
      openBundleBuilder: "Constructor de Packs (-20%)",
      promoPlaceholder: "Código promo (ej: MSMEPROMO20)",
      apply: "Aplicar",
      subtotal: "Subtotal",
      bundleDiscount: "Descuento por Paquete",
      promoDiscount: "Descuento Promo",
      vatTax: "IVA / Impuesto Regional",
      estimatedTotal: "Total Estimado",
      proceedCheckout: "Proceder al Pago Seguro",
    },
    checkout: {
      title: "Pago Seguro Verificado MsmeBooks",
      subtitle: "Reutilizando pasarelas de pago desplegadas de MsmeBooks",
      orderSummary: "Resumen del Pedido",
      bundleSummaryTitle: "Resumen del Paquete",
      bundleTierLabel: "Nivel de Paquete Aplicado",
      bundleSavingsLabel: "Ahorro Total del Paquete",
      quickBuyBadge: "Compra Rápida Express",
      totalDue: "Total a Pagar",
      step1Title: "1. Cuenta de Cliente y Espacio MsmeBooks",
      step2Title: "2. Región de Pago",
      selectGatewayBtn: "Seleccionar Pasarela Regional",
      authorizeBtn: "Autorizar Pago",
    },
    dashboard: {
      title: "Panel de Cuenta de Cliente",
      verifiedBuyer: "Comprador Verificado",
      tabPurchases: "Mis Compras y Descargas",
      tabLicenses: "Licencias Activas",
      tabInvoices: "Facturas y Recibos Fiscales",
      tabWorkspaces: "Espacios Conectados",
      tabWishlist: "Lista de Deseos",
      sortByLabel: "Ordenar por:",
      sortRecentlyAdded: "Añadidos Recientemente",
      sortVendorName: "Nombre del Vendedor",
      sortMostUsed: "Más Usados",
      downloadPdf: "Descargar PDF",
      viewReceipt: "Ver Recibo",
    },
    scroll: {
      scrollUp: "Subir",
      scrollDown: "Bajar",
    },
  },
};

export const SUPPORTED_LANGUAGES: LanguageCode[] = ["en", "fr", "pt", "es"];

export const detectBrowserLanguage = (): {
  language: LanguageCode;
  detectedLocale: string;
} => {
  const candidates: string[] = [];

  if (typeof navigator !== "undefined") {
    if (Array.isArray(navigator.languages)) {
      candidates.push(...navigator.languages);
    }
    if (navigator.language) {
      candidates.push(navigator.language);
    }
  }

  try {
    const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (intlLocale) {
      candidates.push(intlLocale);
    }
  } catch {
    // ignore Intl error
  }

  for (const locale of candidates) {
    if (!locale) continue;
    const baseTag = locale.toLowerCase().split(/[-_]/)[0] as LanguageCode;
    if (SUPPORTED_LANGUAGES.includes(baseTag)) {
      return {
        language: baseTag,
        detectedLocale: locale,
      };
    }
  }

  return {
    language: "en",
    detectedLocale: candidates[0] || "en-US",
  };
};

export const getTranslations = (
  lang: LanguageCode,
): MarketplaceTranslations => {
  return TRANSLATIONS[lang] || TRANSLATIONS.en;
};
