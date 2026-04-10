import { ref, readonly, computed } from 'vue'
import type { District } from '../data/shanghaiDistricts'
import { shanghaiDistricts } from '../data/shanghaiDistricts'

export type DisplayMode = 'column' | 'scatter' | 'simple'

// 全局状态（单例模式）
const selectedDistrict = ref<District | null>(null)
const searchKeyword = ref('')
const displayMode = ref<DisplayMode>('column')
const highlightedDistrict = ref<District | null>(null)

export function useDistrictStore() {
  // 搜索过滤的街镇
  const filteredDistricts = computed(() => {
    if (!searchKeyword.value.trim()) return shanghaiDistricts
    const keyword = searchKeyword.value.toLowerCase().trim()
    return shanghaiDistricts.filter(d => 
      d.name.toLowerCase().includes(keyword) ||
      d.code.includes(keyword)
    )
  })

  // 搜索建议
  const searchSuggestions = computed(() => {
    if (!searchKeyword.value.trim()) return []
    return filteredDistricts.value.slice(0, 10)
  })

  // 设置选中街镇
  const setSelectedDistrict = (district: District | null) => {
    selectedDistrict.value = district
  }

  // 设置高亮街镇（搜索定位）
  const setHighlightedDistrict = (district: District | null) => {
    highlightedDistrict.value = district
    if (district) {
      selectedDistrict.value = district
    }
  }

  // 清除选中
  const clearSelection = () => {
    selectedDistrict.value = null
    highlightedDistrict.value = null
  }

  // 切换选中状态
  const toggleDistrict = (district: District) => {
    if (selectedDistrict.value?.code === district.code) {
      selectedDistrict.value = null
    } else {
      selectedDistrict.value = district
    }
  }

  // 设置搜索关键词
  const setSearchKeyword = (keyword: string) => {
    searchKeyword.value = keyword
  }

  // 搜索并定位街镇
  const searchAndLocate = (district: District) => {
    searchKeyword.value = district.name
    setHighlightedDistrict(district)
  }

  // 切换展示模式
  const setDisplayMode = (mode: DisplayMode) => {
    displayMode.value = mode
  }

  return {
    // 只读状态，防止外部直接修改
    selectedDistrict: readonly(selectedDistrict),
    highlightedDistrict: readonly(highlightedDistrict),
    searchKeyword: readonly(searchKeyword),
    displayMode: readonly(displayMode),
    filteredDistricts,
    searchSuggestions,
    
    // 内部可写引用（供需要双向绑定的组件使用）
    _selectedDistrict: selectedDistrict,
    _searchKeyword: searchKeyword,
    _highlightedDistrict: highlightedDistrict,
    
    // 方法
    setSelectedDistrict,
    setHighlightedDistrict,
    clearSelection,
    toggleDistrict,
    setSearchKeyword,
    searchAndLocate,
    setDisplayMode
  }
}
