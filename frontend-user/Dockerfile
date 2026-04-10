# 构建阶段 - 使用跨平台基础镜像
FROM node:20-alpine AS builder

WORKDIR /app

# 复制依赖文件
COPY package*.json ./

# 安装依赖 - 使用npm install替代npm ci以解决lockfileVersion兼容性问题
RUN npm install --registry=https://registry.npmmirror.com --legacy-peer-deps

# 复制源代码
COPY . .

# 强制创建 .env 文件（覆盖可能存在的空文件）
RUN echo "VITE_AMAP_KEY=653c429aba599579cda9f51dba378b8e" > .env && \
    echo "VITE_AMAP_SECURITY_CODE=14167bf10e82da2cea84519f1fb3db6e" >> .env && \
    cat .env

# 构建项目
RUN npm run build

# 生产阶段 - 使用跨平台 nginx 镜像 (支持 ARM64 和 AMD64)
FROM nginx:alpine

# 安装 curl 用于健康检查
RUN apk add --no-cache curl

# 复制构建产物到 nginx 目录
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
