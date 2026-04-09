<template>
  <div
    class="right-panel"
    :class="{ collapsed: isCollapsed }"
  >
    <button
      class="toggle-btn"
      @click="isCollapsed = !isCollapsed"
    >
      <span class="toggle-icon">{{ isCollapsed ? '◀' : '▶' }}</span>
      <span class="toggle-text">{{ isCollapsed ? '指标' : '' }}</span>
    </button>
    
    <div
      v-show="!isCollapsed"
      class="panel-content"
    >
      <div class="panel-card">
        <div class="card-header">
          <span class="icon">👥</span>
          <span class="title">人口分布</span>
        </div>
        <div class="card-content">
          <div class="chart-container">
            <div class="pie-chart">
              <svg viewBox="0 0 100 100">
                <circle 
                  v-for="(segment, index) in pieSegments" 
                  :key="index"
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  :stroke="segment.color"
                  stroke-width="20"
                  :stroke-dasharray="segment.dashArray"
                  :stroke-dashoffset="segment.offset"
                  class="pie-segment"
                />
              </svg>
              <div class="pie-center">
                <div class="center-value">
                  {{ totalPopulationDisplay }}
                </div>
                <div class="center-label">
                  万人
                </div>
              </div>
            </div>
            <div class="legend">
              <div
                v-for="item in legendItems"
                :key="item.name"
                class="legend-item"
              >
                <span
                  class="dot"
                  :style="{ background: item.color }"
                />
                <span class="name">{{ item.name }}</span>
                <span class="value">{{ item.value }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="card-header">
          <span class="icon">🎯</span>
          <span class="title">重点指标</span>
        </div>
        <div class="card-content">
          <div class="metrics-grid">
            <div
              v-for="metric in metrics"
              :key="metric.label"
              class="metric-item"
            >
              <div class="metric-icon">
                {{ metric.icon }}
              </div>
              <div class="metric-info">
                <div class="metric-value">
                  {{ metric.value }}
                </div>
                <div class="metric-label">
                  {{ metric.label }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { shanghaiDistricts } from '../data/shanghaiDistricts'

// 移动端默认收起
const isMobile = window.innerWidth < 768
const isCollapsed = ref(isMobile)

// 根据实际数据计算各区人口
const populationByDistrict = computed(() => {
  const districtMap: Record<string, { name: string; population: number; color: string }> = {
    '浦东': { name: '浦东新区', population: 0, color: '#00d4ff' },
    '黄浦': { name: '黄浦区', population: 0, color: '#ff6b6b' },
    '静安': { name: '静安区', population: 0, color: '#ffd93d' },
    '徐汇': { name: '徐汇区', population: 0, color: '#6bcb77' },
    '其他': { name: '其他', population: 0, color: '#9b59b6' }
  }
  
  shanghaiDistricts.forEach(d => {
    if (d.code.startsWith('310115')) {
      districtMap['浦东'].population += d.population
    } else if (d.code.startsWith('310101')) {
      districtMap['黄浦'].population += d.population
    } else if (d.code.startsWith('310106')) {
      districtMap['静安'].population += d.population
    } else if (d.code.startsWith('310104')) {
      districtMap['徐汇'].population += d.population
    } else {
      districtMap['其他'].population += d.population
    }
  })
  
  return Object.values(districtMap)
})

// 计算总人口
const totalPopulation = computed(() => {
  return populationByDistrict.value.reduce((sum, d) => sum + d.population, 0)
})

// 计算图例数据（百分比）
const legendItems = computed(() => {
  return populationByDistrict.value.map(d => ({
    name: d.name,
    value: Math.round((d.population / totalPopulation.value) * 100),
    color: d.color
  }))
})

// SVG 圆周长 (2 * PI * r, r=40)
const circumference = 2 * Math.PI * 40

// 动态计算饼图扇区
const pieSegments = computed(() => {
  let offset = 0
  return populationByDistrict.value.map(d => {
    const percentage = d.population / totalPopulation.value
    const dashLength = percentage * circumference
    const segment = {
      color: d.color,
      dashArray: `${dashLength.toFixed(1)} ${circumference.toFixed(1)}`,
      offset: `${(-offset).toFixed(1)}`
    }
    offset += dashLength
    return segment
  })
})

// 格式化总人口显示（万人）
const totalPopulationDisplay = computed(() => {
  return Math.round(totalPopulation.value / 10000)
})

const metrics = [
  { icon: '🏭', label: '企业总数', value: '28.5万' },
  { icon: '🚗', label: '车流量', value: '156万' },
  { icon: '🏠', label: '房价均价', value: '6.8万' },
  { icon: '💼', label: '就业率', value: '96.5%' }
]
</script>

<style scoped>
.right-panel {
  position: absolute;
  right: 10px;
  top: 80px;
  width: 280px;
  max-width: calc(100vw - 60px);
  max-height: calc(100vh - 100px);
  overflow-y: auto;
  z-index: 100;
  transition: transform 0.3s ease;
}

.right-panel.collapsed {
  transform: translateX(280px);
}

.toggle-btn {
  position: absolute;
  left: -40px;
  top: 10px;
  width: 40px;
  height: 70px;
  background: linear-gradient(135deg, rgba(0, 20, 40, 0.95) 0%, rgba(0, 60, 100, 0.9) 100%);
  border: 2px solid rgba(0, 212, 255, 0.6);
  border-right: none;
  border-radius: 12px 0 0 12px;
  color: #00d4ff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 12px;
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.4);
  transition: all 0.3s ease;
  z-index: 101;
}

.toggle-btn:hover {
  background: linear-gradient(135deg, rgba(0, 40, 80, 0.95) 0%, rgba(0, 100, 150, 0.9) 100%);
  box-shadow: 0 0 25px rgba(0, 212, 255, 0.5);
}

.toggle-icon {
  font-size: 14px;
}

.toggle-text {
  font-size: 10px;
  writing-mode: vertical-rl;
  letter-spacing: 2px;
}

.panel-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.panel-card {
  background: linear-gradient(135deg, rgba(0, 20, 40, 0.95) 0%, rgba(0, 40, 80, 0.9) 100%);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 6px;
  overflow: hidden;
  backdrop-filter: blur(10px);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: linear-gradient(90deg, rgba(0, 212, 255, 0.2) 0%, transparent 100%);
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
}

.card-header .icon {
  font-size: 14px;
}

.card-header .title {
  font-size: 13px;
  font-weight: bold;
  color: #00d4ff;
}

.card-content {
  padding: 10px 12px;
}

.chart-container {
  display: flex;
  gap: 15px;
  align-items: center;
}

.pie-chart {
  position: relative;
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.pie-chart svg {
  transform: rotate(-90deg);
}

.pie-segment {
  animation: drawPie 1s ease-out forwards;
  opacity: 0;
}

@keyframes drawPie {
  from { opacity: 0; }
  to { opacity: 1; }
}

.pie-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.center-value {
  font-size: 14px;
  font-weight: bold;
  color: #fff;
}

.center-label {
  font-size: 8px;
  color: rgba(255, 255, 255, 0.6);
}

.legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
}

.legend-item .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-item .name {
  flex: 1;
  color: rgba(255, 255, 255, 0.8);
}

.legend-item .value {
  color: #00d4ff;
}

.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background: rgba(0, 212, 255, 0.05);
  border-radius: 4px;
}

