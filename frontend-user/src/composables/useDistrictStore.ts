import { ref, readonly } from 'vue'
import type { District } from '../data/shanghaiDistricts'

// 全局选中街镇状态（单例模式）
const selectedDistrict = ref<District | null>(null)

export function useDistrictStore() {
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

  return {
    // 只读状态，防止外部直接修改
    selectedDistrict: readonly(selectedDistrict),
    // 内部可写引用（供需要双向绑定的组件使用）
    _selectedDistrict: selectedDistrict,
    setSelectedDistrict,
    clearSelection,
    toggleDistrict
  }
}
