export type PaymentMethod =
  | 'card'
  | 'nfc'
  | 'qr'
  | 'bank_transfer'
  | 'mobile_money'
  | 'wallet'
  | 'payment_link';

export type GatewayId =
  | 'paystack'
  | 'flutterwave'
  | 'mpesa'
  | 'transactpay'
  | 'payfast'
  | 'ligdicash'
  | 'waarfipay'
  | 'paymob'
  | 'xpay'
  | 'stripe'
  | 'paypal'
  | 'razorpay'
  | 'dodopayments'
  | 'gcash'
  | 'bkash'
  | 'sslcommerz'
  | 'moyasar'
  | 'myfatoorah';

export type TerminalStatus = 'online' | 'offline' | 'needs_attention';

export type TerminalModel =
  | 'MsmeBooks Pay Mini'
  | 'MsmeBooks Pay'
  | 'MsmeBooks Pay Pro'
  | 'MsmeBooks Pay Enterprise';

export type TransactionStatus = 'successful' | 'pending' | 'failed' | 'refunded';

export interface PaymentGatewayInfo {
  id: GatewayId;
  name: string;
  region: 'africa' | 'global';
  country: string;
  currencies: string[];
  supportedMethods: PaymentMethod[];
  connected: boolean;
  mode: 'live' | 'test';
  feeStructure: string;
  successRate: number;
  monthlyVolume: number;
  terminalSupported: boolean;
  webhookStatus: 'active' | 'inactive';
  description: string;
  priority?: number;
}

export interface TerminalDevice {
  id: string;
  serialNumber: string;
  name: string;
  model: TerminalModel;
  branch: string;
  cashier: string;
  status: TerminalStatus;
  lastActive: string;
  todaySales: number;
  todayTransactions: number;
  todayTxCount?: number;
  batteryLevel: number;
  connectivity: 'wifi' | '4g' | 'sim' | 'offline';
  paperLevel: number; // 0-100%
  firmware: string;
  softwareVersion?: string;
  isLocked: boolean;
  location?: {
    lat: number;
    lng: number;
    address?: string;
    city?: string;
  };
}

export interface Transaction {
  id: string;
  amount: number;
  currency: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  date: string;
  gateway: GatewayId;
  paymentMethod: PaymentMethod;
  terminalId: string;
  branch: string;
  cashier: string;
  status: TransactionStatus;
  settlementStatus: 'settled' | 'pending_clearing' | 'reconciled';
  fee: number;
  accountingRef: string;
  inventorySynced: boolean;
  items?: { name: string; qty: number; price: number }[];
  refundReason?: string;
  riskScore?: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  branch: string;
  cost: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customer: string;
  amount: number;
  outstanding: number;
  dueDate: string;
  status: 'paid' | 'partial' | 'unpaid' | 'pending';
  description: string;
  branch: string;
}

export interface SmartRoutingRule {
  id: string;
  name: string;
  country: string;
  currency: string;
  paymentMethod: string;
  recommendedGateway: GatewayId;
  fallbackGateway: GatewayId;
  active: boolean;
  rationale: string;
}

export interface ReconciliationItem {
  id: string;
  transactionId: string;
  terminalAmount: number;
  gatewayAmount: number;
  bankSettlement: number;
  accountingRecord: number;
  gatewayFee: number;
  matchStatus: 'matched' | 'discrepancy' | 'pending_bank' | 'failed';
  notes: string;
}

export type Terminal = TerminalDevice;
export type PaymentGateway = PaymentGatewayInfo;

export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertCategory =
  | 'terminal_offline'
  | 'low_battery'
  | 'unusual_activity'
  | 'gateway_failover'
  | 'paper_low'
  | 'low_stock'
  | 'system';

export interface MerchantAlert {
  id: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: string;
  terminalId?: string;
  terminalName?: string;
  inventoryItemId?: string;
  inventoryItemName?: string;
  branch?: string;
  isRead: boolean;
  isResolved: boolean;
  details?: {
    batteryLevel?: number;
    offlineDuration?: string;
    anomalyType?: string;
    riskScore?: number;
    amount?: number;
    cardBin?: string;
    flagReason?: string;
    sku?: string;
    currentStock?: number;
    reorderQty?: number;
    unitCost?: number;
  };
  actionLabel?: string;
  actionType?:
    | 'lock_terminal'
    | 'unlock_terminal'
    | 'ping_terminal'
    | 'charge_battery'
    | 'review_security'
    | 'reorder_stock'
    | 'dismiss';
}

export const BRANCHES = [
  'Lagos (Victoria Island)',
  'Abuja (Wuse II)',
  'Port Harcourt (GRA)',
  'Kano (Bompai)',
  'Kaduna (Barnawa)',
];
