'use client'

import { useEffect, useState } from 'react'
import { Analytics } from '@vercel/analytics/next'
import { COOKIE_CHANGE_EVENT, readCookieConsent } from './cookie-consent'

/** No optional analytics before the visitor explicitly accepts. */
export function ConsentAnalytics() {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const sync = () => setEnabled(readCookieConsent() === 'analytics')
    sync()
    window.addEventListener(COOKIE_CHANGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(COOKIE_CHANGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return enabled ? <Analytics /> : null
}
