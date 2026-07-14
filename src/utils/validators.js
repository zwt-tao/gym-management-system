/*
  表单校验工具 — 可复用的校验函数

  每个函数返回 { valid, message }：
  - valid = true 表示通过
  - message 仅在 valid = false 时有内容，可直接传给 toast.warning()

  用法：
  import { validatePhone, validateDateRange } from '@/utils/validators'
  const result = validatePhone(form.phone)
  if (!result.valid) { toast.warning(result.message); return }
*/

/**
 * 校验中国大陆手机号格式
 * 规则：1 开头，第二位 3-9，共 11 位数字
 */
export function validatePhone(phone) {
  if (!phone || !phone.trim()) {
    return { valid: false, message: '请输入手机号' }
  }
  const trimmed = phone.trim()
  if (!/^1[3-9]\d{9}$/.test(trimmed)) {
    return { valid: false, message: '请输入正确的 11 位手机号' }
  }
  return { valid: true, message: '' }
}

/**
 * 校验日期逻辑：结束日期不能早于开始日期
 * @param {string} startDate - 开始日期（YYYY-MM-DD）
 * @param {string} endDate - 结束日期（YYYY-MM-DD）
 */
export function validateDateRange(startDate, endDate) {
  if (!startDate || !endDate) {
    return { valid: false, message: '请选择完整的日期范围' }
  }
  if (new Date(endDate) < new Date(startDate)) {
    return { valid: false, message: '到期日期不能早于开卡日期' }
  }
  return { valid: true, message: '' }
}

/**
 * 校验必填字段
 * @param {Record<string, unknown>} data - 表单数据
 * @param {Array<{ key: string, label: string }>} fields - 需要校验的字段
 */
export function validateRequired(data, fields) {
  for (const { key, label } of fields) {
    const val = data[key]
    if (val === undefined || val === null || val === '') {
      return { valid: false, message: `请输入${label}` }
    }
  }
  return { valid: true, message: '' }
}

/**
 * 校验密码强度
 * @param {string} password - 密码
 * @param {number} minLength - 最小长度，默认 6
 */
export function validatePassword(password, minLength = 6) {
  if (!password || password.length < minLength) {
    return { valid: false, message: `密码长度不能少于 ${minLength} 位` }
  }
  return { valid: true, message: '' }
}

/**
 * 校验两次密码是否一致
 */
export function validatePasswordMatch(password, confirmPassword) {
  if (password !== confirmPassword) {
    return { valid: false, message: '两次输入的密码不一致' }
  }
  return { valid: true, message: '' }
}

/**
 * 校验课程价格
 */
export function validatePrice(price) {
  if (price === undefined || price === null || price === '') {
    return { valid: false, message: '请输入课程价格' }
  }
  const num = Number(price)
  if (isNaN(num) || num < 0) {
    return { valid: false, message: '请输入有效的价格（≥ 0）' }
  }
  return { valid: true, message: '' }
}

/**
 * 校验课程最大人数
 */
export function validateMaxStudents(count) {
  if (count === undefined || count === null || count === '') {
    return { valid: false, message: '请输入课程最大人数' }
  }
  const num = Number(count)
  if (isNaN(num) || num < 1 || !Number.isInteger(num)) {
    return { valid: false, message: '请输入有效的正整数' }
  }
  return { valid: true, message: '' }
}
