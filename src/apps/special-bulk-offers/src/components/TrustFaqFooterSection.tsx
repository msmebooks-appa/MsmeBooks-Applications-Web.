import React from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from './ThemeToggle';
import {
  ShieldCheck, Server, RefreshCw, Headphones,
  GraduationCap, Code, CheckCircle, ChevronDown,
  ChevronUp, ChevronLeft, ChevronRight, Phone, Mail, Globe, ArrowRight,
  Lock, Gift, Users, MessageCircle, MessageSquarePlus, Lightbulb
} from 'lucide-react';

const TRUST_CARDS = [
  {
    icon: Lock,
    title: '256-Bit Bank-Grade Encryption',
    desc: 'All business records, bank feeds, ledger postings, and cashier transactions are encrypted in transit and at rest with ISO-aligned security standards.'
  },
  {
    icon: Server,
    title: '99.9% Cloud Uptime Guarantee',
    desc: 'High-availability cloud infrastructure distributed across multiple availability zones guarantees your store cashiers can ring up customers without downtime.'
  },
  {
    icon: RefreshCw,
    title: 'Continuous Automated Backups',
    desc: 'Automated hourly snapshot backups ensure your critical business inventory, accounts, and tax data can be restored in minutes in any eventuality.'
  },
  {
    icon: Headphones,
    title: 'Dedicated African Business Support',
    desc: 'Reach certified business accountants and technical specialists via WhatsApp, telephone hotline, and direct screen-share sessions in African business hours.'
  },
  {
    icon: GraduationCap,
    title: 'Onboarding & Staff Training',
    desc: "We don't just sell software—our implementation team trains your cashiers, store managers, and accounts officers until your team operates with total confidence."
  },
  {
    icon: Code,
    title: 'Custom Module Development',
    desc: 'Need specialized workflows or legacy ERP integration? Our in-house engineering team crafts bespoke add-ons tailored specifically to your enterprise requirements.'
  }
];

