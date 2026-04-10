<template>
  <div class="map-controls">
    <!-- 搜索框 -->
    <div class="search-section">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchInput"
          type="text"
          placeholder="搜索街镇名称..."
          @input="handleSearch"
          @focus="isSearchFocused = true"
          @blur="handleBlur"
          @keydown.down.prevent="navigateResult(1)"
          @keydown.up.prevent="navigateResult(-1)"
          @keydown.enter.prevent="selectHighlighted"
        >
        <button
          v-if="searchInput"
          class="clear-btn"
          @click="clearSearch"
        >
          ×
        </button>
      </div>
      
      <!-- 搜索结果下拉框 -->
      <transition name="dropdown">
        <div
          v-if="showSearchResults"
          class="search-results"
        >
          <div
            v-if="store.searchResults.value.length === 0"
            class="no-results"
          >
            未找到匹配的街镇
          </div>
          <div
            v-for="(district, index) in store.searchResults.value"
            :key="district.code"
            class="search-result-item"
            :class="{ highlighted: highlightedIndex === index }"
            @mousedown.prevent="selectDistrict(district)"
            @mouseenter="highlightedIndex = index"
          >
            <span class="result-name">{{ district.name }}</span>
            <span
              class="result-region"
              :style="{ color: district.color }"
            >
              {{ getRegionName(district.name) }}
            </span>
          </div>
        </div>
      </transition>
    </div>

    <!-- 展示模式切换 -->
    <div class="mode-section">
      <div class="section-title">
        <span class="title-icon">📊</span>
        展示模式
      </div>
      <div class="mode-buttons">
        <button
          v-for="mode in displayModes"
          :key="mode.value"
          class="mode-btn"
          :class="{ active: store.displayMode.value === mode.value }"
          :title="mode.description"
          @click="setMode(mode.value)"
        >
          <span class="mode-icon">{{ mode.icon }}</span>
          <span class="mode-label">{{ mode.label }}</span>
        </button>
      </div>
    </div>

    <!-- 区域选择（仅在聚合模式下显示） -->
    <transition name="slide">
      <div
        v-if="store.displayMode.value === 'cluster'"
        class="region-section"
      >
        <div class="section-title">
          <span class="title-icon">🗺️</span>
          选择区域
        </div>
        <div class="region-grid">
          <button
            v-for="region in regions"
            :key="region"
            class="region-btn"
            :class="{ active: store.selectedRegion.value === region }"
            @click="selectRegion(region)"
          >
            {{ region }}
          </button>
          <button
            v-if="store.selectedRegion.value"
            class="region-btn reset"
            @click="selectRegion(null)"
          >
            显示全部
          </button>
        </div>
      </div>
    </transition>

    <!-- 街镇列表（仅在列表模式下显示） -->
    <transition name="slide">
      <div
        v-if="store.displayMode.value === 'list'"
        class="list-section"
      >
        <div class="section-title">
          <span class="title-icon">📋</span>
          街镇列表
          <span class="count">({{ store.filteredDistricts.value.length }})</span>
        </div>
        <div class="district-list">
          <div
            v-for="district in store.filteredDistricts.value"
            :key="district.code"
            class="district-item"
            :class="{ 
              active: store.selectedDistrict.value?.code === district.code,
              hovered: store.hoveredDistrict.value?.code === district.code
            }"
            @click="selectDistrict(district)"
            @mouseenter="store.setHoveredDistrict(district)"
            @mouseleave="store.setHoveredDistrict(null)"
          >
            <span
              class="district-color"
              :style="{ backgroundColor: district.color }"
            />
            <span class="district-name">{{ district.name }}</span>
            <span class="district-gdp">{{ district.gdp }}亿</span>
          </div>
        </div>
      </div>
    </transition>

    <!-- 数据统计 -->
    <div class="stats-section">
      <div class="stat-item">
        <span class="stat-value">{{ store.filteredDistricts.value.length }}</span>
        <span class="stat-label">当前显示</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{{ totalDistricts }}</span>
        <span class="stat-label">全部街镇</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDistrictStore, regionGroups, type DisplayMode } from '../composables/useDistrictStore'
