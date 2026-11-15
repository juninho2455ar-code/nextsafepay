'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

type PixQrImageProps = {
  payload: string
  alt?: string
  className?: string
  fallbackUrl?: string
}

export function PixQrImage({ payload, alt = 'QR Code Pix', className, fallbackUrl }: PixQrImageProps) {
  const [image, setImage] = useState('')

  useEffect(() => {
    let active = true
    setImage('')
    if (payload) {
      QRCode.toDataURL(payload, { errorCorrectionLevel: 'M', margin: 3, width: 320, color: { dark: '#111111', light: '#ffffff' } })
        .then(url => { if (active) setImage(url) })
        .catch(() => { if (active) setImage('') })
    }
    return () => { active = false }
  }, [payload])

  const src = image || (!payload ? fallbackUrl : '')
  if (!src) return <div role="status" className={className}>Gerando QR Code…</div>
  // The locally generated data URL carries exactly the Pix copy-and-paste payload.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} width={320} height={320} />
}
