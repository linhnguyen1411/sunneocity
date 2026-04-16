import type { LucideIcon } from 'lucide-react';
import {
  Building2,
  Map,
  Home,
  Compass,
  Wind,
  Navigation,
  MapPin,
  ShieldCheck,
  FileText,
  CheckCircle2,
  CalendarDays,
  CreditCard,
  Wallet,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  building2: Building2,
  map: Map,
  home: Home,
  compass: Compass,
  wind: Wind,
  navigation: Navigation,
  'map-pin': MapPin,
  'shield-check': ShieldCheck,
  'file-text': FileText,
  'check-circle2': CheckCircle2,
  'calendar-days': CalendarDays,
  'credit-card': CreditCard,
  wallet: Wallet,
};

export function getCmsIcon(key: string): LucideIcon {
  return MAP[key] ?? Building2;
}

export const CMS_ICON_OPTIONS = Object.keys(MAP).sort();