import type { District } from '../data/shanghaiDistricts'
import { shanghaiDistricts } from '../data/shanghaiDistricts'

const store = useDistrictStore()
const searchInput = ref('')
const isSearchFocused = ref(false)
const highlightedIndex = ref(-1)

const totalDistricts = shanghaiDistricts.length
const regions = Object.keys(regionGroups)

const displayModes = [
  { value: 'simplified' as DisplayMode, label: '简化', icon: '✨', description: '只显示重要街镇，减少视觉干扰' },
  { value: 'full' as DisplayMode, label: '完整', icon: '🏙️', description: '显示所有街镇' },
  { value: 'cluster' as DisplayMode, label: '聚合', icon: '📍', description: '按区域分组，可筛选查看' },
  { value: 'list' as DisplayMode, label: '列表', icon: '📋', description: '以列表形式展示街镇' }
]

const showSearchResults = computed(() => {
  return isSearchFocused.value && searchInput.value.trim().length > 0
})

const handleSearch = () => {
  store.setSearchQuery(searchInput.value)
  highlightedIndex.value = -1
}

const clearSearch = () => {
  searchInput.value = ''
  store.setSearchQuery('')
  highlightedIndex.value = -1
}

const handleBlur = () => {
  // 延迟关闭，让点击事件先触发
  setTimeout(() => {
    isSearchFocused.value = false
    highlightedIndex.value = -1
  }, 200)
}

const navigateResult = (direction: number) => {
  const maxIndex = store.searchResults.value.length - 1
  if (maxIndex < 0) return
  
  highlightedIndex.value += direction
  if (highlightedIndex.value < 0) highlightedIndex.value = maxIndex
  if (highlightedIndex.value > maxIndex) highlightedIndex.value = 0
}

const selectHighlighted = () => {
  if (highlightedIndex.value >= 0 && store.searchResults.value[highlightedIndex.value]) {
    selectDistrict(store.searchResults.value[highlightedIndex.value])
  }
}

const selectDistrict = (district: District) => {
  store.locateDistrict(district)
  searchInput.value = ''
  store.setSearchQuery('')
  isSearchFocused.value = false
  highlightedIndex.value = -1
}

const setMode = (mode: DisplayMode) => {
  store.setDisplayMode(mode)
}

const selectRegion = (region: string | null) => {
  store.setSelectedRegion(region)
}

const getRegionName = (districtName: string): string => {
  for (const [region, keywords] of Object.entries(regionGroups)) {
    if (keywords.some(kw => districtName.includes(kw.replace('区', '')))) {
      return region
    }
  }
  return '其他'
}
</script>

<style scoped>
.map-controls {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  width: 280px;
  background: linear-gradient(135deg, rgba(0, 20, 40, 0.95) 0%, rgba(0, 40, 80, 0.9) 100%);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 12px;
  padding: 16px;
  z-index: 1000;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

@media screen and (max-width: 768px) {
  .map-controls {
    left: 50%;
    top: 140px;
    width: calc(100% - 20px);
    max-width: 280px;
  }
}

@media screen and (min-width: 1200px) {
  .map-controls {
    top: 100px;
  }
}

/* 搜索框 */
.search-section {
  margin-bottom: 16px;
  position: relative;
}

.search-box {
  display: flex;
  align-items: center;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 8px;
  padding: 0 12px;
  transition: all 0.3s;
}

.search-box:focus-within {
  border-color: #00d4ff;
  box-shadow: 0 0 10px rgba(0, 212, 255, 0.2);
}

.search-icon {
  font-size: 14px;
  margin-right: 8px;
  opacity: 0.7;
}

.search-box input {
  flex: 1;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 14px;
  padding: 10px 0;
  outline: none;
}

.search-box input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.clear-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 18px;
  cursor: pointer;
  padding: 0 4px;
  transition: color 0.3s;
}

