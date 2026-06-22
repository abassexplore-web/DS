import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:3000'

test.describe('PursuitIQ — golden path', () => {
  test('dashboard loads with KPI cards', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`)
    await expect(page).toHaveTitle(/PursuitIQ/)
    await expect(page.getByText('Active opportunities').first()).toBeVisible()
    await expect(page.getByText('Pipeline value').first()).toBeVisible()
    await expect(page.getByText('Win rate').first()).toBeVisible()
  })

  test('sidebar navigation works for all routes', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`)
    const routes: [string, string][] = [
      ['/intel', '/intel'],
      ['/pricing', '/pricing'],
      ['/analytics', '/analytics'],
      ['/sources', '/sources'],
      ['/settings', '/settings'],
    ]
    for (const [path] of routes) {
      await page.goto(`${BASE}${path}`)
      await expect(page).toHaveURL(new RegExp(path))
      await expect(page.locator('aside')).toBeVisible()
    }
  })

  test('sidebar collapses to 72px and expands', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`)
    const sidebar = page.locator('aside')
    await expect(sidebar).toHaveCSS('width', '248px')
    // Use JS click to bypass the dev overlay portal
    await page.locator('aside').getByText('Collapse').dispatchEvent('click')
    await page.waitForTimeout(300)
    await expect(sidebar).toHaveCSS('width', '72px')
    // Re-expand: sidebar footer button is the only button now
    await page.locator('aside > div:last-child button').dispatchEvent('click')
    await page.waitForTimeout(300)
    await expect(sidebar).toHaveCSS('width', '248px')
  })

  test('discovery page: score rings and opportunities render', async ({ page }) => {
    await page.goto(`${BASE}/discovery`)
    // Header title visible
    await expect(page.getByRole('main').getByText(/Bid discovery|discovery/i).first()).toBeVisible()
    // At least one SVG circle (score ring)
    await expect(page.locator('svg circle').first()).toBeVisible()
  })

  test('opportunity detail: pursue decision records', async ({ page }) => {
    await page.goto(`${BASE}/discovery/OPP-4799`)
    await expect(page.getByText('Cybersecurity posture assessment').first()).toBeVisible()
    await page.locator('button').filter({ hasText: /Pursue/ }).first().click()
    await expect(page.getByText('Decision recorded').first()).toBeVisible()
  })

  test('pricing page: slider updates win probability', async ({ page }) => {
    await page.goto(`${BASE}/pricing`)
    const slider = page.locator('input[type="range"]')
    await slider.fill('6')
    await page.waitForTimeout(300)
    // The win probability metric div shows a percentage — match it anywhere on the page
    const body = await page.locator('body').innerText()
    const match = body.match(/Win probability[\s\S]{0,50}?(\d+)%/)
    expect(match).not.toBeNull()
    expect(parseInt(match![1])).toBeGreaterThan(60)
  })

  test('pricing: apply recommended price button works', async ({ page }) => {
    await page.goto(`${BASE}/pricing`)
    await page.getByRole('button', { name: /Apply recommended price/ }).click()
    // $8.4M appears in both the price display and the AI recommendation — first() is fine
    await expect(page.getByText('$8.4M').first()).toBeVisible()
  })

  test('sources: add modal opens and closes', async ({ page }) => {
    await page.goto(`${BASE}/sources`)
    await page.getByRole('button', { name: /Add bid source/ }).click()
    await expect(page.getByText('Source name')).toBeVisible()
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByText('Source name')).not.toBeVisible()
  })

  test('settings: all tabs switch content', async ({ page }) => {
    await page.goto(`${BASE}/settings`)
    await expect(page.getByText('Workspace profile')).toBeVisible()

    // Click Alerts tab (second button in the left card)
    await page.locator('.card').first().locator('button').nth(1).click()
    await expect(page.getByText('Alert preferences')).toBeVisible()

    // Integrations tab
    await page.locator('.card').first().locator('button').nth(2).click()
    await expect(page.getByText('Connected sources')).toBeVisible()

    // Team & roles tab
    await page.locator('.card').first().locator('button').nth(3).click()
    await expect(page.getByText('Team & roles').first()).toBeVisible()
  })

  test('copilot: section outline and editor visible', async ({ page }) => {
    await page.goto(`${BASE}/copilot`)
    await expect(page.getByText('Sections')).toBeVisible()
    // Executive summary appears at least once (in sidebar list)
    await expect(page.getByRole('button', { name: /Executive summary/ })).toBeVisible()
  })

  test('intel: competitor leaderboard renders', async ({ page }) => {
    await page.goto(`${BASE}/intel`)
    await expect(page.getByText('Competitor leaderboard')).toBeVisible()
    // Deloitte appears in the leaderboard row (use first() to avoid strict-mode)
    await expect(page.getByText('Deloitte').first()).toBeVisible()
  })

  test('analytics: forecast chart and sector rates visible', async ({ page }) => {
    await page.goto(`${BASE}/analytics`)
    await expect(page.getByText('Predictive pipeline forecast')).toBeVisible()
    await expect(page.getByText('Win rate by sector')).toBeVisible()
  })
})

test.describe('PursuitIQ — accessibility basics', () => {
  test('all pages have a visible page title in the topbar', async ({ page }) => {
    const routeExpected: [string, RegExp][] = [
      ['/dashboard', /Dashboard/i],
      ['/discovery', /Bid discovery/i],
      ['/pricing', /Pricing/i],
      ['/analytics', /Analytics/i],
      ['/settings', /Settings/i],
    ]
    for (const [route, titleRe] of routeExpected) {
      await page.goto(`${BASE}${route}`)
      // TopBar renders the title in a div inside <header>
      await expect(page.locator('header').getByText(titleRe).first()).toBeVisible()
    }
  })

  test('sidebar nav links have title attributes for accessibility', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`)
    const navLinks = page.locator('aside a[title]')
    await expect(navLinks.first()).toBeVisible()
    const count = await navLinks.count()
    expect(count).toBeGreaterThan(5)
  })
})
