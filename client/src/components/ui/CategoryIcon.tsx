import React from 'react';
import { Coffee, Car, MoreHorizontal, LucideIcon } from 'lucide-react';
import { CATEGORY_ICON_MAP } from '../../utils/categoryIcons';

interface CategoryIconProps {
  icon?: string;
  name?: string;
  color?: string;
  size?: number;
  className?: string;
  isBrand?: boolean;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  icon = 'more-horizontal',
  name = '',
  color = '#8b8d97',
  size = 20,
  className = ''
}) => {
  const box = Math.max(32, size + 22);
  const radius = Math.round(box * 0.34);
  const lowerName = name.toLowerCase();

  const wrapperStyle: React.CSSProperties = {
    width: box,
    height: box,
    borderRadius: radius,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  };

  if (lowerName.includes('starbucks')) {
    return (
      <div style={{ ...wrapperStyle, backgroundColor: '#006241', color: '#FFFFFF' }} className={className}>
        <Coffee size={Math.round(box * 0.46)} />
      </div>
    );
  }

  if (lowerName.includes('uber')) {
    return (
      <div style={{ ...wrapperStyle, backgroundColor: '#141413', color: '#FFFFFF' }} className={className}>
        <Car size={Math.round(box * 0.46)} />
      </div>
    );
  }

  if (lowerName.includes('zomato')) {
    return (
      <div style={{ ...wrapperStyle, backgroundColor: '#E23744', color: '#FFFFFF', fontWeight: 800, fontSize: Math.round(box * 0.4) }} className={className}>
        z
      </div>
    );
  }

  if (lowerName.includes('swiggy')) {
    return (
      <div style={{ ...wrapperStyle, backgroundColor: '#FC8019', color: '#FFFFFF', fontWeight: 800, fontSize: Math.round(box * 0.4) }} className={className}>
        S
      </div>
    );
  }

  if (lowerName.includes('amazon')) {
    return (
      <div style={{ ...wrapperStyle, backgroundColor: '#232F3E', color: '#FF9900', fontWeight: 800, fontSize: Math.round(box * 0.44) }} className={className}>
        a
      </div>
    );
  }

  const normalizedIconKey = icon.toLowerCase().trim().replace(/_/g, '-');
  const IconComponent: LucideIcon = CATEGORY_ICON_MAP[normalizedIconKey] || CATEGORY_ICON_MAP[icon] || MoreHorizontal;
  const isHex = color.startsWith('#') && color.length === 7;

  return (
    <div
      style={{
        ...wrapperStyle,
        backgroundColor: isHex ? `${color}1F` : 'var(--primary-light)',
        color
      }}
      className={`category-icon ${className}`.trim()}
    >
      <IconComponent size={size} strokeWidth={2} />
    </div>
  );
};
