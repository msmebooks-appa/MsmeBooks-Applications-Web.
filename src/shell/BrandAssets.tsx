import React from 'react';

export const MSME_LOGO_SRC = '/assets/MsmeBooks%20Logo.png';
export const MSME_LOGO_DARK_SRC = '/assets/MsmeBooks%20Logo%20Dark.png';
export const MSME_ICON_SRC = '/assets/MsmeBooks%20Icon.png';

export type BrandSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type BrandSurface = 'light' | 'dark' | 'auto';

const ICON_SIZE_CLASSES: Record<BrandSize, string> = {
  xs: 'w-6 h-6',
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-11 h-11',
  xl: 'w-14 h-14',
};

const LOGO_HEIGHT_CLASSES: Record<BrandSize, string> = {
  xs: 'h-7',
  sm: 'h-9',
  md: 'h-11',
  lg: 'h-14',
  xl: 'h-16',
};

export interface MsmeIconProps {
  size?: BrandSize | number;
  className?: string;
  alt?: string;
  style?: React.CSSProperties;
}

/**
 * Official MsmeBooks square app icon (`/assets/MsmeBooks Icon.png`, transparent corners).
 */
export const MsmeIcon: React.FC<MsmeIconProps> = ({
  size = 'md',
  className = '',
  alt = 'MsmeBooks',
  style,
}) => {
  const hasExplicitDimensions = /\b(w-|h-|size-)/.test(className);
  const hasExplicitRadius = /\brounded\b|\brounded-/.test(className);
  const isNumericSize = typeof size === 'number';
  const sizeClass =
    !isNumericSize && !hasExplicitDimensions ? ICON_SIZE_CLASSES[size] : '';
  const radiusClass = hasExplicitRadius ? '' : 'rounded-[22%]';

  const mergedStyle: React.CSSProperties = {
    ...(isNumericSize ? { width: size, height: size } : {}),
    ...style,
  };

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${radiusClass} ${sizeClass} ${className}`.trim()}
      style={mergedStyle}
      data-no-translate="true"
    >
      <img
        src={MSME_ICON_SRC}
        alt={alt}
        className="w-full h-full object-contain pointer-events-none"
        draggable={false}
        decoding="async"
      />
    </span>
  );
};

export interface MsmeLogoProps {
  size?: BrandSize;
  height?: number;
  surface?: BrandSurface;
  className?: string;
  imgClassName?: string;
  alt?: string;
}

/**
 * Official MsmeBooks horizontal brand logo (transparent background, no white pill).
 * - `surface="light"`: transparent logo with dark-navy tagline for light surfaces.
 * - `surface="dark"`: transparent logo with crisp light tagline for dark surfaces.
 * - `surface="auto"`: light variant in light mode, dark variant in dark mode (`html.dark`).
 */
export const MsmeLogo: React.FC<MsmeLogoProps> = ({
  size = 'md',
  height,
  surface = 'auto',
  className = '',
  imgClassName = '',
  alt = 'MsmeBooks',
}) => {
  const hasExplicitImgHeight = /\bh-/.test(imgClassName);
  const heightClass = !height && !hasExplicitImgHeight ? LOGO_HEIGHT_CLASSES[size] : '';
  const baseImgClass = `w-auto max-w-full object-contain ${heightClass} ${imgClassName}`.trim();

  return (
    <span
      className={`inline-flex items-center shrink-0 select-none ${className}`.trim()}
      data-no-translate="true"
    >
      {surface === 'auto' ? (
        <>
          <img
            src={MSME_LOGO_SRC}
            alt={alt}
            className={`${baseImgClass} block dark:hidden`.trim()}
            style={height ? { height } : undefined}
            draggable={false}
            decoding="async"
          />
          <img
            src={MSME_LOGO_DARK_SRC}
            alt={alt}
            className={`${baseImgClass} hidden dark:block`.trim()}
            style={height ? { height } : undefined}
            draggable={false}
            decoding="async"
          />
        </>
      ) : (
        <img
          src={surface === 'dark' ? MSME_LOGO_DARK_SRC : MSME_LOGO_SRC}
          alt={alt}
          className={`${baseImgClass} block`.trim()}
          style={height ? { height } : undefined}
          draggable={false}
          decoding="async"
        />
      )}
    </span>
  );
};
