import { Testimonial } from '../types';
import olumideAvatar from '../assets/images/avatar_olumide_adeleke_1795470486333.jpg';
import chinyereAvatar from '../assets/images/avatar_chinyere_fca_1795470249741.jpg';
import davidAvatar from '../assets/images/avatar_david_mwangi_1795470250039.jpg';
import amaAvatar from '../assets/images/avatar_ama_boateng_1795470487004.jpg';
import siphoAvatar from '../assets/images/avatar_sipho_khumalo_1795470486578.jpg';

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    name: 'Olumide Adeleke',
    role: 'Managing Director & Founder',
    company: 'Adeleke FMCG Distributors',
    location: 'Lagos, Nigeria',
    countryFlag: '🇳🇬',
    avatar: olumideAvatar,
    quote: 'MsmeBooks has completely changed how we manage our books. Bank reconciliation that used to take hours is now much easier to review and complete.',
    metricsHighlight: 'Saved 16 hours/month on bank reconciliations',
    verified: true,
  },
  {
    id: '2',
    name: 'Chinyere Okonkwo, FCA',
    role: 'Principal Accounting Consultant',
    company: 'Apex Advisory & Tax Partners',
    location: 'Abuja, Nigeria',
    countryFlag: '🇳🇬',
    avatar: chinyereAvatar,
    quote: 'It gives me a much cleaner workflow when working with SME clients. I can review their records, identify issues and collaborate with them more efficiently.',
    metricsHighlight: 'Managing 34 SME clients with zero missed deadlines',
    verified: true,
  },
  {
    id: '3',
    name: 'David Mwangi',
    role: 'Co-Founder & Operations Head',
    company: 'Savanna Craft Roasters & Cafes',
    location: 'Nairobi, Kenya',
    countryFlag: '🇰🇪',
    avatar: davidAvatar,
    quote: 'Reconciling M-Pesa till transactions against our physical inventory used to be our biggest headache. With MsmeBooks, the automated feed matches 99% of transactions instantly.',
    metricsHighlight: 'KRA eTIMS compliant from day one',
    verified: true,
  },
  {
    id: '4',
    name: 'Ama Serwaa Boateng',
    role: 'Founder & CEO',
    company: 'Kente & Craft Luxury Studios',
    location: 'Accra, Ghana',
    countryFlag: '🇬🇭',
    avatar: amaAvatar,
    quote: 'Closing our financial year in 2025 took just two afternoons instead of our usual month-long panic. My auditor praised the clean audit binder generated right from MsmeBooks.',
    metricsHighlight: 'Year-end accounts closed in 48 hours',
    verified: true,
  },
  {
    id: '5',
    name: 'Sipho Khumalo, CA(SA)',
    role: 'Audit Partner & Business Consultant',
    company: 'Khumalo & Associates',
    location: 'Johannesburg, South Africa',
    countryFlag: '🇿🇦',
    avatar: siphoAvatar,
    quote: 'The role-based accountant portal allows our firm to provide proactive virtual CFO advisory rather than cleaning up messy spreadsheets at year end.',
    metricsHighlight: '4x faster client onboarding',
    verified: true,
  },
];
