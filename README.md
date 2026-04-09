# 上海街镇数据可视化大屏

> ⚠️ **重要提示**：本项目需要配置高德地图 API Key 才能显示地图底图。请参考下方「高德地图 API Key 配置」章节进行配置。

## How to Run

### One-Click Start (Recommended)

**Windows:**
```bash
start.bat
```

**Linux/macOS:**
```bash
chmod +x start.sh
./start.sh
```

> The one-click scripts will automatically remove existing containers before starting new ones to avoid conflicts.

### Manual Start

```bash
# Start
docker-compose up --build -d

# Check status
docker-compose ps

# Stop
docker-compose down
```

## Services

| 服务 | 端口 | 说明 |
|-----|------|-----|
| frontend-user | 8081 | 可视化大屏 |

打开浏览器访问 http://localhost:8081

## 测试账号

无，本项目为纯前端展示，不需要登录。

## 题目内容

帮我使用vue3 ts thressjs 高德地图创建一个大屏项目 要求 大屏要展示上海街镇板块 街镇范围经纬度现在没有 你可以编造一点   要炫酷一点

---

## 项目说明

一个上海街镇数据展示的大屏项目，可以在地图上查看各个街镇的位置、人口、面积、GDP 等信息。

### 技术栈

- Vue 3 + TypeScript
- 高德地图 JS API 2.0（AMap SDK）
- Three.js（3D 渲染 + 粒子特效）
- Vite 打包
- Vitest 单元测试
- ESLint 代码检查
- Docker + Nginx 部署

### 功能特性

- 高德地图 3D 视图展示上海街镇分布
- Three.js GLCustomLayer 实现 3D 街镇柱状图
- 街镇多边形边界显示，高度根据 GDP 动态计算
- 粒子特效背景叠加
- 地图自动旋转动画
- 点击街镇弹出详情（坐标、人口、面积、GDP）
- 左侧面板：街镇概览统计 + GDP 排行榜
- 右侧面板：人口分布饼图（动态计算）+ 重点指标
- 底部面板：各街镇经纬度坐标详情
- 响应式布局，支持手机端访问（侧边栏可收起）

### 高德地图 API Key 配置

> ⚠️ **重要提示**：项目已内置测试用 Key，可直接运行。正式环境请替换为自己的 Key。

**当前测试 Key（仅供测试）：**
- JS API Key: `653c429aba599579cda9f51dba378b8e`
- 安全密钥: `14167bf10e82da2cea84519f1fb3db6e`

**正式环境配置步骤：**

1. 访问 [高德开放平台](https://lbs.amap.com/) 注册账号
2. 进入控制台 → 应用管理 → 创建新应用
3. 添加 Key，服务平台选择「Web端(JS API)」
4. 修改以下文件中的 Key：
   - `frontend-user/.env`
   - `frontend-user/.env.example`
   - `frontend-user/Dockerfile`（第14行）
5. 重新构建项目：`docker-compose build --no-cache && docker-compose up -d`

**常见问题：**
- `USER_DAILY_QUERY_OVER_LIMIT` - API 调用次数超限，请等待次日重置或更换 Key
- `INVALID_USER_KEY` - Key 无效，请检查是否正确配置
- 地图空白 - 请检查浏览器控制台错误信息

### 目录结构

```
├── frontend-user/           # 前端项目
│   ├── src/
│   │   ├── components/      # Vue 组件
│   │   │   ├── AMapContainer.vue  # 高德地图容器
│   │   │   ├── Header.vue         # 顶部标题
│   │   │   ├── LeftPanel.vue      # 左侧数据面板
│   │   │   ├── RightPanel.vue     # 右侧数据面板
│   │   │   ├── BottomPanel.vue    # 底部面板
│   │   │   └── DistrictDetail.vue # 街镇坐标详情
│   │   ├── composables/     # Vue Composables
│   │   │   ├── useAMap.ts         # 高德地图逻辑
│   │   │   └── useThreeScene.ts   # Three.js 场景逻辑
│   │   ├── types/           # TypeScript 类型声明
│   │   │   └── amap.d.ts          # 高德地图类型
│   │   ├── utils/           # 工具函数
│   │   │   ├── geometry.ts        # 几何计算（含边界判定）
│   │   │   ├── logger.ts          # 日志分级工具
│   │   │   └── __tests__/         # 单元测试
│   │   ├── data/
│   │   │   └── shanghaiDistricts.ts  # 街镇数据（约180个街镇）
│   │   └── styles/
│   │       └── global.css         # 全局样式
│   ├── .env.example         # 环境变量示例（必须配置）
│   ├── .env.development     # 开发环境配置
│   ├── .env.production      # 生产环境配置
│   ├── .eslintrc.cjs        # ESLint 配置
│   ├── vitest.config.ts     # Vitest 测试配置
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

### 开发命令

```bash
cd frontend-user

# 安装依赖
npm install

# 本地开发
npm run dev

# 类型检查
npm run typecheck

# 代码检查
npm run lint

# 运行测试
npm run test

# 测试覆盖率
npm run test:coverage

# 开发环境构建
npm run build:dev

# 生产环境构建（含类型检查）
npm run build:prod
```

### 环境配置说明

| 文件 | 说明 |
|-----|------|
| `.env.example` | 环境变量示例，需复制为 `.env` 并填入实际值 |
| `.env.development` | 开发环境默认配置（日志级别 DEBUG） |
| `.env.production` | 生产环境默认配置（日志级别 WARN） |
| `.env` | 实际使用的配置文件（不提交到仓库） |

### 本地开发

```bash
cd frontend-user
cp .env.example .env
# 编辑 .env 填入您的高德地图 Key
npm install
npm run dev
```

然后打开 http://localhost:3000
