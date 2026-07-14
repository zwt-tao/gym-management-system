import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import prettier from 'eslint-config-prettier'
import globals from 'globals'

export default [
  // 全局忽略
  {
    ignores: [
      'node_modules/',
      'dist/',
      '学习笔记/',
      '学习笔记.md',
      'server/data/',
    ],
  },

  // 基础 JS 推荐规则
  js.configs.recommended,

  // Vue 3 基础规则
  ...pluginVue.configs['flat/essential'],

  // 关闭与 Prettier 冲突的规则
  prettier,

  // 项目全局设置
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': 'off',
      'vue/multi-word-component-names': 'off',
      'vue/no-reserved-component-names': 'off',
    },
  },
]
