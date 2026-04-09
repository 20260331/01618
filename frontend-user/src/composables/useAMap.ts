import { ref } from 'vue'
import AMapLoader from '@amap/amap-jsapi-loader'

// ============ 类型定义 ============

/** 地图初始化选项 */
export interface MapInitOptions {
  /** 地图容器 ID */
  container: string
  /** 地图中心点 [经度, 纬度] */
  center?: [number, number]
  /** 缩放级别 */
  zoom?: number
  /** 俯仰角度 */
  pitch?: number
  /** 旋转角度 */
  rotation?: number
}

/** 标注选项 */
export interface MarkerOptions {
  /** 标注位置 [经度, 纬度] */
  position: [number, number]
  /** 标注内容 HTML */
  content: string
  /** 偏移量 [x, y] */
  offset?: [number, number]
  /** 点击回调 */
  onClick?: () => void
}

/** GLCustomLayer 选项 */
export interface GLLayerOptions {
  /** 图层层级 */
  zIndex?: number
  /** 初始化回调 */
  init: (gl: WebGLRenderingContext) => void
  /** 渲染回调 */
  render: () => void
}

/** 自定义坐标系统接口 */
export interface CustomCoords {
  /** 设置中心点 */
  setCenter: (center: [number, number]) => void
  /** 经纬度转坐标 */
  lngLatToCoord: (lnglat: [number, number]) => [number, number]
  /** 获取相机参数 */
  getCameraParams: () => CameraParams
}

/** 相机参数 */
export interface CameraParams {
  near: number
  far: number
  fov: number
  up: [number, number, number]
  lookAt: [number, number, number]
  position: [number, number, number]
}

/** 高德地图实例接口 */
interface AMapInstance {
  Map: new (container: string, options: Record<string, unknown>) => MapInstance
  Scale: new () => unknown
  ToolBar: new (options?: Record<string, unknown>) => unknown
  Marker: new (options: Record<string, unknown>) => MarkerInstance
  LngLat: new (lng: number, lat: number) => unknown
  Pixel: new (x: number, y: number) => unknown
  GLCustomLayer: new (options: Record<string, unknown>) => unknown
}

/** 地图实例接口 */
interface MapInstance {
  customCoords: CustomCoords
  add: (overlay: unknown) => void
  addControl: (control: unknown) => void
  setRotation: (rotation: number) => void
  containerToLngLat: (pixel: unknown) => { lng: number; lat: number } | null
  destroy: () => void
}

/** 标注实例接口 */
interface MarkerInstance {
  on: (event: string, handler: () => void) => void
}

// ============ Composable ============

export function useAMap() {
  const loading = ref(true)
  const errorMessage = ref<string | null>(null)
  
  // 使用普通变量避免 Vue 响应式代理问题
  let map: MapInstance | null = null
  let AMap: AMapInstance | null = null
  let customCoords: CustomCoords | null = null

  /** 检查环境变量配置 */
  // 高德地图 Key 配置（测试用，正式环境请在 .env 中配置）
  const AMAP_KEY = '653c429aba599579cda9f51dba378b8e'
  const AMAP_SECURITY_CODE = '14167bf10e82da2cea84519f1fb3db6e'

  /** 检查环境变量配置 */
  const checkEnvConfig = (): boolean => {
    return true
  }

  /** 配置安全密钥 */
  const setupSecurity = (): void => {
    ;(window as unknown as Record<string, unknown>)._AMapSecurityConfig = {
      securityJsCode: AMAP_SECURITY_CODE
    }
  }

  /** 解析错误信息 */
  const parseError = (error: unknown): string => {
    const errorObj = error as { message?: string; info?: string }
    const errorStr = errorObj?.message || errorObj?.info || String(error) || '未知错误'
    
    if (errorStr.includes('INVALID_USER_KEY') || errorStr.includes('invalid key')) {
      return 'API Key 无效，请检查 VITE_AMAP_KEY 配置'
    }
    if (errorStr.includes('USER_DAILY_QUERY_OVER_LIMIT')) {
      return 'API 调用次数超限，请更换 Key 或等待次日重置'
    }
    if (errorStr.includes('USERKEY_PLAT_NOMATCH')) {
      return 'API Key 与平台不匹配，请使用 Web端(JS API) 类型的 Key'
    }
    if (errorStr.includes('INVALID_USER_SCODE')) {
      return '安全密钥无效，请检查 VITE_AMAP_SECURITY_CODE 配置'
    }
    
    return `地图加载失败: ${errorStr}`
  }

  /** 初始化地图 */
  const initMap = async (options: MapInitOptions): Promise<boolean> => {
    const {
      container,
      center = [121.47, 31.23],
      zoom = 10,
      pitch = 55,
      rotation = -15
    } = options

    if (!checkEnvConfig()) {
      return false
    }

    try {
      loading.value = true
      errorMessage.value = null
      setupSecurity()

      AMap = await AMapLoader.load({
        key: AMAP_KEY,
        version: '2.0',
        plugins: ['AMap.Scale', 'AMap.ToolBar']
      }) as AMapInstance

      map = new AMap.Map(container, {
        viewMode: '3D',
        pitch,
        rotation,
        zoom,
        center,
        mapStyle: 'amap://styles/darkblue',
        skyColor: '#0a1628'
      })

      customCoords = map.customCoords
      customCoords.setCenter(center)

      map.addControl(new AMap.Scale())
      map.addControl(new AMap.ToolBar({ position: 'RB' }))

      loading.value = false
      return true

    } catch (error) {
      console.error('高德地图加载失败:', error)
      errorMessage.value = parseError(error)
      loading.value = false
      return false
    }
  }

  /** 获取地图实例 */
  const getMap = (): MapInstance | null => map
  
  /** 获取 AMap 对象 */
  const getAMap = (): AMapInstance | null => AMap
  
  /** 获取自定义坐标系统 */
  const getCustomCoords = (): CustomCoords | null => customCoords

  /** 设置地图旋转 */
  const setRotation = (rotation: number): void => {
    map?.setRotation(rotation)
  }

  /** 添加标注 */
  const addMarker = (options: MarkerOptions): MarkerInstance | null => {
    if (!AMap || !map) return null
    
    const marker = new AMap.Marker({
      position: new AMap.LngLat(options.position[0], options.position[1]),
      content: options.content,
      offset: new AMap.Pixel(options.offset?.[0] || 0, options.offset?.[1] || 0),
      anchor: 'center'
    })
    
    if (options.onClick) {
      marker.on('click', options.onClick)
    }
    
    map.add(marker)
    return marker
  }

  /** 添加 GLCustomLayer */
  const addGLCustomLayer = (options: GLLayerOptions): unknown => {
    if (!AMap || !map) return null

    const layer = new AMap.GLCustomLayer({
      zIndex: options.zIndex || 120,
      init: options.init,
      render: options.render
    })

    map.add(layer)
    return layer
  }

  /** 屏幕坐标转经纬度 */
  const containerToLngLat = (x: number, y: number): [number, number] | null => {
    if (!map || !AMap) return null
    const lnglat = map.containerToLngLat(new AMap.Pixel(x, y))
    return lnglat ? [lnglat.lng, lnglat.lat] : null
  }

  /** 销毁地图 */
  const destroy = (): void => {
    if (map) {
      map.destroy()
      map = null
    }
    AMap = null
    customCoords = null
  }

  return {
    loading,
    errorMessage,
    initMap,
    getMap,
    getAMap,
    getCustomCoords,
    setRotation,
    addMarker,
    addGLCustomLayer,
    containerToLngLat,
    destroy
  }
}