export const FAQS_BY_LANG: Record<string, Array<{ q: string; a: string }>> = {
  en: [
    {
      q: 'What is the MsmeBooks Special Bulk Offer?',
      a: 'The Special Bulk Offer is an exclusive volume-discount program that allows businesses to activate multiple add-on modules together at up to 40% off standard individual retail pricing. It is designed to help African and global SMEs acquire an all-in-one business software stack without paying exorbitant fragmented subscription fees.'
    },
    {
      q: 'How do bulk discounts work?',
      a: 'Bulk discounts are applied automatically in real time: selecting 1 module charges standard price, 2–5 modules unlock 15% discount, 6–15 modules unlock 25% discount, 16–30 modules unlock 35% discount, and 31+ modules unlock 40% Enterprise Deployment savings. Choosing annual billing provides an additional 20% savings.'
    },
    {
      q: 'Can I add more modules later?',
      a: 'Yes, absolutely! You can add more modules at any time from your MsmeBooks admin portal. Your existing bulk discount rate is protected, and adding enough modules to cross into a higher discount tier will automatically lower the per-module rate across your entire bundle.'
    },
    {
      q: 'Can I use MsmeBooks for multiple branches and warehouses?',
      a: 'Yes. MsmeBooks is built from the ground up for multi-company, multi-branch, and multi-warehouse operations. Cashiers can sell from local physical registers while headquarters monitors real-time sales, transfers stock between depots, and prints consolidated group P&L statements.'
    },
    {
      q: 'What payment methods are supported across Africa and globally?',
      a: 'We support local debit/credit cards, instant bank transfers, and USSD via Paystack (Nigeria, Ghana, Kenya), mobile money & M-Pesa via Flutterwave, direct corporate bank wires (Zenith, GTBank, Kuda, NIBSS), and international card payments via Stripe and PayPal.'
    },
    {
      q: 'Is staff training and onboarding included with the bulk package?',
      a: 'Yes! All bundle packages with 3+ modules include complimentary remote onboarding, live video training for your managers and cashiers, data migration assistance for your existing inventory spreadsheets, and priority WhatsApp/phone support.'
    },
    {
      q: 'What happens when my subscription renews?',
      a: 'When you activate your bulk offer today, your discount percentage is grandfathered for the lifetime of your active subscription. You will continue to renew at your special bulk discounted rate.'
    }
  ],
  fr: [
    {
      q: 'Qu\'est-ce que l\'Offre Spéciale d\'Achat Groupé MsmeBooks ?',
      a: 'L\'Offre Spéciale d\'Achat Groupé est un programme de réduction sur volume exclusif permettant aux entreprises d\'activer plusieurs modules complémentaires avec jusqu\'à 40 % de réduction par rapport aux tarifs individuels. Elle permet aux PME africaines et internationales d\'obtenir une suite de gestion complète sans coûts exorbitants.'
    },
    {
      q: 'Comment fonctionnent les remises de volume ?',
      a: 'Les remises s\'appliquent automatiquement en temps réel : 1 module au tarif normal, 2–5 modules débloquent 15 %, 6–15 modules débloquent 25 %, 16–30 modules débloquent 35 %, et 31+ modules débloquent 40 % en déploiement entreprise. La facturation annuelle accorde 20 % d\'économie supplémentaire.'
    },
    {
      q: 'Puis-je ajouter d\'autres modules plus tard ?',
      a: 'Oui, absolument ! Vous pouvez ajouter d\'autres modules à tout moment depuis votre portail d\'administration. Votre taux de remise est protégé, et le passage à un palier supérieur réduira automatiquement le tarif unitaire de tout votre pack.'
    },
    {
      q: 'Puis-je utiliser MsmeBooks pour plusieurs succursales et entrepôts ?',
      a: 'Oui. MsmeBooks est conçu pour les opérations multi-sociétés, multi-succursales et multi-entrepôts avec synchronisation en temps réel et transferts sécurisés entre dépôts.'
    },
    {
      q: 'Quels modes de paiement sont pris en charge en Afrique et dans le monde ?',
      a: 'Nous acceptons les cartes bancaires locales, virements instantanés et USSD via Paystack, Mobile Money & M-Pesa via Flutterwave, virements bancaires directs et cartes internationales via Stripe et PayPal.'
    },
    {
      q: 'La formation du personnel est-elle incluse dans le pack ?',
      a: 'Oui ! Tous les packs de 3 modules ou plus incluent une formation à distance pour vos gestionnaires et caissiers, l\'aide à la migration de vos fichiers existants et une assistance prioritaire.'
    },
    {
      q: 'Que se passe-t-il lors du renouvellement de l\'abonnement ?',
      a: 'Votre pourcentage de réduction obtenu aujourd\'hui reste acquis à vie pendant toute la durée de votre abonnement actif. Vous renouvelez toujours à votre tarif préférentiel groupé.'
    }
  ],
  pt: [
    {
      q: 'O que é a Oferta Especial de Compra em Lote MsmeBooks?',
      a: 'A Oferta Especial de Compra em Lote é um programa exclusivo de desconto por volume que permite ativar múltiplos módulos complementares com até 40% de desconto sobre o preço individual padrão. Desenhada para PMEs africanas e globais terem um sistema de gestão integrado sem custos fragmentados.'
    },
    {
      q: 'Como funcionam os descontos em lote?',
      a: 'Os descontos são aplicados automaticamente em tempo real: 1 módulo pelo preço normal, 2–5 módulos desbloqueiam 15%, 6–15 módulos desbloqueiam 25%, 16–30 módulos desbloqueiam 35%, e 31+ módulos desbloqueiam 40% em projetos empresariais. A faturação anual garante 20% de economia adicional.'
    },
    {
      q: 'Posso adicionar mais módulos posteriormente?',
      a: 'Sim, com certeza! Você pode adicionar mais módulos a qualquer momento no seu painel de administração. Sua taxa de desconto é protegida e passar para um escalão superior reduzirá o valor de todo o seu pacote.'
    },
    {
      q: 'Posso utilizar o MsmeBooks para várias filiais e armazéns?',
      a: 'Sim. O MsmeBooks foi desenvolvido para operações multi-empresas, multi-filiais e multi-armazéns com sincronização em tempo real e relatórios consolidados do grupo.'
    },
    {
      q: 'Quais meios de pagamento são aceitos em África e no mundo?',
      a: 'Aceitamos cartões de débito/crédito locais, transferências bancárias instantâneas, dinheiro móvel (M-Pesa, Flutterwave, Paystack) e cartões internacionais via Stripe e PayPal.'
    },
    {
      q: 'O treinamento e integração da equipe estão incluídos?',
      a: 'Sim! Pacotes com 3 ou mais módulos incluem integração remota gratuita, treinamento em vídeo para gerentes e operadores de caixa, migração de dados e suporte prioritário.'
    },
    {
      q: 'O que acontece quando minha assinatura renovar?',
      a: 'Ao ativar sua oferta hoje, seu percentual de desconto fica garantido por toda a vida da sua assinatura ativa. Você continuará renovando com o mesmo desconto especial.'
    }
  ],
  es: [
    {
      q: '¿Qué es la Oferta Especial por Volumen de MsmeBooks?',
      a: 'La Oferta Especial por Volumen es un programa exclusivo que permite activar múltiples módulos complementarios con hasta un 40% de descuento sobre el precio individual regular, permitiendo a las pymes disponer de una suite empresarial completa sin sobrecostes.'
    },
    {
      q: '¿Cómo funcionan los descuentos por volumen?',
      a: 'Los descuentos se aplican en tiempo real: 1 módulo a precio regular, 2–5 módulos desbloquean 15%, 6–15 módulos desbloquean 25%, 16–30 módulos desbloquean 35%, y 31+ módulos desbloquean 40% en planes corporativos. La facturación anual suma un 20% de ahorro adicional.'
    },
    {
      q: '¿Puedo añadir más módulos más adelante?',
      a: '¡Sí, por supuesto! Puedes agregar más módulos en cualquier momento desde tu panel de administración. Tu tasa de descuento está garantizada y alcanzar un nivel superior optimizará el precio de todo tu paquete.'
    },
    {
      q: '¿Puedo usar MsmeBooks para múltiples sucursales y almacenes?',
      a: 'Sí. MsmeBooks está preparado para operaciones multi-empresa, multi-sucursal y multi-depósito con sincronización en tiempo real y transferencias entre almacenes.'
    },
    {
      q: '¿Qué métodos de pago son compatibles en África y globalmente?',
      a: 'Aceptamos tarjetas locales de débito/crédito, transferencias bancarias instantáneas, dinero móvil (M-Pesa, Flutterwave, Paystack) y pagos internacionales con Stripe y PayPal.'
    },
    {
      q: '¿La capacitación del personal está incluida en el paquete?',
      a: '¡Sí! Todos los paquetes de 3 o más módulos incluyen incorporación remota sin costo, capacitación en vivo para tus gerentes y cajeros, y asistencia en la migración de datos.'
    },
    {
      q: '¿Qué sucede cuando mi suscripción se renueva?',
      a: 'Al activar tu oferta hoy, tu porcentaje de descuento queda bloqueado de por vida mientras tu suscripción permanezca activa.'
    }
  ],
  ar: [
    {
      q: 'ما هو عرض الشراء الجماعي الخاص من MsmeBooks؟',
      a: 'عرض الشراء الجماعي الخاص هو برنامج خصم حصري على الكميات يتيح للشركات تفعيل عدة وحدات إضافية معاً بخصم يصل إلى 40% مقارنة بأسعار التجزئة الفردية، لمساعدة الشركات الصغيرة والمتوسطة على امتلاك حزمة برمجية متكاملة.'
    },
    {
      q: 'كيف تعمل خصومات الحزم الجماعية؟',
      a: 'تُطبق الخصومات تلقائياً في الوقت الفعلي: وحدة واحدة بالسعر القياسي، 2–5 وحدات تمنح خصم 15%، 6–15 وحدة تمنح خصم 25%، 16–30 وحدة تمنح خصم 35%، وأكثر من 31 وحدة تمنح خصم 40%. كما يوفر الدفع السنوي خصماً إضافياً بنسبة 20%.'
    },
    {
      q: 'هل يمكنني إضافة المزيد من الوحدات لاحقاً؟',
      a: 'نعم بالتأكيد! يمكنك إضافة وحدات جديدة في أي وقت من لوحة التحكم، ويظل معدل الخصم الحالي محمياً مع الترقية التلقائية لفئات الخصم الأعلى.'
    },
    {
      q: 'هل يدعم MsmeBooks تعدد الفروع والمستودعات؟',
      a: 'نعم، تم تصميم MsmeBooks لدعم تعدد الشركات والفروع والمستودعات مع مزامنة فورية للمبيعات وتحويلات المخزون والتقارير المالية الموحدة.'
    },
    {
      q: 'ما هي طرق الدفع المدعومة إقليمياً وعالمياً؟',
      a: 'ندعم البطاقات المحلية والتحويلات البنكية الفورية وUSSD عبر Paystack وFlutterwave وM-Pesa، بالإضافة إلى Stripe وPayPal للبطاقات الدولية.'
    },
    {
      q: 'هل يشمل الباقة تدريب الموظفين والتهيئة؟',
      a: 'نعم! جميع الباقات التي تضم 3 وحدات أو أكثر تشمل تهيئة مجانية عن بُعد وتدريباً مباشراً للمحاسبين والكاشير ودعم نقل البيانات.'
    },
    {
      q: 'ماذا يحدث عند تجديد اشتراكي؟',
      a: 'عند تفعيل عرضك اليوم، يظل معدل الخصم ثابتاً طوال فترة اشتراكك النشط عند كل تجديد.'
    }
  ]
};

