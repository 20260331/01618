<template>
  <header class="header">
    <div class="header-left">
      <div class="time">
        {{ currentTime }}
      </div>
      <div class="date">
        {{ currentDate }}
      </div>
    </div>
    
    <div class="header-center">
      <div class="title-wrapper">
        <div class="decoration left" />
        <h1 class="title">
          上海市街镇数据可视化平台
        </h1>
        <div class="decoration right" />
      </div>
      <div class="subtitle">
        SHANGHAI DISTRICT DATA VISUALIZATION
      </div>
      
      <!-- 搜索功能 -->
      <div class="search-container">
        <div class="search-box">
          <input 
            v-model="searchInput"
            type="text"
            class="search-input"
            placeholder="🔍 搜索街镇名称..."
            @input="handleSearchInput"
            @focus="showSuggestions = true"
            @keydown.enter="handleEnter"
          />
          <transition name="fade">
            <div 
              v-if="showSuggestions && store.searchSuggestions.value.length > 0"
              class="search-suggestions"
            >
              <div 
                v-for="district in store.searchSuggestions.value" 
                :key="district.code"
                class="suggestion-item"
                @click="selectDistrict(district)"
              >
                <span class="district-name">{{ district.name }}</span>
                <span class="district-code">{{ district.code }}</span>
              </div>
            </div>
          </transition>
        </div>
      </div>
    </div>
    
    <div class="header-right">
      <!-- 展示模式切换 -->
      <div class="mode-switcher">
        <button 
          v-for="mode in displayModes" 
          :key="mode.value"
          class="mode-btn"
          :class="{ active: store.displayMode.value === mode.value }"
          @click="store.setDisplayMode(mode.value as any)"
        >
          {{ mode.icon }} {{ mode.label }}
        </button>
      </div>
      
      <div class="weather">
        <span class="temp">18°C</span>
        <span class="desc">晴</span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useDistrictStore } from '../composables/useDistrictStore'
import type { District } from '../data/shanghaiDistricts'

const store = useDistrictStore()

const currentTime = ref('')
const currentDate = ref('')
const searchInput = ref('')
const showSuggestions = ref(false)
let timer: number

const displayModes = [
  { label: '3D柱图', value: 'column', icon: '🏛️' },
  { label: '散点图', value: 'scatter', icon: '•' },
  { label: '精简', value: 'simple', icon: '○' }
]

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN', { hour12: false })
  currentDate.value = now.toLocaleDateString('zh-CN', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit',
    weekday: 'short'
  })
}

const handleSearchInput = () => {
  store.setSearchKeyword(searchInput.value)
}

const selectDistrict = (district: District) => {
  searchInput.value = district.name
  store.searchAndLocate(district)
  showSuggestions.value = false
}

const handleEnter = () => {
  if (store.searchSuggestions.value.length > 0) {
    selectDistrict(store.searchSuggestions.value[0])
  }
}

onMounted(() => {
  updateTime()
  timer = window.setInterval(updateTime, 1000)
  
  // 点击外部关闭建议
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  clearInterval(timer)
  document.removeEventListener('click', handleClickOutside)
})

const handleClickOutside = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (!target.closest('.search-container')) {
    showSuggestions.value = false
  }
}

// 同步搜索输入
watch(() => store.searchKeyword.value, (val) => {
  if (!searchInput.value) {
    searchInput.value = val
  }
}, { immediate: true })
</script>

<style scoped>
.header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px;
  background: linear-gradient(180deg, rgba(0, 20, 40, 0.95) 0%, rgba(0, 20, 40, 0) 100%);
  z-index: 100;
  border-bottom: 1px solid rgba(0, 212, 255, 0.3);
}

.header-left, .header-right {
  min-width: 60px;
}

.time {
  font-size: 14px;
  font-weight: bold;
  color: #00d4ff;
  text-shadow: 0 0 10px rgba(0, 212, 255, 0.5);
}

.date {
  font-size: 9px;
  color: rgba(255, 255, 255, 0.7);
}

.header-center {
  text-align: center;
  flex: 1;
}

.title-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.decoration {
  width: 20px;
  height: 20px;
  border: 2px solid #00d4ff;
  transform: rotate(45deg);
  animation: pulse 2s infinite;
  display: none;
}

