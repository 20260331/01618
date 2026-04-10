import { ref, readonly, computed } from 'vue'
import type { District } from '../data/shanghaiDistricts'
import { shanghaiDistricts } from '../data/shanghaiDistricts'

// 展示模式类型
export type DisplayMode = 'full' | 'cluster' | 'simplified' | 'heatmap' | 'list'

// 区域分组配置
export const regionGroups = {
  '中心城区': ['黄浦区', '静安区', '徐汇区', '长宁区', '普陀区', '虹口区', '杨浦区'],
  '浦东新区': ['浦东新区'],
  '闵行区': ['闵行区'],
  '宝山区': ['宝山区'],
  '嘉定区': ['嘉定区'],
  '松江区': ['松江区'],
  '青浦区': ['青浦区'],
  '奉贤区': ['奉贤区'],
  '金山区': ['金山区'],
  '崇明区': ['崇明区']
}

// 重要街镇列表（简化模式下显示）
export const importantDistricts = [
  '陆家嘴街道', '外滩街道', '静安寺街道', '徐家汇街道', '五角场街道',
  '虹桥镇', '莘庄镇', '七宝镇', '吴淞街道', '嘉定镇街道',
  '松江镇', '青浦镇', '南桥镇', '金山卫镇', '城桥镇',
  '张江镇', '川沙新镇', '北蔡镇', '花木街道', '周浦镇'
]

// 全局状态（单例模式）
const selectedDistrict = ref<District | null>(null)
const displayMode = ref<DisplayMode>('simplified') // 默认使用简化模式
const searchQuery = ref('')
const selectedRegion = ref<string | null>(null)
const hoveredDistrict = ref<District | null>(null)

export function useDistrictStore() {
  // 根据展示模式筛选街镇
  const filteredDistricts = computed(() => {
    let districts = shanghaiDistricts

    // 根据展示模式筛选
    switch (displayMode.value) {
      case 'simplified':
        // 简化模式：只显示重要街镇
        districts = districts.filter(d => importantDistricts.includes(d.name))
        break
      case 'cluster':
        // 聚合模式：如果选择了区域，只显示该区域的街镇
        if (selectedRegion.value) {
          districts = districts.filter(d => d.name.includes(selectedRegion.value!.replace('区', '')))
        }
        break
      default:
        break
    }

    // 搜索筛选
    if (searchQuery.value.trim()) {
      const query = searchQuery.value.toLowerCase()
      districts = districts.filter(d => 
        d.name.toLowerCase().includes(query) ||
        d.code.includes(query)
      )
    }

    return districts
  })

  // 搜索结果列表
  const searchResults = computed(() => {
    if (!searchQuery.value.trim()) return []
    const query = searchQuery.value.toLowerCase()
    return shanghaiDistricts.filter(d => 
      d.name.toLowerCase().includes(query)
    ).slice(0, 10) // 最多显示10个结果
  })

  // 按区域分组的街镇
  const districtsByRegion = computed(() => {
    const groups: Record<string, District[]> = {}
    
    for (const [region, keywords] of Object.entries(regionGroups)) {
      groups[region] = shanghaiDistricts.filter(d => {
        return keywords.some(keyword => d.name.includes(keyword.replace('区', '')))
      })
    }
    
    return groups
  })

  // 设置选中街镇
  const setSelectedDistrict = (district: District | null) => {
    selectedDistrict.value = district
  }

  // 清除选中
  const clearSelection = () => {
    selectedDistrict.value = null
  }

  // 切换选中状态
  const toggleDistrict = (district: District) => {
    if (selectedDistrict.value?.code === district.code) {
      selectedDistrict.value = null
    } else {
      selectedDistrict.value = district
    }
  }

  // 设置展示模式
  const setDisplayMode = (mode: DisplayMode) => {
    displayMode.value = mode
    // 切换模式时清除区域选择
    if (mode !== 'cluster') {
      selectedRegion.value = null
    }
  }

  // 设置搜索词
  const setSearchQuery = (query: string) => {
    searchQuery.value = query
  }

  // 设置选中区域
  const setSelectedRegion = (region: string | null) => {
    selectedRegion.value = region
  }

  // 设置悬停街镇
  const setHoveredDistrict = (district: District | null) => {
    hoveredDistrict.value = district
  }

  // 定位到街镇
  const locateDistrict = (district: District) => {
    selectedDistrict.value = district
    searchQuery.value = ''
  }

  return {
    // 状态
    selectedDistrict: readonly(selectedDistrict),
    displayMode: readonly(displayMode),
    searchQuery: readonly(searchQuery),
    selectedRegion: readonly(selectedRegion),
    hoveredDistrict: readonly(hoveredDistrict),
    
    // 计算属性
    filteredDistricts,
    searchResults,
    districtsByRegion,
    
    // 内部可写引用
    _selectedDistrict: selectedDistrict,
    _displayMode: displayMode,
    _searchQuery: searchQuery,
    
    // 方法
    setSelectedDistrict,
    clearSelection,
    toggleDistrict,
    setDisplayMode,
    setSearchQuery,
    setSelectedRegion,
    setHoveredDistrict,
    locateDistrict
  }
}
