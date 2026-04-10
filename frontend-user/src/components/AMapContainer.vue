<template>
  <div
    class="map-wrapper"
    @click="handleWrapperClick"
  >
    <div
      id="amap-container"
      class="map-container"
    />
    
    <!-- 展示模式切换 -->
    <div class="mode-switcher">
      <button
        v-for="mode in displayModes"
        :key="mode.value"
        class="mode-btn"
        :class="{ active: threeHook.currentMode.value === mode.value }"
        @click="switchMode(mode.value)"
      >
        {{ mode.label }}
      </button>
    </div>
    
    <!-- 信息弹窗 -->
    <transition name="popup">
      <div
        v-if="store.selectedDistrict.value"
        class="info-popup"
        @click="store.clearSelection()"
      >
        <div
          class="popup-content"
          @click.stop
        >
          <div
            class="popup-header"
            :style="{ borderColor: store.selectedDistrict.value.color }"
          >
            <span class="popup-title">{{ store.selectedDistrict.value.name }}</span>
            <button
              class="close-btn"
              @click="store.clearSelection()"
            >
              ×
            </button>
          </div>
          <div class="popup-body">
            <div class="info-row">
              <span class="label">📍 中心坐标</span>
              <span class="value">{{ store.selectedDistrict.value.center[0].toFixed(4) }}°E, {{ store.selectedDistrict.value.center[1].toFixed(4) }}°N</span>
            </div>
            <div class="info-row">
              <span class="label">👥 人口</span>
              <span
                class="value"
                :style="{ color: store.selectedDistrict.value.color }"
              >{{ (store.selectedDistrict.value.population / 10000).toFixed(1) }}万</span>
            </div>
            <div class="info-row">
              <span class="label">📐 面积</span>
              <span
                class="value"
                :style="{ color: store.selectedDistrict.value.color }"
              >{{ store.selectedDistrict.value.area }} km²</span>
            </div>
            <div class="info-row">
              <span class="label">💰 GDP</span>
              <span
                class="value"
                :style="{ color: store.selectedDistrict.value.color }"
              >{{ store.selectedDistrict.value.gdp }}亿元</span>
            </div>
          </div>
        </div>
      </div>
    </transition>
    
    <!-- 加载状态 -->
    <div
      v-if="mapHook.loading.value"
      class="map-loading"
    >
      <div class="loading-spinner" />
      <div class="loading-text">
        地图加载中...
      </div>
    </div>
    
    <!-- 错误提示 - 更醒目的降级 UI -->
    <div
      v-if="mapHook.errorMessage.value"
      class="map-error"
    >
      <div class="error-banner">
        <div class="error-icon">
          🗺️
        </div>
        <div class="error-main">
          <div class="error-title">
            地图加载失败
          </div>
          <div class="error-subtitle">
            需要配置高德地图 API Key
          </div>
        </div>
      </div>
      
      <div class="error-message">
        {{ mapHook.errorMessage.value }}
      </div>
      
      <div class="error-steps">
        <div class="step-title">
          📋 配置步骤
        </div>
        <div class="step-list">
          <div class="step-item">
            <span class="step-num">1</span>
            <span class="step-text">访问 <a
              href="https://lbs.amap.com/"
              target="_blank"
            >高德开放平台</a> 注册并创建应用</span>
          </div>
          <div class="step-item">
            <span class="step-num">2</span>
            <span class="step-text">添加 Key，选择「Web端(JS API)」类型</span>
          </div>
          <div class="step-item">
            <span class="step-num">3</span>
            <span class="step-text">编辑项目根目录的 <code>.env</code> 文件</span>
          </div>
          <div class="step-item">
            <span class="step-num">4</span>
            <span class="step-text">填入 Key 和安全密钥后重启服务</span>
          </div>
        </div>
        
        <div class="env-example">
          <div class="env-title">
            📄 .env 文件示例
          </div>
          <pre class="env-code">VITE_AMAP_KEY=您的API_Key
VITE_AMAP_SECURITY_CODE=您的安全密钥</pre>
        </div>
      </div>
      
      <div class="error-actions">
        <button
          class="retry-btn"
          @click="retryLoad"
        >
          <span>🔄</span> 重新加载
        </button>
        <a
          href="https://lbs.amap.com/"
          target="_blank"
          class="help-btn"
        >
          <span>🔗</span> 申请 Key
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useAMap } from '../composables/useAMap'
import { useThreeScene, DisplayMode } from '../composables/useThreeScene'
import { useDistrictStore } from '../composables/useDistrictStore'
import { shanghaiDistricts } from '../data/shanghaiDistricts'

