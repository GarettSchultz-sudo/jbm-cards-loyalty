interface LogoProps {
  variant?: 'full' | 'mark' | 'text';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Logo({ variant = 'full', size = 'md', className = '' }: LogoProps) {
  const sizes = {
    sm: 120,
    md: 180,
    lg: 280,
  };

  const logoSize = sizes[size];

  const imageLogo = (
    <img
      src="/jbm_logo.jpg"
      alt="JBM Cards"
      width={logoSize}
      height={logoSize * 0.6}
      className={className}
      style={{ maxWidth: '100%', height: 'auto' }}
    />
  );

  if (variant === 'mark') {
    return imageLogo;
  }

  if (variant === 'text') {
    return imageLogo;
  }

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {imageLogo}
    </div>
  );
}

// Compact header logo
export function LogoCompact({ className = '' }: { className?: string }) {
  return (
    <img
      src="/jbm_logo.jpg"
      alt="JBM Cards"
      width={120}
      height={72}
      className={className}
      style={{ height: 'auto' }}
    />
  );
}
