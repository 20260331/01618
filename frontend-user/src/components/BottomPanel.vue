<template>
  <div
    class="bottom-panel"
    :class="{ expanded: isExpanded }"
  >
    <button
      class="expand-btn"
      @click="isExpanded = !isExpanded"
    >
      <span class="expand-icon">{{ isExpanded ? '▼' : '▲' }}</span>
      <span class="expand-text">{{ isExpanded ? '收起' : '街镇列表' }}</span>
    </button>
    
    <div
      v-show="isExpanded"
      class="panel-content"
    >
      <!-- 街镇轮播 -->
      <div class="district-carousel">
        <div
          class="carousel-track"
          :style="{ transform: `translateX(-${carouselOffset}px)` }"
        >
          <div 
            v-for="(district, index) in displayDistricts" 
            :key="district.code + '-' + index" 
            class="district-card"
            :class="{ active: store.selectedDistrict.value?.code === district.code }"
            :style="{ borderColor: district.color }"
            @click="handleCardClick(district)"
          >
            <div class="district-name">
              {{ district.name }}
            </div>
            <div class="district-stats">
              <div class="stat">
                <span class="value">{{ (district.population / 10000).toFixed(1) }}</span>
                <span class="label">万人</span>
              </div>
              <div class="stat">
                <span class="value">{{ district.gdp }}</span>
                <span class="label">亿GDP</span>
              </div>
            </div>
            <div
              class="district-indicator"
              :style="{ background: district.color }"
            />
          </div>
        </div>
      </div>
      
      <!-- 选中街镇详情 -->
      <transition name="slide">
        <div
          v-if="store.selectedDistrict.value"
          class="selected-detail"
        >
          <div class="detail-header">
            <span
              class="color-dot"
              :style="{ background: store.selectedDistrict.value.color }"
            />
            <span class="detail-title">{{ store.selectedDistrict.value.name }}</span>
            <button
              class="close-detail"
              @click="store.clearSelection()"
            >
              ×
            </button>
          </div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">📍 中心坐标</span>
              <span class="detail-value">{{ store.selectedDistrict.value.center[0].toFixed(4) }}°E, {{ store.selectedDistrict.value.center[1].toFixed(4) }}°N</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">👥 人口</span>
              <span class="detail-value highlight">{{ (store.selectedDistrict.value.population / 10000).toFixed(1) }}万</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">📐 面积</span>
              <span class="detail-value highlight">{{ store.selectedDistrict.value.area }} km²</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">💰 GDP</span>
              <span class="detail-value highlight">{{ store.selectedDistrict.value.gdp }}亿元</span>
            </div>
            <div class="detail-item full">
              <span class="detail-label">🗺️ 边界范围</span>
              <span class="detail-value small">
                经度: {{ store.selectedDistrict.value.boundary[0][0].toFixed(4) }}° ~ {{ store.selectedDistrict.value.boundary[2][0].toFixed(4) }}°
                &nbsp;|&nbsp;
                纬度: {{ store.selectedDistrict.value.boundary[0][1].toFixed(4) }}° ~ {{ store.selectedDistrict.value.boundary[2][1].toFixed(4) }}°
              </span>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { shanghaiDistricts, type District } from '../data/shanghaiDistricts'
import { useDistrictStore } from '../composables/useDistrictStore'

const store = useDistrictStore()
const isExpanded = ref(false)
const displayDistricts = [...shanghaiDistricts, ...shanghaiDistricts]
const carouselOffset = ref(0)
let carouselTimer: number

const handleCardClick = (district: District) => {
  store.toggleDistrict(district)
  // 选中时自动展开详情
  if (store.selectedDistrict.value) {
    isExpanded.value = true
  }
}

onMounted(() => {
  carouselTimer = window.setInterval(() => {
    carouselOffset.value += 0.5
    if (carouselOffset.value >= shanghaiDistricts.length * 130) {
      carouselOffset.value = 0
    }
  }, 30)
})

onUnmounted(() => {
  clearInterval(carouselTimer)
})
</script>

<style scoped>
.bottom-panel {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  transition: all 0.3s ease;
}

