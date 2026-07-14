<template>
  <Teleport to="body">
    <div class="toast-container" aria-live="polite">
      <TransitionGroup name="toast">
        <div
          v-for="t in toasts"
          :key="t.id"
          :class="['toast', `toast--${t.type}`]"
          @click="removeToast(t.id)"
        >
          <span class="toast__icon">{{ iconMap[t.type] }}</span>
          <span class="toast__message">{{ t.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { useToast } from '@/composables/useToast'

const { toasts, removeToast } = useToast()

const iconMap = {
  success: '✅',
  error:   '❌',
  warning: '⚠️',
  info:    'ℹ️',
}
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
  max-width: 420px;
}

.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  pointer-events: auto;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  animation: toast-slide-in 0.3s ease;
}

/* 各类型配色 */
.toast--success {
  background: rgba(16, 185, 129, 0.92);
  color: #fff;
}
.toast--error {
  background: rgba(239, 68, 68, 0.92);
  color: #fff;
}
.toast--warning {
  background: rgba(245, 158, 11, 0.92);
  color: #fff;
}
.toast--info {
  background: rgba(59, 130, 246, 0.92);
  color: #fff;
}

.toast__icon {
  font-size: 18px;
  flex-shrink: 0;
}
.toast__message {
  flex: 1;
}

/* 入场动画 */
@keyframes toast-slide-in {
  from {
    transform: translateX(120%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* TransitionGroup 动画类 */
.toast-enter-active {
  transition: all 0.3s ease;
}
.toast-leave-active {
  transition: all 0.25s ease;
}
.toast-enter-from {
  transform: translateX(120%);
  opacity: 0;
}
.toast-leave-to {
  transform: translateX(120%);
  opacity: 0;
}
.toast-move {
  transition: transform 0.25s ease;
}
</style>
