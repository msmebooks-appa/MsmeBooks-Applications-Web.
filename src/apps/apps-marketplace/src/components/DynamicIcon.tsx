import React from 'react';
import {
  Calculator,
  Store,
  Boxes,
  ShoppingCart,
  CreditCard,
  Landmark,
  FileText,
  Sparkles,
  Users,
  Megaphone,
  MessageSquare,
  UserCheck,
  Building2,
  Utensils,
  BarChart3,
  Truck,
  Gift,
  Network,
  ShieldCheck,
  Code,
  Layers,
  Briefcase,
  Warehouse,
  ShoppingBag,
  BedDouble,
  UtensilsCrossed,
  FileCheck,
  ScanLine,
  Award,
  Camera,
  HardHat,
  Cpu,
  Package,
  CheckCircle2,
} from 'lucide-react';
import { PaystackIcon, FlutterwaveIcon, StripeIcon, WhatsAppIcon, ShopifyIcon } from './Icons';

interface DynamicIconProps {
  name: string;
  className?: string;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'PaystackIcon':
      return <PaystackIcon className={className} />;
    case 'FlutterwaveIcon':
      return <FlutterwaveIcon className={className} />;
    case 'StripeIcon':
      return <StripeIcon className={className} />;
    case 'WhatsAppIcon':
      return <WhatsAppIcon className={className} />;
    case 'ShopifyIcon':
      return <ShopifyIcon className={className} />;
    case 'Calculator':
      return <Calculator className={className} />;
    case 'Store':
      return <Store className={className} />;
    case 'Boxes':
      return <Boxes className={className} />;
    case 'ShoppingCart':
      return <ShoppingCart className={className} />;
    case 'CreditCard':
      return <CreditCard className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'FileText':
      return <FileText className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Megaphone':
      return <Megaphone className={className} />;
    case 'MessageSquare':
      return <MessageSquare className={className} />;
    case 'UserCheck':
      return <UserCheck className={className} />;
    case 'Building2':
    case 'Building':
      return <Building2 className={className} />;
    case 'Utensils':
      return <Utensils className={className} />;
    case 'BarChart3':
      return <BarChart3 className={className} />;
    case 'Truck':
      return <Truck className={className} />;
    case 'Gift':
      return <Gift className={className} />;
    case 'Network':
      return <Network className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Code':
      return <Code className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'WarehouseIcon':
      return <Warehouse className={className} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} />;
    case 'BedDouble':
      return <BedDouble className={className} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed className={className} />;
    case 'FileCheck':
      return <FileCheck className={className} />;
    case 'ScanLine':
      return <ScanLine className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'Camera':
      return <Camera className={className} />;
    case 'HardHat':
      return <HardHat className={className} />;
    case 'BrainCircuit':
      return <Cpu className={className} />;
    case 'VanIcon':
      return <Truck className={className} />;
    case 'Cross':
      return <CheckCircle2 className={className} />;
    case 'Shirt':
      return <Package className={className} />;
    default:
      return <Package className={className} />;
  }
};
