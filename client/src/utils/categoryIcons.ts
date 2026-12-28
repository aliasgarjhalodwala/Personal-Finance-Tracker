import React from 'react';
import {
  Utensils,
  Coffee,
  Pizza,
  Beer,
  Wine,
  Apple,
  Cake,
  IceCreamCone,
  Soup,
  Cookie,
  Car,
  Bus,
  Plane,
  Train,
  Fuel,
  Bike,
  Ship,
  Navigation,
  MapPin,
  Compass,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
  Package,
  Shirt,
  Watch,
  Glasses,
  FileText,
  Zap,
  Droplets,
  Wifi,
  Tv,
  Phone,
  Shield,
  Key,
  Receipt,
  Flame,
  Gamepad2,
  Film,
  Music,
  Camera,
  Ticket,
  Clapperboard,
  Headphones,
  Sparkles,
  Palette,
  HeartPulse,
  Dumbbell,
  Activity,
  Pill,
  Stethoscope,
  Smile,
  Baby,
  GraduationCap,
  Briefcase,
  Laptop,
  BookOpen,
  Award,
  PenTool,
  Bookmark,
  Building,
  Wallet,
  CreditCard,
  TrendingUp,
  PiggyBank,
  Coins,
  DollarSign,
  BadgePercent,
  Landmark,
  Home,
  Bed,
  Armchair,
  Dog,
  Cat,
  Flower2,
  TreePine,
  Gift,
  Heart,
  Users,
  MoreHorizontal,
  Star,
  HelpCircle,
  Folder,
  LucideIcon
} from 'lucide-react';

export interface IconDefinition {
  id: string;
  name: string;
  icon: LucideIcon;
  category: string;
}