.decoration.left {
  border-right: none;
  border-bottom: none;
}

.decoration.right {
  border-left: none;
  border-top: none;
}

.title {
  font-size: 14px;
  font-weight: bold;
  background: linear-gradient(90deg, #00d4ff, #ffffff, #00d4ff);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: shimmer 3s infinite;
  letter-spacing: 1px;
  white-space: nowrap;
}

.subtitle {
  font-size: 9px;
  color: rgba(0, 212, 255, 0.7);
  letter-spacing: 1px;
  margin-top: 2px;
  display: none;
}

.header-right {
  text-align: right;
}

.weather {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.temp {
  font-size: 14px;
  color: #ffd93d;
}

.desc {
  font-size: 9px;
  color: rgba(255, 255, 255, 0.7);
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

@keyframes pulse {
  0%, 100% { opacity: 1; box-shadow: 0 0 5px #00d4ff; }
  50% { opacity: 0.5; box-shadow: 0 0 15px #00d4ff; }
}

/* 搜索功能样式 */
.search-container {
  position: relative;
  display: flex;
  justify-content: center;
  margin-top: 8px;
  z-index: 1000;
}

.search-box {
  position: relative;
  width: 100%;
  max-width: 280px;
}

.search-input {
  width: 100%;
  padding: 8px 15px;
  font-size: 13px;
  color: #ffffff;
  background: linear-gradient(135deg, rgba(0, 30, 60, 0.8) 0%, rgba(0, 50, 100, 0.6) 100%);
  border: 1px solid rgba(0, 212, 255, 0.4);
  border-radius: 20px;
  outline: none;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.search-input:focus {
  border-color: #00d4ff;
  box-shadow: 0 0 15px rgba(0, 212, 255, 0.4);
  background: linear-gradient(135deg, rgba(0, 40, 80, 0.9) 0%, rgba(0, 60, 120, 0.7) 100%);
}

.search-suggestions {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  right: 0;
  max-height: 300px;
  overflow-y: auto;
  background: linear-gradient(135deg, rgba(0, 30, 60, 0.95) 0%, rgba(0, 50, 100, 0.9) 100%);
  border: 1px solid rgba(0, 212, 255, 0.5);
  border-radius: 8px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(15px);
}

.suggestion-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-bottom: 1px solid rgba(0, 212, 255, 0.1);
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item:hover {
  background: rgba(0, 212, 255, 0.2);
  padding-left: 20px;
}

.district-name {
  color: #ffffff;
  font-weight: 500;
}

.district-code {
  color: rgba(0, 212, 255, 0.7);
  font-size: 12px;
}

/* 模式切换按钮样式 */
.mode-switcher {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.mode-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  background: rgba(0, 40, 80, 0.6);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.mode-btn:hover {
  background: rgba(0, 80, 140, 0.6);
  border-color: rgba(0, 212, 255, 0.6);
  color: #ffffff;
  transform: translateY(-1px);
}

.mode-btn.active {
  color: #ffffff;
  background: linear-gradient(135deg, rgba(0, 150, 200, 0.8) 0%, rgba(0, 100, 180, 0.7) 100%);
  border-color: #00d4ff;
  box-shadow: 0 0 10px rgba(0, 212, 255, 0.4);
  font-weight: 500;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 平板适配 */
@media screen and (min-width: 768px) {
  .header {
    height: 80px;
    padding: 0 30px;
  }
  
  .header-left, .header-right {
    min-width: 150px;
  }
  
  .time {
    font-size: 24px;
  }
  
  .date {
    font-size: 12px;
  }
  
  .decoration {
    display: block;
    width: 25px;
    height: 25px;
  }
  
  .title {
    font-size: 24px;
    letter-spacing: 3px;
  }
  
  .subtitle {
    display: block;
    font-size: 10px;
  }
  
  .temp {
    font-size: 20px;
  }
}

/* 大屏适配 */
@media screen and (min-width: 1200px) {
  .title {
    font-size: 28px;
    letter-spacing: 4px;
  }
  
  .decoration {
    width: 30px;
    height: 30px;
  }
  
  .subtitle {
    font-size: 12px;
    letter-spacing: 2px;
  }
}
</style>
