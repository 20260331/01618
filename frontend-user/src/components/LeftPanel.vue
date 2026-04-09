<template>
  <div
    class="left-panel"
    :class="{ collapsed: isCollapsed }"
  >
    <button
      class="toggle-btn"
      @click="isCollapsed = !isCollapsed"
    >
      <span class="toggle-icon">{{ isCollapsed ? '▶' : '◀' }}</span>
      <span class="toggle-text">{{ isCollapsed ? '数据' : '' }}</span>
    </button>
    
    <div
      v-show="!isCollapsed"
      class="panel-content"
    >
      <div class="panel-card">
        <div class="card-header">
          <span class="icon">📊</span>
          <span class="title">街镇概览</span>
        </div>
        <div class="card-content">
          <div class="stat-grid">
            <div
              v-for="stat in stats"
              :key="stat.label"
              class="stat-item"
            >
              <div class="stat-value">
                <span class="number">{{ animatedValues[stat.key] }}</span>
                <span class="unit">{{ stat.unit }}</span>
              </div>
              <div class="stat-label">
                {{ stat.label }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="card-header">
          <span class="icon">🏢</span>
          <span class="title">GDP排行</span>
        </div>
        <div class="card-content">
          <div class="rank-list">
            <div
              v-for="(item, index) in gdpRanking"
              :key="item.name"
              class="rank-item"
            >
              <div
                class="rank-num"
                :class="'rank-' + (index + 1)"
              >
                {{ index + 1 }}
              </div>
              <div class="rank-name">
                {{ item.name }}
              </div>
              <div class="rank-value">
                {{ item.gdp }}亿
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { shanghaiDistricts } from '../data/shanghaiDistricts'

// 移动端默认收起
const isMobile = window.innerWidth < 768
const isCollapsed = ref(isMobile)

const stats = [
  { key: 'districts', label: '街镇总数', value: 12, unit: '个' },
  { key: 'population', label: '总人口', value: 1411, unit: '万' },
  { key: 'area', label: '总面积', value: 6340, unit: 'km²' },
  { key: 'gdp', label: '总GDP', value: 32400, unit: '亿' }
]

const animatedValues = reactive<Record<string, number>>({
  districts: 0,
  population: 0,
  area: 0,
  gdp: 0
})

const gdpRanking = shanghaiDistricts
  .sort((a, b) => b.gdp - a.gdp)
  .slice(0, 5)

onMounted(() => {
  stats.forEach(stat => {
    let current = 0
    const step = stat.value / 50
    const timer = setInterval(() => {
      current += step
      if (current >= stat.value) {
        animatedValues[stat.key] = stat.value
        clearInterval(timer)
      } else {
        animatedValues[stat.key] = Math.floor(current)
      }
    }, 30)
  })
})
</script>

<style scoped>
.left-panel {
  position: absolute;
  left: 10px;
  top: 80px;
  width: 280px;
  max-width: calc(100vw - 60px);
  max-height: calc(100vh - 100px);
  overflow-y: auto;
  z-index: 100;
  transition: transform 0.3s ease;
}

.left-panel.collapsed {
  transform: translateX(-280px);
}

.toggle-btn {
  position: absolute;
  right: -40px;
  top: 10px;
  width: 40px;
  height: 70px;
  background: linear-gradient(135deg, rgba(0, 20, 40, 0.95) 0%, rgba(0, 60, 100, 0.9) 100%);
  border: 2px solid rgba(0, 212, 255, 0.6);
  border-left: none;
  border-radius: 0 12px 12px 0;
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

.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.stat-item {
  text-align: center;
  padding: 8px;
  background: rgba(0, 212, 255, 0.05);
  border-radius: 4px;
}

.stat-value {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 3px;
}

.stat-value .number {
  font-size: 20px;
  font-weight: bold;
  color: #fff;
}

.stat-value .unit {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
}

.stat-label {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 4px;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  background: rgba(0, 212, 255, 0.05);
  border-radius: 4px;
}

.rank-num {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  font-size: 10px;
  font-weight: bold;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

.rank-1 { background: linear-gradient(135deg, #ffd700, #ffaa00); color: #000; }
.rank-2 { background: linear-gradient(135deg, #c0c0c0, #a0a0a0); color: #000; }
.rank-3 { background: linear-gradient(135deg, #cd7f32, #b87333); color: #fff; }

.rank-name {
  flex: 1;
  font-size: 12px;
  color: #fff;
}

.rank-value {
  font-size: 12px;
  color: #00d4ff;
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .left-panel {
    width: 220px;
    left: 0;
    top: 70px;
    max-height: calc(100vh - 150px);
  }
  
  .left-panel.collapsed {
    transform: translateX(-220px);
  }
  
  .toggle-btn {
    right: -45px;
    width: 45px;
    height: 80px;
    font-size: 14px;
    border-radius: 0 14px 14px 0;
  }
  
  .toggle-icon {
    font-size: 18px;
  }
  
  .toggle-text {
    font-size: 12px;
  }
  
  .panel-card {
    border-radius: 0 6px 6px 0;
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
  
  .stat-grid {
    gap: 6px;
  }
  
  .stat-item {
    padding: 6px;
  }
  
  .stat-value .number {
    font-size: 16px;
  }
  
  .stat-value .unit {
    font-size: 9px;
  }
  
  .stat-label {
    font-size: 9px;
  }
  
  .rank-item {
    padding: 5px 6px;
  }
  
  .rank-name, .rank-value {
    font-size: 11px;
  }
}

/* 大屏适配 */
@media screen and (min-width: 1200px) {
  .left-panel {
    width: 320px;
    left: 20px;
    top: 100px;
  }
  
  .toggle-btn {
    display: none;
  }
  
  .stat-value .number {
    font-size: 24px;
  }
}
</style>