// 使用 composables
const mapHook = useAMap()
const threeHook = useThreeScene()
const store = useDistrictStore()

let animationId = 0
const MAP_CENTER: [number, number] = [121.47, 31.23]

// 展示模式
const displayModes: { value: DisplayMode, label: string }[] = [
  { value: 'standard', label: '标准模式' },
  { value: 'simple', label: '简洁标签' },
  { value: 'heatmap', label: '热力图' },
  { value: 'bubble', label: '气泡图' },
  { value: 'icon', label: '图标模式' }
]

// 切换展示模式
const switchMode = (mode: DisplayMode) => {
  const scene = threeHook.getScene()
  if (!scene) return
  
  // 使用专门的清理函数清除旧的街镇模型和资源
  threeHook.clearDistrictMeshes()
  
  // 创建新的街镇模型
  const meshes = threeHook.createDistrictMeshes(shanghaiDistricts, mode)
  meshes.forEach(mesh => scene.add(mesh))
}

// 处理点击 - 只处理背景点击关闭弹窗
const handleWrapperClick = (e: MouseEvent) => {
  // 点击弹窗内部不处理
  if ((e.target as HTMLElement).closest('.info-popup')) return
  if ((e.target as HTMLElement).closest('.popup-content')) return
  if ((e.target as HTMLElement).closest('.map-error')) return
  
  // 检查是否点击了标注
  const markerEl = (e.target as HTMLElement).closest('[data-district-code]')
  if (markerEl) {
    const code = markerEl.getAttribute('data-district-code')
    if (code) {
      const district = shanghaiDistricts.find(d => d.code === code)
      if (district) {
        store.setSelectedDistrict(district)
        return
      }
    }
  }
  
  // 点击地图空白区域，不做任何操作
}

// 重新加载
const retryLoad = () => {
  window.location.reload()
}

// 初始化
onMounted(async () => {
  // 初始化地图
  const success = await mapHook.initMap({
    container: 'amap-container',
    center: MAP_CENTER,
    zoom: 10,
    pitch: 55,
    rotation: -15
  })

  if (!success) return

  const customCoords = mapHook.getCustomCoords()
  if (!customCoords) return

  // 初始化 Three.js 场景
  const scene = threeHook.initScene(customCoords)

  // 设置标签点击回调
  threeHook.setLabelClickHandler((district) => {
    store.setSelectedDistrict(district)
  })

  // 创建街镇 3D 模型
  const meshes = threeHook.createDistrictMeshes(shanghaiDistricts)
  meshes.forEach(mesh => scene.add(mesh))

  // 创建粒子特效
  const particles = threeHook.createParticles()
  scene.add(particles)

  // 初始化 CSS2D 标签渲染器
  const mapContainer = document.getElementById('amap-container')
  if (mapContainer) {
    threeHook.initLabelRenderer(mapContainer)
  }

  // 添加 GLCustomLayer
  mapHook.addGLCustomLayer({
    zIndex: 120,
    init: (gl) => {
      threeHook.initRenderer(gl)
    },
    render: () => {
      threeHook.renderFrame(MAP_CENTER)
    }
  })

  // 自动旋转
  let rotation = -15
  const autoRotate = () => {
    rotation += 0.03
    mapHook.setRotation(rotation)
    animationId = requestAnimationFrame(autoRotate)
  }
  autoRotate()
})

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId)
  threeHook.dispose()
  mapHook.destroy()
})
</script>

<style scoped>
.map-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.map-container {
  width: 100%;
  height: 100%;
}

/* 信息弹窗 */
.info-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.popup-content {
  background: linear-gradient(135deg, rgba(0, 20, 40, 0.98) 0%, rgba(0, 40, 80, 0.95) 100%);
  border: 1px solid rgba(0, 212, 255, 0.5);
  border-radius: 12px;
  width: 100%;
  max-width: 320px;
  overflow: hidden;
  box-shadow: 0 0 30px rgba(0, 212, 255, 0.3);
  animation: popupIn 0.3s ease;
}

@keyframes popupIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(90deg, rgba(0, 212, 255, 0.2) 0%, transparent 100%);
  border-bottom: 2px solid;
}

.popup-title {
  font-size: 18px;
  font-weight: bold;
  color: #fff;
}

.close-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 20px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
}

.close-btn:hover {
  background: rgba(255, 100, 100, 0.3);
}