export const CATEGORY_ICON_DEFINITIONS: IconDefinition[] = [
  // Food & Dining
  { id: 'utensils', name: 'Restaurant / Dining', icon: Utensils, category: 'Food & Dining' },
  { id: 'coffee', name: 'Coffee & Cafe', icon: Coffee, category: 'Food & Dining' },
  { id: 'pizza', name: 'Fast Food / Pizza', icon: Pizza, category: 'Food & Dining' },
  { id: 'beer', name: 'Bar & Pubs', icon: Beer, category: 'Food & Dining' },
  { id: 'wine', name: 'Wine & Drinks', icon: Wine, category: 'Food & Dining' },
  { id: 'apple', name: 'Fruits & Veggies', icon: Apple, category: 'Food & Dining' },
  { id: 'cake', name: 'Bakery & Dessert', icon: Cake, category: 'Food & Dining' },
  { id: 'ice-cream-cone', name: 'Ice Cream', icon: IceCreamCone, category: 'Food & Dining' },
  { id: 'soup', name: 'Breakfast & Meals', icon: Soup, category: 'Food & Dining' },
  { id: 'cookie', name: 'Snacks & Treats', icon: Cookie, category: 'Food & Dining' },

  // Transport & Travel
  { id: 'car', name: 'Car & Taxi', icon: Car, category: 'Transport & Travel' },
  { id: 'fuel', name: 'Gas / Fuel', icon: Fuel, category: 'Transport & Travel' },
  { id: 'bus', name: 'Bus & Transit', icon: Bus, category: 'Transport & Travel' },
  { id: 'train', name: 'Train & Metro', icon: Train, category: 'Transport & Travel' },
  { id: 'plane', name: 'Flights & Aviation', icon: Plane, category: 'Transport & Travel' },
  { id: 'bike', name: 'Bicycle & Scooter', icon: Bike, category: 'Transport & Travel' },
  { id: 'ship', name: 'Cruise & Ferry', icon: Ship, category: 'Transport & Travel' },
  { id: 'map-pin', name: 'Hotel & Stay', icon: MapPin, category: 'Transport & Travel' },
  { id: 'navigation', name: 'Roadtrip & Travel', icon: Navigation, category: 'Transport & Travel' },
  { id: 'compass', name: 'Adventure & Tour', icon: Compass, category: 'Transport & Travel' },

  // Shopping & Lifestyle
  { id: 'shopping-bag', name: 'Shopping Mall', icon: ShoppingBag, category: 'Shopping' },
  { id: 'shopping-cart', name: 'Groceries & Mart', icon: ShoppingCart, category: 'Shopping' },
  { id: 'store', name: 'Supermarket / Store', icon: Store, category: 'Shopping' },
  { id: 'tag', name: 'Discounts & Sales', icon: Tag, category: 'Shopping' },
  { id: 'package', name: 'Online Delivery', icon: Package, category: 'Shopping' },
  { id: 'shirt', name: 'Apparel & Clothing', icon: Shirt, category: 'Shopping' },
  { id: 'watch', name: 'Jewelry & Accessories', icon: Watch, category: 'Shopping' },
  { id: 'glasses', name: 'Optics & Fashion', icon: Glasses, category: 'Shopping' },

  // Bills & Utilities
  { id: 'file-text', name: 'Bills & Invoices', icon: FileText, category: 'Bills & Utilities' },
  { id: 'zap', name: 'Electricity & Power', icon: Zap, category: 'Bills & Utilities' },
  { id: 'droplets', name: 'Water & Sewage', icon: Droplets, category: 'Bills & Utilities' },
  { id: 'wifi', name: 'Internet & Broadband', icon: Wifi, category: 'Bills & Utilities' },
  { id: 'phone', name: 'Mobile Recharge', icon: Phone, category: 'Bills & Utilities' },
  { id: 'tv', name: 'Cable & OTT', icon: Tv, category: 'Bills & Utilities' },
  { id: 'flame', name: 'Gas Cylinder / Heating', icon: Flame, category: 'Bills & Utilities' },
  { id: 'shield', name: 'Insurance & Security', icon: Shield, category: 'Bills & Utilities' },
  { id: 'key', name: 'Rent & Maintenance', icon: Key, category: 'Bills & Utilities' },
  { id: 'receipt', name: 'Taxes & Government', icon: Receipt, category: 'Bills & Utilities' },

  // Entertainment & Leisure
  { id: 'gamepad-2', name: 'Gaming', icon: Gamepad2, category: 'Entertainment' },
  { id: 'film', name: 'Movies & Cinema', icon: Film, category: 'Entertainment' },
  { id: 'music', name: 'Music & Streaming', icon: Music, category: 'Entertainment' },
  { id: 'headphones', name: 'Audio & Podcasts', icon: Headphones, category: 'Entertainment' },
  { id: 'camera', name: 'Photography', icon: Camera, category: 'Entertainment' },
  { id: 'ticket', name: 'Events & Concerts', icon: Ticket, category: 'Entertainment' },
  { id: 'clapperboard', name: 'Theater & Shows', icon: Clapperboard, category: 'Entertainment' },
  { id: 'sparkles', name: 'Party & Celebration', icon: Sparkles, category: 'Entertainment' },
  { id: 'palette', name: 'Arts & Crafts', icon: Palette, category: 'Entertainment' },

  // Health & Fitness
  { id: 'heart-pulse', name: 'Medical & Clinic', icon: HeartPulse, category: 'Health & Fitness' },
  { id: 'dumbbell', name: 'Gym & Fitness', icon: Dumbbell, category: 'Health & Fitness' },
  { id: 'activity', name: 'Sports & Training', icon: Activity, category: 'Health & Fitness' },
  { id: 'pill', name: 'Pharmacy & Meds', icon: Pill, category: 'Health & Fitness' },
  { id: 'stethoscope', name: 'Doctor Consultation', icon: Stethoscope, category: 'Health & Fitness' },
  { id: 'smile', name: 'Dental & Wellness', icon: Smile, category: 'Health & Fitness' },
  { id: 'baby', name: 'Baby & Childcare', icon: Baby, category: 'Health & Fitness' },

  // Education & Work
  { id: 'graduation-cap', name: 'Tuition & University', icon: GraduationCap, category: 'Education & Work' },
  { id: 'book-open', name: 'Books & Learning', icon: BookOpen, category: 'Education & Work' },
  { id: 'briefcase', name: 'Career & Office', icon: Briefcase, category: 'Education & Work' },
  { id: 'laptop', name: 'Software & Freelance', icon: Laptop, category: 'Education & Work' },
  { id: 'building', name: 'Office & Workspace', icon: Building, category: 'Education & Work' },
  { id: 'award', name: 'Courses & Certification', icon: Award, category: 'Education & Work' },
  { id: 'pen-tool', name: 'Stationery & Design', icon: PenTool, category: 'Education & Work' },

  // Finance & Income
  { id: 'wallet', name: 'Salary & Wages', icon: Wallet, category: 'Finance & Income' },
  { id: 'credit-card', name: 'Card Payments', icon: CreditCard, category: 'Finance & Income' },
  { id: 'trending-up', name: 'Investments & Stocks', icon: TrendingUp, category: 'Finance & Income' },
  { id: 'piggy-bank', name: 'Savings & Deposits', icon: PiggyBank, category: 'Finance & Income' },
  { id: 'coins', name: 'Crypto & Dividends', icon: Coins, category: 'Finance & Income' },
  { id: 'dollar-sign', name: 'Foreign Exchange / Cash', icon: DollarSign, category: 'Finance & Income' },
  { id: 'badge-percent', name: 'Interest & Cashback', icon: BadgePercent, category: 'Finance & Income' },
  { id: 'landmark', name: 'Bank Transfer & Grants', icon: Landmark, category: 'Finance & Income' },

  // Home & Living
  { id: 'home', name: 'Home & Housing', icon: Home, category: 'Home & Living' },
  { id: 'bed', name: 'Furniture & Decor', icon: Bed, category: 'Home & Living' },
  { id: 'armchair', name: 'Living Room & Comfort', icon: Armchair, category: 'Home & Living' },
  { id: 'dog', name: 'Pet Care & Supplies', icon: Dog, category: 'Home & Living' },
  { id: 'cat', name: 'Cat & Small Pets', icon: Cat, category: 'Home & Living' },
  { id: 'flower-2', name: 'Garden & Plants', icon: Flower2, category: 'Home & Living' },
  { id: 'tree-pine', name: 'Outdoors & Nature', icon: TreePine, category: 'Home & Living' },
  { id: 'gift', name: 'Gifts & Donations', icon: Gift, category: 'Home & Living' },
  { id: 'heart', name: 'Charity & Family', icon: Heart, category: 'Home & Living' },
  { id: 'users', name: 'Family & Social', icon: Users, category: 'Home & Living' },

  // General
  { id: 'more-horizontal', name: 'Other / Miscellaneous', icon: MoreHorizontal, category: 'General' },
  { id: 'star', name: 'Favorites / Special', icon: Star, category: 'General' },
  { id: 'help-circle', name: 'Uncategorized', icon: HelpCircle, category: 'General' },
  { id: 'folder', name: 'Archive & Documents', icon: Folder, category: 'General' }
];

export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = CATEGORY_ICON_DEFINITIONS.reduce(
  (acc, item) => {
    acc[item.id] = item.icon;
    return acc;
  },
  {} as Record<string, LucideIcon>
);

export const PRESET_CATEGORY_COLORS = [
  '#EA580C', // Orange
  '#F97316', // Bright Orange
  '#F59E0B', // Amber
  '#EAB308', // Yellow
  '#84CC16', // Lime
  '#10B981', // Emerald
  '#059669', // Deep Green
  '#14B8A6', // Teal
  '#06B6D4', // Cyan
  '#0284C7', // Sky Blue
  '#3B82F6', // Blue
  '#2563EB', // Royal Blue
  '#6366F1', // Indigo
  '#8B5CF6', // Purple
  '#7C3AED', // Violet
  '#6D28D9', // Deep Violet
  '#D946EF', // Fuchsia
  '#EC4899', // Pink
  '#F43F5E', // Rose
  '#EF4444', // Red
  '#DC2626', // Crimson
  '#78350F', // Brown
  '#64748B', // Slate
  '#0F172A'  // Midnight
];
