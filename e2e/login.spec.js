import { test, expect } from '@playwright/test'

/*
  E2E 测试：登录流程
  覆盖场景：
  1. 正确账号密码登录 → 跳转到仪表盘
  2. 错误密码 → 显示错误提示
  3. 空表单 → 按钮禁用
*/

test.describe('登录页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('正确账号密码登录成功，跳转到仪表盘', async ({ page }) => {
    // 填写登录表单
    await page.fill('input[placeholder="请输入账号"]', 'admin')
    await page.fill('input[placeholder="请输入密码"]', '123456')

    // 点击登录按钮
    await page.click('button[type="submit"]')

    // 等待跳转到仪表盘
    await page.waitForURL('**/dashboard', { timeout: 10_000 })

    // 验证页面标题
    await expect(page.locator('.header__title')).toHaveText('仪表盘')
  })

  test('错误密码显示错误提示', async ({ page }) => {
    await page.fill('input[placeholder="请输入账号"]', 'admin')
    await page.fill('input[placeholder="请输入密码"]', 'wrongpassword')
    await page.click('button[type="submit"]')

    // 错误提示应出现
    await expect(page.locator('.login-form__error')).toBeVisible({ timeout: 5_000 })
  })

  test('空表单时登录按钮禁用', async ({ page }) => {
    const loginBtn = page.locator('button[type="submit"]')
    await expect(loginBtn).toBeDisabled()
  })

  test('登录页面显示演示账号提示', async ({ page }) => {
    await expect(page.locator('.login-card__hint')).toContainText('admin')
  })
})
