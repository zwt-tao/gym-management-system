/*
  CSV 导出工具 — 将数据转换为 CSV 文件并触发浏览器下载

  设计要点：
  1. BOM 头（\\uFEFF）— Excel 打开 UTF-8 CSV 需要这个才能正确显示中文
  2. 字段转义 — 包含逗号、引号、换行的字段用双引号包裹
  3. 列映射 — 调用方指定要导出的列（key + 中文列名），支持字段转换函数
  4. 零依赖 — 纯 JavaScript 实现，不需要任何第三方库

  用法：
    import { exportCSV, exportAllCSV } from '@/utils/export'
    exportCSV('会员数据', columns, members)
    exportAllCSV('综合报表', { 会员数据: { columns, data }, ... })
*/

/* CSV 字段转义 */
function escapeField(value) {
  const str = String(value ?? '')
  // 如果包含逗号、双引号或换行，需要引号包裹 + 内部引号转义
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"'
  }
  return str
}

/* 生成单表 CSV 内容（含列头 + 数据行） */
function generateCSV(columns, data) {
  // 列头行
  const header = columns.map((col) => escapeField(col.label)).join(',')
  // 数据行
  const rows = data.map((row) =>
    columns.map((col) => {
      const value = col.transform ? col.transform(row) : row[col.key]
      return escapeField(value)
    }).join(',')
  )
  return [header, ...rows].join('\r\n')  // \r\n 兼容 Windows/Excel
}

/* BOM 头 */
const BOM = '﻿'

/**
 * 导出单个 CSV 文件并触发下载
 * @param {string} filename - 文件名（不含扩展名）
 * @param {Array<{key: string, label: string, transform?: Function}>} columns - 列定义
 * @param {Array} data - 数据数组
 */
export function exportCSV(filename, columns, data) {
  const csv = BOM + generateCSV(columns, data)
  downloadFile(filename + '.csv', csv, 'text/csv;charset=utf-8;')
}

/**
 * 导出多个表到一个 ZIP 风格的合集（实际上是单个 CSV 文件，各表之间用空行分隔）
 * 浏览器端真正 ZIP 打包需要 JSZip 库，这里用分段 CSV 实现类似效果
 *
 * 更好的方案：导出多个独立文件
 * @param {string} prefix - 文件名前缀
 * @param {Object<string, {columns: Array, data: Array}>} sections - 各数据段
 */
export function exportAllCSV(prefix, sections) {
  const parts = []
  for (const [title, { columns, data }] of Object.entries(sections)) {
    parts.push(`=== ${title} ===`)
    parts.push(generateCSV(columns, data))
    parts.push('')  // 空行分隔
  }
  const csv = BOM + parts.join('\r\n')
  downloadFile(prefix + '.csv', csv, 'text/csv;charset=utf-8;')
}

/**
 * 触发浏览器下载
 */
function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  // 延迟释放 Object URL，确保浏览器已开始下载
  setTimeout(() => URL.revokeObjectURL(url), 100)
}
