import React from 'react';
import {
  FileSpreadsheet, BookOpen, Receipt, CreditCard, Wallet, Target,
  BarChart3, TrendingUp, Landmark, Scale, Building, Coins, Network,
  MonitorSmartphone, Utensils, ShoppingBag, Pill, Smartphone, Tablet,
  QrCode, Printer, Gift, Percent, Package, Warehouse, GitBranch,
  Truck, Binary, CalendarClock, ShieldAlert, ClipboardCheck, Contact,
  RefreshCw, UsersRound, UserPlus, Kanban, FileText, CheckSquare,
  Globe, Send, Award, FileCheck, PackageCheck, ExternalLink, Store,
  Grid, UserCheck, Clock, Banknote, FileCode, CheckCircle2,
  Workflow, PlusCircle, Stethoscope, UtensilsCrossed, Bed, Shirt,
  Tv, Boxes, Wrench, HardHat, Sparkles, BookMarked, Car,
  Briefcase, Building2, GraduationCap, Factory, Box, Layers,
  Calculator, Users, HelpCircle,
  ShoppingCart, Megaphone, Repeat, Headphones, FolderKanban,
  Settings, UserCog, Cpu, Share2, MessageSquare, CalendarCheck,
  ScanLine, FileSignature, BadgeCheck, Bot, Webhook, Dumbbell, Tractor,
  Flame, Tag, HeartHandshake, Ticket, Wifi, ShieldCheck, Code
} from 'lucide-react';

import { PaymentGatewayLogo } from './PaymentGatewayLogo';
import { BrandLogo } from './BrandLogo';

interface ModuleIconProps {
  name: string;
  className?: string;
}

export function isCustomLogoIcon(name: string): boolean {
  return name.startsWith('gw:') || name.startsWith('brand:');
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  FileSpreadsheet,
  BookOpen,
  Receipt,
  CreditCard,
  Wallet,
  Target,
  BarChart3,
  TrendingUp,
  Landmark,
  Scale,
  Building,
  Coins,
  Network,
  MonitorSmartphone,
  Utensils,
  ShoppingBag,
  Pill,
  Smartphone,
  Touchpad: Tablet,
  Tablet,
  QrCode,
  Printer,
  Gift,
  Percent,
  Package,
  Warehouse,
  GitBranch,
  Truck,
  FileDigit: Binary,
  CalendarClock,
  ShieldAlert,
  ClipboardCheck,
  Contact,
  RefreshCw,
  UsersRound,
  UserPlus,
  Kanban,
  FileText,
  CheckSquare,
  Globe,
  Send,
  Award,
  FileCheck,
  PackageCheck,
  ExternalLink,
  Store,
  Grid,
  UserCheck,
  Clock,
  Banknote,
  ReceiptText: FileCode,
  CheckCircle2,
  Workflow,
  Cross: PlusCircle,
  Stethoscope,
  UtensilsCrossed,
  Bed,
  Shirt,
  Tv,
  Boxes,
  Wrench,
  HardHat,
  Sparkles,
  BookMarked,
  Car,
  Briefcase,
  Building2,
  GraduationCap,
  Factory,
  Box,
  Layers,
  Calculator,
  Users,
  ShoppingCart,
  Megaphone,
  Repeat,
  Headphones,
  FolderKanban,
  Settings,
  UserCog,
  Cpu,
  Share2,
  MessageSquare,
  CalendarCheck,
  ScanLine,
  FileSignature,
  BadgeCheck,
  Bot,
  Webhook,
  Dumbbell,
  Tractor,
  Flame,
  Tag,
  HeartHandshake,
  Ticket,
  Wifi,
  ShieldCheck,
  Code
};

export const ModuleIcon: React.FC<ModuleIconProps> = ({ name, className = 'w-6 h-6' }) => {
  if (name.startsWith('gw:')) {
    return <PaymentGatewayLogo slug={name.slice(3)} className={className} />;
  }
  if (name.startsWith('brand:')) {
    return <BrandLogo slug={name.slice(6)} className={className} />;
  }
  const IconComponent = ICON_MAP[name] || HelpCircle;
  return <IconComponent className={className} />;
};
