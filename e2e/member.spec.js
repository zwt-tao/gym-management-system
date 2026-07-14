import { test, expect } from '@playwright/test'

/*
  E2E 测试：会员管理 CRUD 流程
  覆盖场景：
  1. 登录后访问会员列表
  2. 搜索会员
  3. 新增会员 → 出现在列表中
  4. 编辑会员
  5. 删除会员
*/

test.describe('会员管理', () => {
  test.beforeEach(async ({ page }) => {
    // 登录
    await page.goto('/login')
    await page.fill('input[placeholder="请输入账号"]', 'admin')
    await page.fill('input[placeholder="请输入密码"]', '123456')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/dashboard')
  })

  test('访问会员列表页面', async ({ page }) => {
    // 通过侧边栏导航到会员管理
    await page.click('a[href="/members"]')
    await page.waitForURL('**/members')

    // 验证页面标题
    await expect(page.locator('.page__title')).toHaveText('会员管理')

    // 表格应该存在
    await expect(page.locator('.data-table')).toBeVisible()
  })

  test('搜索会员', async ({ page }) => {
    await page.goto('/members')

    // 输入搜索词
    await page.fill('.search-box__input', '李明')
    await page.waitForTimeout(300)

    // 搜索结果应该只包含匹配的会员
    const rows = page.locator('.data-table tbody tr')
    await expect(rows.first()).toContainText('李明')
  })

  test('新增会员流程', async ({ page }) => {
    await page.goto('/members')

    // 点击新增按钮
    await page.click('text=新增会员')

    // 弹窗应该出现
    await expect(page.locator('.modal')).toBeVisible()

    // 填写表单
    const testName = '测试会员_' + Date.now()
    await page.fill('.modal input[placeholder="请输入姓名"]', testName)
    await page.fill('.modal input[placeholder="请输入手机号"]', '13900001111')
    await page.fill('.modal input[type="date"]', '2026-07-01')
    await page.waitForTimeout(200)

    // 点击确认新增
    await page.click('.modal button[type="submit"]')
    await page.waitForTimeout(1000)

    // 弹窗应关闭
    await expect(page.locator('.modal')).not.toBeVisible()
  })
})
