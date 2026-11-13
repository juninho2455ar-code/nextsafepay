let chromium
try { ({ chromium } = require('playwright')) }
catch { ({ chromium } = require('C:/Users/usuario/node_modules/playwright')) }
const fs = require('fs')
const path = require('path')
const assert = require('assert')

const base = process.env.DASHBOARD_TEST_URL || 'http://localhost:3001'
const out = path.resolve(__dirname, '../.visual-check')
fs.mkdirSync(out, { recursive: true })

const mockUser = { _id: 'visual-test', fullName: 'Conta de teste', email: 'visual@example.com', emailVerified: true }
const wrap = data => ({ success: true, data })

async function main() {
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, acceptDownloads: true })
  await context.addInitScript(() => { localStorage.setItem('token', 'visual-test-only'); localStorage.setItem('nsp_cookie_choice_v1', 'essentials') })
  await context.route('**/api/proxy/**', route => {
    const url = route.request().url()
    let json = { success: true, data: {} }
    if (url.includes('/v1/auth/me')) json = { success: true, user: mockUser }
    else if (url.includes('/v1/announcements/current')) json = wrap(null)
    else if (url.includes('/v1/user/balance')) json = wrap({ balance: { total: 0, pendingPayments: 0, totalWithPending: 0, providerBalances: {} }, statistics: { totalReceived: 0, totalFees: 0, completedPayments: 0, pendingPayments: 0, totalPayments: 0 }, disputes: { total: 0, pending: 0, totalDisputedAmount: 0, totalBlockedAmount: 0 }, limits: { daily: 0, dailyUsed: 0, dailyRemaining: 0, monthly: 0, monthlyUsed: 0, monthlyRemaining: 0, perTransaction: 0 } })
    else if (url.includes('/v1/payment/list')) {
      const payments = process.env.DASHBOARD_SAMPLE_SALES === '1' ? [
        { id: 'sale-today', value: 2500, status: 'PAID', description: 'Venda recente', createdAt: new Date().toISOString() },
        { id: 'sale-old', value: 3000, status: 'PAID', description: 'Venda antiga', createdAt: new Date(Date.now() - 40 * 86400000).toISOString() },
      ] : []
      json = wrap({ payments, pagination: { total: payments.length, limit: 1000, offset: 0, hasMore: false }, statistics: { total: payments.length, completed: payments.length, pending: 0, totalValue: 0, totalNetValue: 0 } })
    }
    else if (url.includes('/v1/withdraw/list')) json = wrap({ withdraws: [], pagination: { total: 0, limit: 20, offset: 0, hasMore: false }, statistics: { total: 0, completed: 0, pending: 0, failed: 0, totalValue: 0 } })
    else if (url.includes('/v1/user/transactions')) json = wrap({ transactions: [], pagination: { total: 0, page: 1, limit: 50, totalPages: 0, hasMore: false } })
    else if (url.includes('/v1/user/get')) json = wrap({ id: 'visual-test', name: 'Conta de teste', email: mockUser.email, balance: 0, plan: {}, limits: {}, planDates: {} })
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(json) })
  })
  const page = await context.newPage()
  page.on('pageerror', error => console.error('pageerror:', error.stack || error.message))
  page.on('console', message => { if (message.type() === 'error') console.error('browser:', message.text().slice(0, 400)) })
  page.setDefaultNavigationTimeout(90000)
  const routes = process.env.DASHBOARD_ONLY_DESKTOP === '1' ? [] : process.env.DASHBOARD_MOBILE_ROUTE ? [process.env.DASHBOARD_MOBILE_ROUTE] : ['/dashboard', '/dashboard/deposit', '/dashboard/summary', '/dashboard/transactions', '/dashboard/settings']
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => {
      const app = document.querySelector('.nsp-mobile-app')
      return app && getComputedStyle(app).display !== 'none' && app.querySelector('.nsp-mobile-body')
    }, { timeout: 30000 })
    await page.waitForTimeout(2200)
    await page.waitForFunction(() => {
      const app = document.querySelector('.nsp-mobile-app')
      return app && getComputedStyle(app).display !== 'none'
    })
    const name = new URL(base + route).pathname.split('/').pop() || 'home'
    const info = await page.evaluate(() => ({
      title: document.title,
      mobileVisible: !!document.querySelector('.nsp-mobile-app') && getComputedStyle(document.querySelector('.nsp-mobile-app')).display !== 'none',
      oldVisible: !!document.querySelector('[data-dashboard-shell] > div.flex.h-screen') && getComputedStyle(document.querySelector('[data-dashboard-shell] > div.flex.h-screen')).display !== 'none',
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
      headings: [...document.querySelectorAll('.nsp-mobile-app h1')].map(x => x.textContent),
    }))
    await page.screenshot({ path: path.join(out, name + '-mobile.png'), fullPage: false, timeout: 60000 })
    console.log(name, JSON.stringify(info))
    assert.equal(info.mobileVisible, true, `${name}: a interface mobile deve estar visível`)
    assert.equal(info.oldVisible, false, `${name}: a interface desktop deve estar oculta`)
    assert.equal(info.horizontalOverflow, false, `${name}: há rolagem horizontal indesejada`)
    if (name === 'summary') {
      await page.waitForTimeout(4000)
      await page.getByRole('button', { name: 'Saídas' }).click()
      assert.match(await page.getByRole('button', { name: 'Saídas' }).getAttribute('class'), /active/)
      const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /CSV/ }).click()])
      assert.equal(download.suggestedFilename(), 'nextsafepay-extrato.csv')
    }
    if (name === 'transactions') {
      await page.getByRole('button', { name: 'Hoje' }).click()
      assert.match(await page.locator('.nsp-mobile-balance').innerText(), /Hoje/)
      if (process.env.DASHBOARD_SAMPLE_SALES === '1') {
        assert.match(await page.locator('.nsp-mobile-balance').innerText(), /25,00/)
        await page.getByRole('button', { name: 'Tudo' }).click()
        assert.match(await page.locator('.nsp-mobile-balance').innerText(), /55,00/)
      }
    }
  }
  await page.setViewportSize({ width: 1366, height: 768 })
  const desktopRoutes = process.env.DASHBOARD_DESKTOP_ROUTE ? [process.env.DASHBOARD_DESKTOP_ROUTE] : ['/dashboard', '/dashboard/summary', '/dashboard/transactions', '/dashboard/deposit', '/dashboard/transfer', '/dashboard/credentials', '/dashboard/affiliates-program']
  for (const route of desktopRoutes) {
    await page.goto(base + route, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('main[data-dashboard]', { timeout: 30000 })
    await page.waitForTimeout(4000)
    const name = new URL(base + route).pathname.split('/').pop() || 'home'
    const info = await page.evaluate(() => ({
      mobileVisible: !!document.querySelector('.nsp-mobile-app') && getComputedStyle(document.querySelector('.nsp-mobile-app')).display !== 'none',
      oldVisible: !!document.querySelector('[data-dashboard-shell] > div.flex.h-screen') && getComputedStyle(document.querySelector('[data-dashboard-shell] > div.flex.h-screen')).display !== 'none',
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
    }))
    assert.equal(info.mobileVisible, false, `${name}: a interface mobile deve estar oculta no desktop`)
    assert.equal(info.oldVisible, true, `${name}: a interface desktop deve estar visível`)
    assert.equal(info.horizontalOverflow, false, `${name}: há rolagem horizontal indesejada`)
    console.log(name + '-desktop', JSON.stringify(info))
    await page.screenshot({ path: path.join(out, name + '-desktop.png'), fullPage: false, timeout: 60000 })
  }
  if (process.env.DASHBOARD_INTERACTIONS === '1') {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(base + '/dashboard', { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.nsp-mobile-wallet')
    await page.getByRole('link', { name: 'Receber', exact: true }).click()
    await page.waitForURL('**/dashboard/deposit?create=1')
    assert.equal(await page.locator('[data-mobile-replaced]').getAttribute('data-mobile-replaced'), 'false')
    console.log('mobile-receber', 'formulário real aberto')
    await page.goto(base + '/dashboard/settings', { waitUntil: 'domcontentloaded' })
    await page.getByRole('link', { name: 'Segurança e 2FA' }).click()
    await page.waitForURL('**/dashboard/settings?tab=security')
    assert.equal(await page.locator('[data-mobile-replaced]').getAttribute('data-mobile-replaced'), 'false')
    console.log('mobile-seguranca', 'aba real aberta')
  }
  await browser.close()
}
main().catch(error => { console.error(error); process.exit(1) })
