import React from 'react';
import {
  Utensils,
  Car,
  ShoppingBag,
  FileText,
  Gamepad2,
  HeartPulse,
  GraduationCap,
  Home,
  Wallet,
  Laptop,
  Building,
  TrendingUp,
  Gift,
  MoreHorizontal,
  Coffee,
  Zap,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign
} from 'lucide-react';

interface CategoryIconProps {
  icon?: string;
  name?: string;
  color?: string;
  size?: number;
  className?: string;
  isBrand?: boolean;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  icon,
  name = '',
  color = '#64748B',
  size = 20,
  className = ''
}) => {
  const lowerName = name.toLowerCase();

  // Custom Brand Badges matching Screenshots 1, 2, 5
  if (lowerName.includes('starbucks')) {
    return (
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: '#006241',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFFFFF'
        }}
        className={className}
      >
        <Coffee size={22} />
      </div>
    );
  }

  if (lowerName.includes('uber')) {
    return (
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: '#000000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFFFFF'
        }}
        className={className}
      >
        <Car size={22} />
      </div>
    );
  }

  if (lowerName.includes('zomato')) {
    return (
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: '#E23744',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFFFFF',
          fontWeight: 800,
          fontSize: 16
        }}
        className={className}
      >
        z
      </div>
    );
  }

  if (lowerName.includes('swiggy')) {
    return (
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: '#FC8019',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFFFFF',
          fontWeight: 800,
          fontSize: 16
        }}
        className={className}
      >
        S
      </div>
    );
  }

  if (lowerName.includes('amazon')) {
    return (
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: '#232F3E',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FF9900',
          fontWeight: 800,
          fontSize: 18
        }}
        className={className}
      >
        a
      </div>
    );
  }

  if (lowerName.includes('freelance')) {
    return (
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: '#ECFDF5',
          border: '1px solid #10B981',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#10B981'
        }}
        className={className}
      >
        <ArrowUpRight size={22} />
      </div>
    );
  }

  if (lowerName.includes('electricity') || lowerName.includes('power')) {
    return (
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: '#EEF2FF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#6366F1'
        }}
        className={className}
      >
        <Zap size={22} />
      </div>
    );
  }

  const getIcon = () => {
    switch (icon || lowerName) {
      case 'utensils':
      case 'food':
        return <Utensils size={size} />;
      case 'car':
      case 'transport':
        return <Car size={size} />;
      case 'shopping-bag':
      case 'shopping':
        return <ShoppingBag size={size} />;
      case 'file-text':
      case 'bills':
        return <FileText size={size} />;
      case 'gamepad-2':
      case 'entertainment':
        return <Gamepad2 size={size} />;
      case 'heart-pulse':
      case 'health':
      case 'healthcare':
        return <HeartPulse size={size} />;
      case 'graduation-cap':
      case 'education':
        return <GraduationCap size={size} />;
      case 'home':
      case 'rent':
        return <Home size={size} />;
      case 'wallet':
      case 'salary':
        return <Wallet size={size} />;
      case 'laptop':
      case 'freelance':
        return <Laptop size={size} />;
      case 'building':
      case 'business':
        return <Building size={size} />;
      case 'trending-up':
      case 'investment':
        return <TrendingUp size={size} />;
      case 'gift':
        return <Gift size={size} />;
      default:
        return <MoreHorizontal size={size} />;
    }
  };

  return (
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: `${color}1A`, // 10% opacity background
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: color
      }}
      className={className}
    >
      {getIcon()}
    </div>
  );
};