export const TrustFaqFooterSection: React.FC = () => {
  const {
    setIsQuoteModalOpen,
    setIsChatOpen,
    setIsFeedbackOpen,
    openFeedbackModal,
    feedbackItems,
    activeFaqIndex,
    setActiveFaqIndex,
  } = useMsmeBooks();
  const { t, currentLanguage } = useLanguage();

  const currentFaqs = FAQS_BY_LANG[currentLanguage] || FAQS_BY_LANG.en;

  const [trustPage, setTrustPage] = React.useState(0);
  const trustItemsPerPage = 3;
  const totalTrustPages = Math.ceil(TRUST_CARDS.length / trustItemsPerPage);

  const handlePrevTrust = () => {
    setTrustPage((prev) => (prev > 0 ? prev - 1 : totalTrustPages - 1));
  };

  const handleNextTrust = () => {
    setTrustPage((prev) => (prev < totalTrustPages - 1 ? prev + 1 : 0));
  };

  const currentTrustCards = TRUST_CARDS.slice(
    trustPage * trustItemsPerPage,
    (trustPage + 1) * trustItemsPerPage
  );

  const scrollToMarketplace = () => {
    const el = document.getElementById('marketplace');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Trust & Enterprise Reliability Section */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-xs font-bold mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
              <span>Enterprise Grade Trust</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Engineered for Resilience, Security & Compliance
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
              Trusted by thousands of micro, small, and medium-sized businesses across Africa and globally.
            </p>
          </div>

          {/* Carousel Slider with Downward Arrow Buttons & Pagination Dots */}
          <div className="relative">
            {/* Cards Grid for current page */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-300">
              {currentTrustCards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-lime-400 flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                        {card.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Navigation: Arrow Buttons + Pagination Dots together (no side arrows) */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                type="button"
                onClick={handlePrevTrust}
                aria-label="Previous trust feature slide"
                className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 text-slate-800 dark:text-slate-100 shadow-sm flex items-center justify-center hover:bg-lime-400 hover:text-slate-950 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: totalTrustPages }).map((_, dotIdx) => (
                  <button
                    type="button"
                    key={dotIdx}
                    onClick={() => setTrustPage(dotIdx)}
                    aria-label={`Go to trust slide ${dotIdx + 1}`}
                    className={`transition-all duration-300 rounded-full cursor-pointer ${
                      trustPage === dotIdx
                        ? 'w-7 h-2.5 bg-lime-500 dark:bg-lime-400'
                        : 'w-2.5 h-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleNextTrust}
                aria-label="Next trust feature slide"
                className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 text-slate-800 dark:text-slate-100 shadow-sm flex items-center justify-center hover:bg-lime-400 hover:text-slate-950 transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Frequently Asked Questions Accordion Section */}
      <section id="faqs" className="py-20 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-xs font-bold mb-3">
              <span>{t('faqs.badge')}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('faqs.title')}
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
              {t('faqs.subtitle')}
            </p>
          </div>

          <div className="space-y-4">
            {currentFaqs.map((faq, index) => {
              const isOpen = activeFaqIndex === index;
              return (
                <div
                  key={index}
                  id={`faq-item-${index}`}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setActiveFaqIndex(isOpen ? null : index)}
                    className="w-full py-4 px-6 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-lime-400 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-blue-700 dark:text-lime-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center p-6 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              {t('faqs.haveMoreQuestions')}
            </h4>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => setIsChatOpen(true)}
                className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 text-lime-400" />
                <span>{t('faqs.talkToSales')}</span>
              </button>
              <a
                href="https://wa.me/2349158482622"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <span>{t('faqs.chatWhatsApp')}</span>
              </a>
              <button
                type="button"
                onClick={() => setIsFeedbackOpen(true)}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-slate-800 dark:text-slate-100 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                <span>Submit Feedback</span>
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Final Conversion Section */}
      <section className="py-20 bg-gradient-to-b from-blue-950 via-blue-900 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,#84cc1620,transparent_50%)] pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-800/80 border border-blue-600/60 text-xs font-bold text-lime-300 mb-6">
            <span>{t('bulkBanner.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
            {t('hero.titlePart1')} {t('hero.titleHighlight')}
          </h2>

          <p className="text-base sm:lg text-blue-100 max-w-2xl mx-auto mb-8 font-normal">
            {t('hero.subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={scrollToMarketplace}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-base shadow-xl shadow-lime-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
            >
              <span>{t('hero.exploreModules')}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => setIsChatOpen(true)}
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-blue-800/80 hover:bg-blue-700 text-white font-semibold text-base border border-blue-600 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 text-lime-400" />
              <span>{t('nav.chatSales')}</span>
            </button>

            <button
              onClick={() => setIsQuoteModalOpen(true)}
              className="w-full sm:w-auto px-6 py-4 rounded-xl bg-slate-900/60 hover:bg-slate-900 text-slate-200 font-semibold text-base border border-slate-700 transition-all cursor-pointer"
            >
              <span>{t('nav.customQuote')}</span>
            </button>
          </div>

          <div className="mt-10 pt-8 border-t border-blue-800/80 flex flex-wrap items-center justify-center gap-6 text-xs text-blue-200">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-lime-400" />
              <span>{t('hero.statAddonsLabel')}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-lime-400" />
              <span>{t('hero.moreSavings')}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-lime-400" />
              <span>{t('africaPricing.instantActivation')}</span>
            </span>
          </div>

        </div>
      </section>

      {/* Official MsmeBooks Footer */}
      <footer className="bg-slate-950 text-slate-400 text-xs border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
            
            {/* Brand column */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-lg">
                  M
                </div>
                <span className="text-xl font-black tracking-tight text-white">
                  Msme<span className="text-lime-400">Books</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                {t('footer.tag')}
              </p>
              <div className="space-y-1.5 pt-2 text-slate-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-lime-400" />
                  <a href="tel:+2349158482622" className="hover:text-white font-medium">
                    +234 915 848 2622
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-lime-400" />
                  <a href="mailto:support@msmebooks.org" className="hover:text-white font-medium">
                    support@msmebooks.org
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-lime-400" />
                  <a href="https://www.msmebooks.org" target="_blank" rel="noreferrer" className="hover:text-white font-medium">
                    www.msmebooks.org
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                {t('footer.coreAddons')}
              </h4>
              <ul className="space-y-2.5">
                <li><a href="#marketplace" className="hover:text-white">Point of Sale (POS)</a></li>
                <li><a href="#marketplace" className="hover:text-white">Multi-Warehouse</a></li>
                <li><a href="#marketplace" className="hover:text-white">Payroll & HRMS</a></li>
                <li><a href="#marketplace" className="hover:text-white">Tax & WHT Management</a></li>
                <li><a href="#marketplace" className="hover:text-white">Wholesale Distribution</a></li>
                <li><a href="#refer-business" className="text-lime-400 hover:text-lime-300 font-bold flex items-center gap-1"><span>{t('refer.title')}</span></a></li>
              </ul>
            </div>

            {/* Solutions */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                {t('footer.solutionsProof')}
              </h4>
              <ul className="space-y-2.5">
                <li><a href="#customer-stories" className="text-lime-400 hover:text-lime-300 font-bold flex items-center gap-1"><span>{t('stories.title')}</span></a></li>
                <li><a href="#package-builder" className="hover:text-white">{t('packageBuilder.title')}</a></li>
                <li><a href="#bulk-tiers" className="hover:text-white">{t('bulkBanner.title')}</a></li>
                <li><a href="#calculator" className="hover:text-white">{t('calculator.title')}</a></li>
                <li><a href="#tier-comparison" className="hover:text-white">{t('tierComparison.title')}</a></li>
              </ul>
            </div>

            {/* African Coverage */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                {t('footer.africanHubs')}
              </h4>
              <ul className="space-y-2.5">
                <li><span>🇳🇬 Lagos & Abuja, Nigeria</span></li>
                <li><span>🇬🇭 Accra & Kumasi, Ghana</span></li>
                <li><span>🇰🇪 Nairobi & Mombasa, Kenya</span></li>
                <li><span>🇿🇦 Johannesburg & Cape Town</span></li>
                <li><span>🇨🇮 Abidjan, Côte d'Ivoire</span></li>
                <li><span>🇸🇳 Dakar, Sénégal</span></li>
                <li><span>🇦🇴 Luanda, Angola</span></li>
                <li><span>🇲🇿 Maputo, Moçambique</span></li>
              </ul>
            </div>

          </div>

          {/* Persistent Footer Feedback Prompt: Share Your Thought */}
          <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/80 px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-lime-400/15 border border-lime-400/30 text-lime-400 flex items-center justify-center shrink-0">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-black text-white tracking-tight">
                    Missing a module your business needs?
                  </h4>
                  {feedbackItems.length > 0 && (
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      · {feedbackItems.length} module idea{feedbackItems.length === 1 ? '' : 's'} submitted
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tell our product team which add-on modules, local tax rules, or integrations you want built next.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openFeedbackModal('New Module Request')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4 shrink-0" />
              <span>Share Your Thought</span>
            </button>
          </div>

          <div className="pt-8 mt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              © {new Date().getFullYear()} MsmeBooks Inc. {t('footer.rights')}
            </div>

            {/* Controls: Language and Theme Selectors in Footer */}
            <div className="flex flex-wrap items-center gap-4">
              <LanguageSelector variant="footer" />
              <ThemeToggle variant="footer" />
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => openFeedbackModal('New Module Request')}
                className="text-lime-400 hover:text-lime-300 font-bold whitespace-nowrap cursor-pointer"
              >
                Share Your Thought
              </button>
              <span>•</span>
              <a href="#hero" className="hover:text-slate-300">{t('footer.privacy')}</a>
              <span>•</span>
              <a href="#hero" className="hover:text-slate-300">{t('footer.terms')}</a>
              <span>•</span>
              <a href="#hero" className="hover:text-slate-300">{t('footer.sla')}</a>
            </div>
          </div>

        </div>
      </footer>
    </>
  );
};
