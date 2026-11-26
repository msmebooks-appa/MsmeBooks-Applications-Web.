import { BusinessModule, TechnicalRequirements } from '../types';

/**
 * Returns complete, authoritative technical specifications and requirements
 * for any MsmeBooks business module.
 */
export function getModuleTechnicalRequirements(module: BusinessModule): TechnicalRequirements {
  if (module.technicalRequirements) {
    return module.technicalRequirements;
  }

  // Specific Module Overrides based on ID
  switch (module.id) {
    case 'mod-adv-pos':
    case 'mod-retail-pos':
    case 'mod-restaurant-pos':
    case 'mod-ind-restaurant':
      return {
        offlineCapable: true,
        minBandwidth: '2G / Edge Low-Data (<25KB/sale)',
        hardwareRequired: '58mm/80mm ESC/POS Thermal Receipt Printer, USB/Bluetooth Barcode Scanner, RJ11 Cash Drawer',
        platformSupport: ['Android POS Handheld (Sunmi/iMin)', 'Windows PC Desktop', 'Web Browser (Chrome/Edge)', 'iPad / Android Tablet'],
        syncFrequency: 'Local IndexedDB/SQLite queue; instant background sync when network is restored',
        dataRetention: '7-Year statutory sales log with tamper-evident continuous receipt numbering',
        exportFormats: ['Excel (.XLSX)', 'PDF Z-Report / Receipts', 'CSV Sales Journal', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Cashier, Shift Lead, Store Supervisor, Franchise Owner'
      };

    case 'mod-adv-accounting':
    case 'mod-tax-management':
    case 'mod-cashflow-management':
    case 'mod-budget-management':
      return {
        offlineCapable: false,
        minBandwidth: '3G / Broadband (Low-data encrypted SSL, <100KB/page)',
        hardwareRequired: 'Standard Laptop, Desktop PC, or Tablet with any modern web browser',
        platformSupport: ['Web Browser (Cloud Native)', 'Windows Desktop PWA', 'macOS Safari/Chrome'],
        syncFrequency: 'Real-time double-entry general ledger balance calculation with microsecond audit log',
        dataRetention: 'Statutory 7-Year immutable financial audit ledger compliance (FIRS, IRS & IFRS ready)',
        exportFormats: ['Excel (.XLSX)', 'PDF Trial Balance & Financial Statements', 'FIRS/WHT Tax CSV', 'Audit JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Bookkeeper, Senior Accountant, Internal Auditor, External Tax Consultant, Managing Director'
      };

    case 'mod-adv-inventory':
    case 'mod-multi-warehouse':
    case 'mod-stock-transfer':
    case 'mod-barcode-management':
    case 'mod-batch-serial':
    case 'mod-expiry-management':
      return {
        offlineCapable: true,
        minBandwidth: '2G / 3G Stable (<60KB/batch)',
        hardwareRequired: 'Handheld Android Industrial Barcode Scanner (Zebra/Honeywell), Bluetooth Label Printer',
        platformSupport: ['Web Browser (Cloud)', 'Android Handheld Terminal (APK)', 'Windows Warehouse PC'],
        syncFrequency: 'Immediate transactional multi-warehouse stock reservation with optimistic concurrency',
        dataRetention: 'Perpetual stock movement history with complete lot, batch & supplier provenance',
        exportFormats: ['Excel (.XLSX)', 'PDF Stock Valuation & Reorder Sheets', 'CSV GRN Import/Export', 'JSON API'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Storekeeper, Warehouse Manager, Inventory Controller, Procurement Head'
      };

    case 'mod-ind-pharmacy':
      return {
        offlineCapable: true,
        minBandwidth: '2G / 3G (<40KB/prescription)',
        hardwareRequired: '2D Datamatrix Barcode Scanner, Thermal Prescription Label Printer, PC/Tablet',
        platformSupport: ['Web Browser', 'Windows PC Dispensing Terminal', 'Android Tablet'],
        syncFrequency: 'Instant batch expiry deduction with poison/controlled substance audit logs',
        dataRetention: '10-Year statutory pharmaceutical dispensary record keeping (PCN / NAFDAC compliant)',
        exportFormats: ['Excel (.XLSX)', 'PDF Dispense Register', 'NAFDAC/Ministry Regulatory CSV', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Dispensing Pharmacist, Pharmacy Tech, Inventory Manager, Superintendent'
      };

    case 'mod-ind-hotel':
      return {
        offlineCapable: true,
        minBandwidth: '3G / Broadband (<150KB/booking)',
        hardwareRequired: 'Keycard RFID Encoder (Mifare/Orbita), Thermal Receipt Printer, Guest Passport Scanner',
        platformSupport: ['Front-Desk PC / Windows', 'Web Browser Management Portal', 'Housekeeping Mobile PWA'],
        syncFrequency: 'Real-time room status matrix with instant OTA channel manager sync (Booking.com/Expedia)',
        dataRetention: '7-Year statutory guest folio and night-audit ledger',
        exportFormats: ['Excel (.XLSX)', 'PDF Guest Folio & Night Audit', 'Police/Immigration Guest CSV', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Front Desk Receptionist, Housekeeping Supervisor, F&B Captain, General Manager'
      };

    case 'mod-biometric-attendance':
    case 'mod-payroll-salary':
    case 'mod-staff-advances':
      return {
        offlineCapable: true,
        minBandwidth: '2G / Edge Mobile (<15KB/clock-in)',
        hardwareRequired: 'ZKTeco / USB Optical Fingerprint Scanner, Facial Recognition Terminal, or GPS Mobile Phone',
        platformSupport: ['Android Wall Tablet', 'Dedicated Biometric Terminal', 'Web HR Dashboard', 'Employee Mobile PWA'],
        syncFrequency: 'Clock-in queue with geo-fence coordinate verification; bulk payroll compute batch',
        dataRetention: 'Statutory 7-Year employee payroll records, PAYE deductions, pension remittance logs',
        exportFormats: ['Bank Direct-Credit TXT/CSV (NIP, ACH, SEPA)', 'PDF Payslips', 'Excel Tax Schedule (.XLSX)', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Employee Self-Service, HR Admin, Payroll Officer, Financial Controller'
      };
  }

  // Category-based intelligent fallbacks
  switch (module.categoryId) {
    case 'pos':
      return {
        offlineCapable: true,
        minBandwidth: '2G / Edge Low-Data (<30KB/sale)',
        hardwareRequired: '58mm/80mm ESC/POS Thermal Receipt Printer, USB/Bluetooth Barcode Scanner',
        platformSupport: ['Android POS Handheld', 'Windows PC Desktop', 'Web Browser (Chrome/Edge)', 'Tablet/iPad'],
        syncFrequency: 'Local IndexedDB/SQLite queue; automatic background sync when online',
        dataRetention: '7-Year statutory sales log with continuous receipt numbering',
        exportFormats: ['Excel (.XLSX)', 'PDF Receipts & Z-Reports', 'CSV Sales Journal', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Cashier, Store Supervisor, Shift Lead, Owner'
      };

    case 'inventory':
      return {
        offlineCapable: true,
        minBandwidth: '2G / 3G Stable (<50KB/transaction)',
        hardwareRequired: 'Handheld Barcode Scanner, Bluetooth Label Printer',
        platformSupport: ['Web Browser', 'Android Scanner Terminal', 'Windows Desktop'],
        syncFrequency: 'Real-time multi-branch stock locking with conflict-free replication',
        dataRetention: 'Complete perpetual stock movement audit with batch traceability',
        exportFormats: ['Excel (.XLSX)', 'PDF Valuation Reports', 'CSV Stock Count', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Warehouse Staff, Stock Controller, Purchasing Manager'
      };

    case 'accounting':
      return {
        offlineCapable: false,
        minBandwidth: '3G / Broadband (<100KB/page)',
        hardwareRequired: 'Standard Laptop, Desktop PC, or Tablet with web browser',
        platformSupport: ['Web Browser (Cloud Native)', 'Windows Desktop PWA', 'macOS Safari/Chrome'],
        syncFrequency: 'Authoritative double-entry ledger calculation with microsecond audit log',
        dataRetention: 'Statutory 7-Year immutable financial audit ledger compliance',
        exportFormats: ['Excel (.XLSX)', 'PDF Financial Statements', 'Tax Authority CSV', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Bookkeeper, Accountant, CFO, Auditor'
      };

    case 'sales_crm':
      return {
        offlineCapable: true,
        minBandwidth: '2G / 3G Mobile (<40KB/lead)',
        hardwareRequired: 'Smartphone (Android/iOS) or Laptop',
        platformSupport: ['Mobile PWA', 'Web Browser', 'Android App', 'iOS App'],
        syncFrequency: 'Instant bi-directional lead & quote sync with automated push alerts',
        dataRetention: 'Indefinite customer communications and interaction history',
        exportFormats: ['Excel (.XLSX)', 'PDF Quotes / Proforma Invoices', 'CSV Contacts', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Sales Representative, Account Manager, Commercial Director'
      };

    case 'purchasing':
      return {
        offlineCapable: false,
        minBandwidth: '3G / Broadband (<80KB/PO)',
        hardwareRequired: 'Office PC or Laptop',
        platformSupport: ['Web Browser (Cloud Native)'],
        syncFrequency: 'Real-time 3-way matching (PO, GRN, Supplier Invoice) and approval workflow',
        dataRetention: 'Statutory 7-Year procurement contracts and disbursement vouchers',
        exportFormats: ['Excel (.XLSX)', 'PDF Purchase Orders', 'CSV Vendor Statements', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Purchasing Officer, Department Head Approver, Finance Disburser'
      };

    case 'ecommerce':
      return {
        offlineCapable: false,
        minBandwidth: '3G / 4G / Broadband (<50KB/order)',
        hardwareRequired: 'Cloud Webhook Host / Client Browser',
        platformSupport: ['Web Storefront', 'Mobile Responsive', 'Admin Portal'],
        syncFrequency: 'Instant webhook order ingestion from Paystack, Flutterwave, Monnify & Stripe',
        dataRetention: 'Secure, encrypted customer order data and digital payment tokens',
        exportFormats: ['Excel (.XLSX)', 'CSV Dispatch Manifest', 'PDF Packing Slips', 'JSON Webhook'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Store Administrator, Fulfillment Associate, Dispatch Rider'
      };

    case 'tax_compliance':
      return {
        offlineCapable: false,
        minBandwidth: '2G / 3G / Broadband (<40KB/invoice clearance)',
        hardwareRequired: 'Cloud API Fiscal Connector, Optional Thermal Receipt Printer for QR Tax Stamps',
        platformSupport: ['Web App (Cloud Native)', 'REST Clearance API', 'POS & Invoice Billing Engine'],
        syncFrequency: 'Real-time cryptographic XML/JSON clearance & QR stamp verification with revenue authority retry queue',
        dataRetention: '7 to 10-Year immutable statutory fiscal e-invoice & VAT audit archive',
        exportFormats: ['UBL 2.1 XML / Factur-X', 'PDF/A-3 Invoice with QR', 'VAT / WHT Filing CSV', 'JSON'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Finance Controller, Tax Accountant, Branch Billing Lead, External Auditor'
      };

    case 'payment_gateways':
      return {
        offlineCapable: false,
        minBandwidth: '2G / 3G / Broadband (<35KB/webhook)',
        hardwareRequired: 'Cloud Webhook Endpoint, Web Browser, or Connected POS Terminal',
        platformSupport: ['Web Checkout & Invoices', 'Android POS Terminal', 'Hosted Payment Links', 'REST Webhook API'],
        syncFrequency: 'Instant signed TLS webhook reconciliation with automated customer receipting & GL posting',
        dataRetention: 'PCI-DSS tokenized transaction references and 7-year bank settlement audit logs',
        exportFormats: ['Excel (.XLSX)', 'PDF Settlement Statement', 'CSV Payout Log', 'Signed JSON Webhook'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Finance Controller, Reconciliation Officer, Cashier, Store Administrator'
      };

    default:
      return {
        offlineCapable: true,
        minBandwidth: '2G / 3G Optimized (<50KB/action)',
        hardwareRequired: 'Standard PC, Laptop, Smartphone, or Tablet',
        platformSupport: ['Web Browser (Responsive)', 'Android PWA', 'Windows Desktop'],
        syncFrequency: 'Real-time transactional sync with resilient offline queueing',
        dataRetention: 'Statutory 7-Year audit history and immutable event logging',
        exportFormats: ['Excel (.XLSX)', 'PDF Reports', 'CSV Data Tables', 'JSON API'],
        apiAccess: true,
        multiBranchReady: true,
        rolePermissions: 'Standard Operator, Department Supervisor, Administrator'
      };
  }
}