.popup-body {
  padding: 15px 20px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.info-row:last-child {
  border-bottom: none;
}

.info-row .label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.info-row .value {
  color: #00d4ff;
  font-weight: bold;
  font-size: 14px;
}

/* 加载状态 */
.map-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  z-index: 20;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(0, 212, 255, 0.2);
  border-top-color: #00d4ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  color: #00d4ff;
  font-size: 14px;
}

/* 错误提示 - 更醒目的降级 UI */
.map-error {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 20;
  background: linear-gradient(135deg, rgba(10, 14, 39, 0.98) 0%, rgba(0, 30, 60, 0.95) 100%);
  border: 2px solid rgba(255, 180, 0, 0.6);
  border-radius: 16px;
  padding: 0;
  width: 90%;
  max-width: 480px;
  box-shadow: 0 0 50px rgba(255, 180, 0, 0.3), inset 0 0 30px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px 25px;
  background: linear-gradient(90deg, rgba(255, 180, 0, 0.2) 0%, transparent 100%);
  border-bottom: 1px solid rgba(255, 180, 0, 0.3);
}

.error-icon {
  font-size: 48px;
  filter: grayscale(0.3);
}

.error-main {
  flex: 1;
}

.error-title {
  font-size: 22px;
  font-weight: bold;
  color: #ffb400;
  margin-bottom: 4px;
}

.error-subtitle {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.error-message {
  margin: 15px 25px;
  padding: 12px 15px;
  background: rgba(255, 100, 100, 0.15);
  border: 1px solid rgba(255, 100, 100, 0.3);
  border-radius: 8px;
  font-size: 13px;
  color: #ff8888;
}

.error-steps {
  padding: 0 25px 20px;
}

.step-title {
  font-size: 14px;
  font-weight: bold;
  color: #00d4ff;
  margin-bottom: 12px;
}

.step-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.step-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.step-num {
  width: 22px;
  height: 22px;
  background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  color: #fff;
  flex-shrink: 0;
}

.step-text {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.5;
}

.step-text a {
  color: #00d4ff;
  text-decoration: none;
}

.step-text a:hover {
  text-decoration: underline;
}

.step-text code {
  background: rgba(0, 212, 255, 0.15);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
  color: #00d4ff;
}

.env-example {
  margin-top: 15px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  overflow: hidden;
}

.env-title {
  padding: 8px 12px;
  background: rgba(0, 212, 255, 0.1);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
}

.env-code {
  margin: 0;
  padding: 12px;
  font-size: 12px;
  font-family: 'Consolas', 'Monaco', monospace;
  color: #6bcb77;
  line-height: 1.6;
  overflow-x: auto;
}

.error-actions {
  display: flex;
  gap: 12px;
  padding: 20px 25px;
  background: rgba(0, 0, 0, 0.2);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.retry-btn, .help-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
}

.retry-btn {
  background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
  color: #fff;
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(0, 212, 255, 0.4);
}

.help-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
}

.help-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.popup-enter-active, .popup-leave-active {
  transition: opacity 0.3s ease;
}
.popup-enter-from, .popup-leave-to {
  opacity: 0;
}

/* 模式切换器 */
.mode-switcher {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  background: linear-gradient(135deg, rgba(0, 20, 40, 0.9) 0%, rgba(0, 40, 80, 0.85) 100%);
  padding: 10px 15px;
  border-radius: 30px;
  border: 1px solid rgba(0, 212, 255, 0.3);
  box-shadow: 0 5px 25px rgba(0, 0, 0, 0.5);
  z-index: 500;
}

.mode-btn {
  padding: 6px 14px;
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
}

.mode-btn:hover {
  background: rgba(0, 212, 255, 0.2);
  color: #fff;
  border-color: rgba(0, 212, 255, 0.5);
}

.mode-btn.active {
  background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
  color: #fff;
  border-color: #00d4ff;
  box-shadow: 0 0 15px rgba(0, 212, 255, 0.4);
  font-weight: bold;
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .map-error {
    width: 95%;
    max-width: none;
  }
  
  .error-banner {
    padding: 15px 20px;
  }
  
  .error-icon {
    font-size: 36px;
  }
  
  .error-title {
    font-size: 18px;
  }
  
  .error-steps {
    padding: 0 20px 15px;
  }
  
  .error-actions {
    flex-direction: column;
    padding: 15px 20px;
  }
  
  .mode-switcher {
    flex-wrap: wrap;
    justify-content: center;
    width: 90%;
    bottom: 20px;
  }
  
  .mode-btn {
    font-size: 11px;
    padding: 5px 10px;
  }
}
</style>