.expand-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 20px;
  background: linear-gradient(135deg, rgba(0, 20, 40, 0.95) 0%, rgba(0, 60, 100, 0.9) 100%);
  border: 1px solid rgba(0, 212, 255, 0.5);
  border-bottom: none;
  border-radius: 10px 10px 0 0;
  color: #00d4ff;
  cursor: pointer;
  font-size: 12px;
  box-shadow: 0 -5px 20px rgba(0, 212, 255, 0.3);
  transition: all 0.3s ease;
}

.expand-btn:hover {
  background: linear-gradient(135deg, rgba(0, 40, 80, 0.95) 0%, rgba(0, 100, 150, 0.9) 100%);
  box-shadow: 0 -5px 30px rgba(0, 212, 255, 0.5);
}

.expand-icon {
  font-size: 10px;
}

.expand-text {
  font-weight: bold;
  letter-spacing: 1px;
}

.panel-content {
  background: linear-gradient(135deg, rgba(0, 20, 40, 0.95) 0%, rgba(0, 40, 80, 0.9) 100%);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-top: none;
  padding: 10px;
  max-width: 90vw;
  width: 700px;
}

.district-carousel {
  height: 70px;
  overflow: hidden;
}

.carousel-track {
  display: flex;
  gap: 8px;
  transition: transform 0.1s linear;
}

.district-card {
  flex-shrink: 0;
  width: 120px;
  height: 65px;
  background: linear-gradient(135deg, rgba(0, 30, 60, 0.9) 0%, rgba(0, 50, 90, 0.8) 100%);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 6px;
  padding: 8px 10px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.district-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 20px rgba(0, 212, 255, 0.4);
  border-color: rgba(0, 212, 255, 0.8);
}

.district-card.active {
  background: linear-gradient(135deg, rgba(0, 60, 100, 0.9) 0%, rgba(0, 100, 150, 0.8) 100%);
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.6);
  transform: translateY(-3px);
}

.district-name {
  font-size: 11px;
  font-weight: bold;
  color: #fff;
  margin-bottom: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.district-stats {
  display: flex;
  gap: 12px;
}

.stat {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.stat .value {
  font-size: 12px;
  font-weight: bold;
  color: #00d4ff;
}

.stat .label {
  font-size: 8px;
  color: rgba(255, 255, 255, 0.5);
}

.district-indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
}

/* 选中街镇详情 */
.selected-detail {
  margin-top: 10px;
  padding: 12px;
  background: rgba(0, 212, 255, 0.08);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 8px;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.detail-title {
  flex: 1;
  font-size: 14px;
  font-weight: bold;
  color: #fff;
}

.close-detail {
  width: 24px;
  height: 24px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 16px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
}

.close-detail:hover {
  background: rgba(255, 100, 100, 0.3);
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item.full {
  grid-column: span 4;
}

.detail-label {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
}

.detail-value {
  font-size: 12px;
  color: #fff;
  font-family: monospace;
}

.detail-value.highlight {
  color: #00d4ff;
  font-weight: bold;
}

.detail-value.small {
  font-size: 11px;
}

/* 动画 */
.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease;
}
.slide-enter-from, .slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .bottom-panel {
    width: 100%;
    left: 0;
    transform: none;
  }
  
  .expand-btn {
    width: 100%;
    border-radius: 0;
    padding: 10px;
  }
  
  .panel-content {
    width: 100%;
    max-width: 100%;
    border-radius: 0;
    border-left: none;
    border-right: none;
  }
  
  .district-card {
    width: 100px;
    height: 55px;
  }
  
  .district-name {
    font-size: 10px;
  }
  
  .stat .value {
    font-size: 11px;
  }
  
  .detail-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .detail-item.full {
    grid-column: span 2;
  }
}

/* 大屏适配 */
@media screen and (min-width: 1200px) {
  .panel-content {
    width: 900px;
  }
  
  .district-card {
    width: 140px;
    height: 70px;
    padding: 10px 12px;
  }
  
  .district-name {
    font-size: 13px;
  }
  
  .stat .value {
    font-size: 14px;
  }
}
</style>
