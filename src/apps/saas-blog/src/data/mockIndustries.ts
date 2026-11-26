import { IndustryResource } from '../types';
import imgIndSupermarket from '../../../contact/src/assets/images/african_retailer_pos_1792327889659.jpg';
import imgIndRestaurant from '../../../pricing/src/assets/images/case_study_bistro_accra_1794604121687.jpg';
import imgIndFashion from '../../../pricing/src/assets/images/case_study_textile_kano_1794604118761.jpg';
import imgIndElectronics from '../../../partner-builder/src/assets/images/african_pos_retail_tech_1793445549072.jpg';
import imgIndPharmacy from '../../../pricing/src/assets/images/case_study_pharmacy_lagos_1794604120671.jpg';
import imgIndWholesale from '../../../training/src/assets/images/course_inventory_warehouse_1793446484901.jpg';
import imgIndHardware from '../../../pricing/src/assets/images/case_study_logistics_joburg_1794604122174.jpg';
import imgIndBeauty from '../../../partner-builder/src/assets/images/ivorycoast_partner_story_1794143963639.jpg';
import imgIndBookshop from '../../../training/src/assets/images/hero_academy_training_1793446483834.jpg';
import imgIndHotels from '../../../training/src/assets/images/course_hospitality_hotel_1793446484792.jpg';
import imgIndServices from '../../../partner-commission/src/assets/images/hero_african_consultants_1792762385237.jpg';
import imgIndEcommerce from '../../../about-us/src/assets/images/commerce_african_sme_fulfillment_1792325291673.jpg';

