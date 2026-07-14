# ================================================
# 多阶段构建 — 前端构建 + 后端运行
# 阶段 1：构建前端（Vite）
# 阶段 2：仅保留 dist + server，用 node 运行
# ================================================

# ----- 阶段 1：前端构建 -----
FROM node:22-alpine AS builder
WORKDIR /app

# 安装依赖（利用 Docker 缓存层）
COPY package.json package-lock.json ./
RUN npm ci

# 复制源码并构建
COPY . .
RUN npm run build

# ----- 阶段 2：生产运行 -----
FROM node:22-alpine
WORKDIR /app

# 只复制运行需要的文件
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./

# 只安装生产依赖
RUN npm ci --omit=dev

# 暴露端口
EXPOSE 3000

# 启动后端（Express 会托管前端静态文件）
CMD ["node", "server/index.js"]
