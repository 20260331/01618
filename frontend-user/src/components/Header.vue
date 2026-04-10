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
        <input 
          v-model="searchQuery" 
          type="text" 
          class="search-input" 
          placeholder="🔍 搜索街镇名称..."
          @input="handleSearch"
          @focus="showDropdown = true"
        >
        <div
          v-if="showDropdown && filteredDistricts.length > 0"
          class="search-dropdown"
        >
          <div 
            v-for="district in filteredDistricts" 
            :key="district.code"
            class="search-item"
            @click="selectDistrict(district)"
          >
            <span class="district-name">{{ district.name }}</span>
            <span class="district-gdp">GDP: {{ district.gdp }}亿</span>
          </div>
        </div>
        <div
          v-if="showDropdown && searchQuery && filteredDistricts.length === 0"
          class="search-dropdown empty"
        >
          未找到匹配的街镇
        </div>
      </div>
    </div>
    
    <div class="header-right">
      <div class="weather">
        <span class="temp">18°C</span>
        <span class="desc">晴</span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { shanghaiDistricts } from '../data/shanghaiDistricts'
import { useDistrictStore } from '../composables/useDistrictStore'
import type { District } from '../data/shanghaiDistricts'

const store = useDistrictStore()

const currentTime = ref('')
const currentDate = ref('')
const searchQuery = ref('')
const showDropdown = ref(false)
let timer: number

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

const filteredDistricts = computed(() => {
  if (!searchQuery.value.trim()) return []
  return shanghaiDistricts.filter(d => 
    d.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  ).slice(0, 10)
})

const handleSearch = () => {
  showDropdown.value = true
}

const selectDistrict = (district: District) => {
  searchQuery.value = district.name
  showDropdown.value = false
  store.setSelectedDistrict(district)
}

const handleClickOutside = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (!target.closest('.search-container')) {
    showDropdown.value = false
  }
}

onMounted(() => {
  updateTime()
  timer = window.setInterval(updateTime, 1000)
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  clearInterval(timer)
  document.removeEventListener('click', handleClickOutside)
})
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

/* 搜索功能样式 */
.search-container {
  position: relative;
  margin-top: 8px;
  z-index: 1000;
}

.search-input {
  width: 280px;
  padding: 8px 15px;
  border: 1px solid rgba(0, 212, 255, 0.4);
  border-radius: 20px;
  background: rgba(0, 20, 40, 0.8);
  color: #fff;
  font-size: 13px;
  outline: none;
  transition: all 0.3s;
}

.search-input:focus {
  border-color: #00d4ff;
  box-shadow: 0 0 15px rgba(0, 212, 255, 0.3);
  width: 320px;
}

.search-dropdown {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  width: 320px;
  max-height: 300px;
  overflow-y: auto;
  margin-top: 5px;
  background: rgba(0, 20, 40, 0.95);
  border: 1px solid rgba(0, 212, 255, 0.4);
  border-radius: 8px;
  padding: 5px 0;
}

.search-dropdown.empty {
  padding: 15px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  font-size: 13px;
}

.search-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  cursor: pointer;
  transition: background 0.2s;
}

.search-item:hover {
  background: rgba(0, 212, 255, 0.2);
}

.district-name {
  color: #fff;
  font-size: 13px;
  font-weight: bold;
}

.district-gdp {
  color: #00d4ff;
  font-size: 11px;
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