.metric-icon {
  font-size: 18px;
}

.metric-value {
  font-size: 14px;
  font-weight: bold;
  color: #fff;
}

.metric-label {
  font-size: 9px;
  color: rgba(255, 255, 255, 0.5);
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .right-panel {
    width: 220px;
    right: 0;
    top: 70px;
    max-height: calc(100vh - 150px);
  }
  
  .right-panel.collapsed {
    transform: translateX(220px);
  }
  
  .toggle-btn {
    left: -45px;
    width: 45px;
    height: 80px;
    font-size: 14px;
    border-radius: 14px 0 0 14px;
  }
  
  .toggle-icon {
    font-size: 18px;
  }
  
  .toggle-text {
    font-size: 12px;
  }
  
  .panel-card {
    border-radius: 6px 0 0 6px;
  }
  
  .card-header {
    padding: 8px 10px;
  }
  
  .card-header .title {
    font-size: 12px;
  }
  
  .card-content {
    padding: 8px 10px;
  }
  
  .chart-container {
    flex-direction: column;
    gap: 10px;
  }
  
  .pie-chart {
    width: 70px;
    height: 70px;
  }
  
  .legend {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px;
  }
  
  .legend-item {
    font-size: 9px;
    width: 48%;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
    gap: 6px;
  }
  
  .metric-item {
    padding: 6px;
  }
  
  .metric-icon {
    font-size: 14px;
  }
  
  .metric-value {
    font-size: 12px;
  }
  
  .metric-label {
    font-size: 8px;
  }
}

/* 大屏适配 */
@media screen and (min-width: 1200px) {
  .right-panel {
    width: 320px;
    right: 20px;
    top: 100px;
  }
  
  .toggle-btn {
    display: none;
  }
  
  .pie-chart {
    width: 100px;
    height: 100px;
  }
  
  .center-value {
    font-size: 18px;
  }
}
</style>