export const mockIndustries: IndustryResource[] = [
  {
    id: 'ind-01',
    name: 'Supermarkets & Grocery',
    slug: 'supermarkets-grocery',
    description: 'High-speed multi-lane checkout, multi-pack splitting, batch expiry tracking, and thousands of fast-moving consumer SKUs.',
    image: imgIndSupermarket,
    keyCapabilities: ['Barcode scanning & scales', 'Expiry markdown automation', 'Multi-till shift reconciliation'],
    caseStudyHighlight: 'Saved 14 hours weekly per branch on stock verification.',
    articleCount: 14
  },
  {
    id: 'ind-02',
    name: 'Restaurants & Bars',
    slug: 'restaurants',
    description: 'Digital Kitchen Order Tickets (KOT), recipe-level ingredient depletion, table bill splitting, and bar inventory control.',
    image: imgIndRestaurant,
    keyCapabilities: ['Recipe bill of materials', 'Floor & table management', 'Raw protein & spirit tracking'],
    caseStudyHighlight: 'Reduced kitchen food waste by 27% in first 90 days.',
    articleCount: 11
  },
  {
    id: 'ind-03',
    name: 'Fashion & Apparel',
    slug: 'fashion',
    description: 'Size-color-variant matrix, custom garment tagging, seasonal inventory cycles, and omnichannel store-to-online sync.',
    image: imgIndFashion,
    keyCapabilities: ['Matrix variant management', 'Customer VIP loyalty points', 'Garment barcode labeling'],
    caseStudyHighlight: 'Zero overselling across 3 boutique locations and Instagram shop.',
    articleCount: 8
  },
  {
    id: 'ind-04',
    name: 'Electronics & Gadgets',
    slug: 'electronics',
    description: 'Serial number and IMEI tracking for phones and laptops, warranty management, and technician repair billing.',
    image: imgIndElectronics,
    keyCapabilities: ['IMEI/Serial number logging', 'Warranty period tracking', 'Repair work order invoices'],
    caseStudyHighlight: 'Cut counterfeit warranty returns by 100% via IMEI lookup.',
    articleCount: 7
  },
  {
    id: 'ind-05',
    name: 'Pharmacy & Healthcare',
    slug: 'pharmacy',
    description: 'Regulatory NAFDAC/Pharmacy council batch tracking, prescription filing, automated expiry warnings, and dosage labeling.',
    image: imgIndPharmacy,
    keyCapabilities: ['Strict batch & expiry audits', 'Prescription dispensation log', 'Fast pill counter support'],
    caseStudyHighlight: 'Eliminated expired medication losses across 4 retail branches.',
    articleCount: 9
  },
  {
    id: 'ind-06',
    name: 'Wholesale & Distribution',
    slug: 'wholesale-distribution',
    description: 'Carton/pallet tiered pricing, field sales rep mobile invoicing, delivery route manifests, and debtor credit limits.',
    image: imgIndWholesale,
    keyCapabilities: ['Tiered wholesale volume pricing', 'Field sales rep app', 'Credit limit hard blocks'],
    caseStudyHighlight: 'Accelerated debtor collections from 38 days down to 11 days.',
    articleCount: 15
  },
  {
    id: 'ind-07',
    name: 'Hardware & Building Materials',
    slug: 'hardware-building',
    description: 'Fractional unit billing (meters, bags, tons), contractor quote-to-invoice workflows, and heavy transit stock control.',
    image: imgIndHardware,
    keyCapabilities: ['Fractional measurement units', 'Contractor project job costing', 'Waybill & dispatch tracking'],
    caseStudyHighlight: 'Improved gross margins by 4.8% through accurate transport job costing.',
    articleCount: 6
  },
  {
    id: 'ind-08',
    name: 'Beauty & Salon',
    slug: 'beauty-salon',
    description: 'Stylist commission splits, appointment booking deposits, retail product sales, and salon consumable usage tracking.',
    image: imgIndBeauty,
    keyCapabilities: ['Stylist commission calculator', 'Service + retail bundled ticket', 'Consumable back-bar usage'],
    caseStudyHighlight: 'Reduced staff payroll calculation disputes to zero.',
    articleCount: 5
  },
  {
    id: 'ind-09',
    name: 'Bookshops & Stationery',
    slug: 'bookshops-stationery',
    description: 'ISBN database integration, school booklist bundle packages, bulk school supply procurement, and publisher royalties.',
    image: imgIndBookshop,
    keyCapabilities: ['ISBN scanning & lookup', 'Seasonal back-to-school bundles', 'Publisher consignment tracking'],
    caseStudyHighlight: 'Processed 1,200 student back-to-school book bundles in 48 hours.',
    articleCount: 4
  },
  {
    id: 'ind-10',
    name: 'Hotels & Hospitality',
    slug: 'hotels-hospitality',
    description: 'Room night billing, guest folios, minibar charges, integrated front-desk POS, and housekeeping maintenance audits.',
    image: imgIndHotels,
    keyCapabilities: ['Room folio consolidation', 'Restaurant-to-room charge posting', 'Night audit automated reports'],
    caseStudyHighlight: 'Eliminated unbilled room restaurant tabs with integrated folios.',
    articleCount: 6
  },
  {
    id: 'ind-11',
    name: 'Services & Consulting',
    slug: 'services',
    description: 'Retainer management, milestone billings, time-tracking, expense reimbursement, and Withholding Tax schedules.',
    image: imgIndServices,
    keyCapabilities: ['Recurring retainer subscriptions', 'WHT deduction schedules', 'Client portal digital approvals'],
    caseStudyHighlight: 'Boosted billable collection rates to 96% within 14 days of invoice.',
    articleCount: 12
  },
  {
    id: 'ind-12',
    name: 'E-commerce & Social Commerce',
    slug: 'ecommerce',
    description: 'Synchronized inventory between physical stores, Paystack/Flutterwave payments, and courier dispatch logs.',
    image: imgIndEcommerce,
    keyCapabilities: ['Live webshop inventory sync', 'Instant automated payment receipts', 'Courier COD reconciliation'],
    caseStudyHighlight: 'Scaled from 20 to 350 daily shipments without extra warehouse staff.',
    articleCount: 8
  }
];
