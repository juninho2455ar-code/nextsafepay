'use client'

import * as React from 'react'

interface IconSvgProps {
  size?: number
  width?: number
  height?: number
  className?: string
}

export const Logo: React.FC<IconSvgProps> = ({
  size = 38,
  width,
  height,
  className,
  ...props
}) => {
  const logoWidth = width || size
  const logoHeight = height || size

  return (
    <img
      src="/nextsafe.webp"
      alt="Logotipo NextSafePay"
      className={`shrink-0 object-contain ${className ?? ''}`}
      width={logoWidth}
      height={logoHeight}
      {...props}
    />
  )
}
