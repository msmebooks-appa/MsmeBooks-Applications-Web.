import { Company } from '../types';

/**
 * Live demo workspaces opened from "Explore Demo" (header button).
 * Each card opens the company's real MsmeBooks demo workspace in a new tab.
 * Login details are NOT stored here: anything in this file ships to every
 * visitor's browser. The sales team shares demo logins on request.
 */
const demo = (
  id: string,
  name: string,
  industry: string,
  demoUrl: string,
  location = 'Nigeria',
): Company => ({
  id,
  name,
  industry,
  location,
  country: 'Nigeria',
  branchesCount: 0,
  warehousesCount: 0,
  userRole: 'business_owner',
  currency: 'NGN',
  currencySymbol: '₦',
  branches: [],
  demoUrl,
});

export const DEMO_COMPANIES: Company[] = [
  demo('demo_01', 'Dangote Group', 'Conglomerate & Manufacturing', 'https://dangotegroup.msmebooks.org/login'),
  demo('demo_02', 'ABC Supermarket Ltd.', 'Supermarkets & Retailers', 'https://abcsupermarket.msmebooks.org'),
  demo('demo_03', 'Dangote Cement & Distribution', 'Wholesale & Distribution', 'https://dangotecement.msmebooks.org/login'),
  demo('demo_04', 'Prime Health Pharmacy Ltd', 'Pharmacy & Healthcare', 'https://primehealthpharmacy.msmebooks.org/'),
  demo('demo_05', 'Sahel Agri-Foods Ltd.', 'Agriculture & Food Processing', 'https://sahelagrifoods.msmebooks.org/'),
  demo('demo_06', 'Kilimanjaro Restaurant Ltd.', 'Restaurant & Bar', 'https://kilimanjarorestaurant.msmebooks.org'),
  demo('demo_07', 'ABC Electronics & Mobile Shops', 'Electronics & Mobile Store', 'https://abcelectronics.msmebooks.org/'),
  demo('demo_08', 'Multi-Choice Service Centers', 'Service Centers & Repairs', 'https://multichoice.msmebooks.org/'),
  demo('demo_09', 'Radisson Blu Hotel & Apartment', 'Hotel & Apartment', 'https://radissonbluhotel.msmebooks.org/'),
  demo('demo_10', 'ABC Pan-African University', 'School, Colleges & Institutes', 'https://abcpanafricanuniversity.msmebooks.org'),
  demo('demo_11', 'I-Fitness Gym & Wellness Centers', 'Gym & Fitness, Yoga Classes', 'https://i-fitness.msmebooks.org/login'),
  demo('demo_12', 'Pentagon Real Estate & Property', 'Real Estate & Properties', 'https://pentagonrealestate.msmebooks.org/login'),
];

export function openDemoWorkspace(company: Company) {
  if (!company.demoUrl) return;
  window.open(company.demoUrl, '_blank', 'noopener,noreferrer');
}
