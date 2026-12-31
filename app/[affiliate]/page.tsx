import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { validateAffiliateCode } from '@/lib/wallet'
import SetCookieAndRedirect from './set-cookie-client'

export default async function AffiliateRedirectPage({ params }: { params: Promise<{ affiliate: string }> }) {
    const { affiliate } = await params
    const affiliateCode = affiliate.toLowerCase().trim()


    const staticFiles = ['favicon.ico', 'robots.txt', 'sitemap.xml', 'manifest.json', 'favicon.svg', 'icon.svg']
    const staticExtensions = ['.ico', '.svg', '.png', '.jpg', '.jpeg', '.json', '.txt', '.xml', '.webp']

    if (staticFiles.includes(affiliateCode) || staticExtensions.some(ext => affiliateCode.endsWith(ext))) {
        notFound()
    }


    try {
        const check = await validateAffiliateCode(affiliateCode)

        if (check.valid && check.data) {



            return <SetCookieAndRedirect code={check.data.code} name={check.data.name} />
        }
    } catch (error) {
        console.error('Erro ao verificar afiliado:', error)
    }


    notFound()
}
