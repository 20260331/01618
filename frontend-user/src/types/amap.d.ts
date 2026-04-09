// 高德地图类型声明
declare global {
  interface Window {
    _AMapSecurityConfig: {
      securityJsCode: string
    }
  }
}

export interface AMapInstance {
  Map: new (container: string | HTMLElement, options: MapOptions) => MapInstance
  Scale: new () => MapControl
  ToolBar: new (options?: { position?: string }) => MapControl
  GLCustomLayer: new (options: GLCustomLayerOptions) => GLCustomLayerInstance
}

export interface MapOptions {
  viewMode?: '2D' | '3D'
  pitch?: number
  rotation?: number
  zoom?: number
  center?: [number, number]
  mapStyle?: string
  skyColor?: string
}

export interface MapInstance {
  customCoords: CustomCoords
  add: (layer: GLCustomLayerInstance) => void
  addControl: (control: MapControl) => void
  on: (event: string, handler: (e: MapEvent) => void) => void
  setRotation: (rotation: number) => void
  destroy: () => void
}

export interface MapControl {
  // 控件基础接口
}

export interface MapEvent {
  lnglat: {
    lng: number
    lat: number
  }
}

export interface CustomCoords {
  setCenter: (center: [number, number]) => void
  lngLatToCoord: (lnglat: [number, number]) => [number, number]
  getCameraParams: () => CameraParams
}

export interface CameraParams {
  near: number
  far: number
  fov: number
  up: [number, number, number]
  lookAt: [number, number, number]
  position: [number, number, number]
}

export interface GLCustomLayerOptions {
  zIndex?: number
  init?: (gl: WebGLRenderingContext) => void
  render?: () => void
}

export interface GLCustomLayerInstance {
  // GLCustomLayer 实例接口
}
