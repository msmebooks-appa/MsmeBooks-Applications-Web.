import React from 'react';
import { MsmeBooksLogo } from './Icons';
import { ExternalLink, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenPartnerModal: () => void;
  onOpenPartnerOnboardingModal?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateSection,
  onOpenPartnerModal,
  onOpenPartnerOnboardingModal,
}) => {
  const { t } = useLanguage();
  return (
    <footer className="bg-slate-900 dark:bg-[#050A17] text-slate-400 pt-16 pb-12 border-t border-slate-800 text-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Column 1: MsmeBooks Overview */}
          <div className="space-y-4 lg:col-span-1">
            <div className="bg-white dark:bg-[#0B152B] p-2.5 rounded-xl inline-block border border-slate-200 dark:border-slate-800">
              <MsmeBooksLogo size="sm" />
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              MsmeBooks is an all-in-one Accounting, Point of Sale, Inventory and Business Management Platform built
              for micro, small and medium enterprises in Africa and worldwide.
            </p>
            <div className="pt-1">
              <a
                href="https://www.msmebooks.org"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#84CC16] transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>www.msmebooks.org</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Column 2: Marketplace */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('footer.marketplace')}
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigateSection('browse-catalogue')}
                  className="hover:text-white transition-colors"
                >
                  {t('cat.allApps')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('addons-section')}
                  className="hover:text-white transition-colors"
                >
                  {t('nav.addons')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('integrations-section')}
                  className="hover:text-white transition-colors"
                >
                  {t('nav.integrations')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('industry-solutions')}
                  className="hover:text-white transition-colors"
                >
                  {t('nav.solutions')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('browse-catalogue')}
                  className="hover:text-white transition-colors"
                >
                  {t('cat.featuredApps')}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Developers & Partners */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('footer.developers')}
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={onOpenPartnerOnboardingModal || onOpenPartnerModal}
                  className="hover:text-white transition-colors"
                >
                  {t('partner.applyBtn')}
                </button>
              </li>
              <li>
                <button onClick={onOpenPartnerModal} className="hover:text-white transition-colors">
                  {t('partner.submitApp')}
                </button>
              </li>
              <li>
                <a
                  href="https://docs.msmebooks.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Integration Documentation
                </a>
              </li>
              <li>
                <a
                  href="https://docs.msmebooks.org/api"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Developer Resources
                </a>
              </li>
              <li>
                <a
                  href="https://www.msmebooks.org/contact"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Partner Support
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Support */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('chat.title')}
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://www.msmebooks.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Help Centre
                </a>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('faqs-section')}
                  className="hover:text-white transition-colors"
                >
                  {t('nav.faqs')}
                </button>
              </li>
              <li>
                <a
                  href="https://www.msmebooks.org/contact"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {t('nav.contactUs')}
                </a>
              </li>
              <li>
                <a
                  href="https://www.msmebooks.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Video Tutorials
                </a>
              </li>
              <li>
                <a
                  href="https://www.msmebooks.org/contact"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Report an Issue
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('footer.legal')}
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://www.msmebooks.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {t('footer.privacy')}
                </a>
              </li>
              <li>
                <a
                  href="https://www.msmebooks.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {t('footer.terms')}
                </a>
              </li>
              <li>
                <a
                  href="https://www.msmebooks.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Marketplace Terms
                </a>
              </li>
              <li>
                <a
                  href="https://www.msmebooks.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Third-Party App Terms
                </a>
              </li>
              <li>
                <a
                  href="https://www.msmebooks.org"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Brand Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} MsmeBooks Technologies. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Official Brand Blue: #0A58CA</span>
            <span>·</span>
            <span>Lemon Green Accent: #84CC16</span>
            <span>·</span>
            <span className="text-slate-400">Trusted by businesses across Africa</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