.clear-btn:hover {
  color: #fff;
}

/* 搜索结果 */
.search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background: linear-gradient(135deg, rgba(0, 20, 40, 0.98) 0%, rgba(0, 40, 80, 0.95) 100%);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 8px;
  max-height: 250px;
  overflow-y: auto;
  z-index: 101;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.search-result-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.search-result-item:last-child {
  border-bottom: none;
}

.search-result-item:hover,
.search-result-item.highlighted {
  background: rgba(0, 212, 255, 0.15);
}

.result-name {
  color: #fff;
  font-size: 13px;
}

.result-region {
  font-size: 11px;
  opacity: 0.8;
}

.no-results {
  padding: 20px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  font-size: 13px;
}

/* 区域标题 */
.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 10px;
  font-weight: 500;
}

.title-icon {
  font-size: 14px;
}

.count {
  color: rgba(255, 255, 255, 0.4);
  font-size: 11px;
  margin-left: auto;
}

/* 展示模式按钮 */
.mode-section {
  margin-bottom: 16px;
}

.mode-buttons {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

.mode-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 4px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.3s;
}

.mode-btn:hover {
  background: rgba(0, 212, 255, 0.1);
  border-color: rgba(0, 212, 255, 0.4);
}

.mode-btn.active {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.3) 0%, rgba(0, 150, 200, 0.2) 100%);
  border-color: #00d4ff;
  color: #fff;
}

.mode-icon {
  font-size: 18px;
}

.mode-label {
  font-size: 11px;
}

/* 区域选择 */
.region-section {
  margin-bottom: 16px;
}

.region-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.region-btn {
  padding: 8px 4px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.region-btn:hover {
  background: rgba(0, 212, 255, 0.1);
  border-color: rgba(0, 212, 255, 0.4);
}

.region-btn.active {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.4) 0%, rgba(0, 150, 200, 0.3) 100%);
  border-color: #00d4ff;
  color: #fff;
}

.region-btn.reset {
  grid-column: span 3;
  background: rgba(255, 100, 100, 0.1);
  border-color: rgba(255, 100, 100, 0.3);
}

.region-btn.reset:hover {
  background: rgba(255, 100, 100, 0.2);
}

/* 街镇列表 */
.list-section {
  margin-bottom: 16px;
}

.district-list {
  max-height: 200px;
  overflow-y: auto;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  padding: 4px;
}

.district-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 2px;
}

.district-item:last-child {
  margin-bottom: 0;
}

.district-item:hover,
.district-item.hovered {
  background: rgba(0, 212, 255, 0.1);
}

.district-item.active {
  background: rgba(0, 212, 255, 0.25);
}

.district-color {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.district-name {
  flex: 1;
  font-size: 12px;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.district-gdp {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

/* 统计信息 */
.stats-section {
  display: flex;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  color: #00d4ff;
}

.stat-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

/* 动画 */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  max-height: 0;
  overflow: hidden;
}

/* 滚动条样式 */
.search-results::-webkit-scrollbar,
.district-list::-webkit-scrollbar {
  width: 4px;
}

.search-results::-webkit-scrollbar-track,
.district-list::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 2px;
}

.search-results::-webkit-scrollbar-thumb,
.district-list::-webkit-scrollbar-thumb {
  background: rgba(0, 212, 255, 0.3);
  border-radius: 2px;
}

.search-results::-webkit-scrollbar-thumb:hover,
.district-list::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 212, 255, 0.5);
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .map-controls {
    top: 60px;
    left: 10px;
    right: 10px;
    width: auto;
    max-width: none;
  }

  .mode-buttons {
    grid-template-columns: repeat(4, 1fr);
  }

  .region-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
