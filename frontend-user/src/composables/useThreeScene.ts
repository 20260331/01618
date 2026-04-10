import * as THREE from 'three'
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import type { District } from '../data/shanghaiDistricts'
import { ref } from 'vue'

export type DisplayMode = 'standard' | 'simple' | 'heatmap' | 'bubble' | 'icon'

export interface CustomCoords {
  lngLatToCoord: (lnglat: [number, number]) => [number, number]
  getCameraParams: () => {
    near: number
    far: number
    fov: number
    up: [number, number, number]
    lookAt: [number, number, number]
    position: [number, number, number]
  }
  setCenter: (center: [number, number]) => void
}

// 存储街镇数据和对应的 mesh，用于动态更新位置
interface DistrictMeshData {
  district: District
  group: THREE.Group
  height: number
  radius: number
}

export function useThreeScene() {
  // 使用普通变量避免 Vue 响应式代理导致 Three.js 对象出问题
  let scene: THREE.Scene | null = null
  let camera: THREE.PerspectiveCamera | null = null
  let renderer: THREE.WebGLRenderer | null = null
  let labelRenderer: CSS2DRenderer | null = null
  let particles: THREE.Points | null = null
  let customCoords: CustomCoords | null = null
  let districtMeshes: DistrictMeshData[] = []
  let onLabelClick: ((district: District) => void) | null = null
  
  const currentMode = ref<DisplayMode>('standard')

  // 初始化场景
  const initScene = (coords: CustomCoords): THREE.Scene => {
    customCoords = coords
    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera()

    // 添加光源
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0x00d4ff, 0.8)
    directionalLight.position.set(1, 1, 1)
    scene.add(directionalLight)

    const pointLight = new THREE.PointLight(0xff6b6b, 0.5, 100000)
    pointLight.position.set(0, 0, 10000)
    scene.add(pointLight)

    return scene
  }

  // 初始化渲染器
  const initRenderer = (gl: WebGLRenderingContext): THREE.WebGLRenderer => {
    renderer = new THREE.WebGLRenderer({
      context: gl,
      alpha: true
    })
    renderer.autoClear = false
    return renderer
  }

  // 创建街镇 3D 几何体 - 基于中心点创建柱子
  const createDistrictMesh = (district: District): THREE.Group => {
    if (!customCoords) throw new Error('CustomCoords not initialized')
    
    const group = new THREE.Group()

    // 根据 GDP 计算高度
    const height = (district.gdp / 100) * 800
    
    // 柱子半径根据面积计算
    const radius = Math.sqrt(district.area) * 80 + 200

    // 创建圆柱体
    const geometry = new THREE.CylinderGeometry(radius, radius * 1.2, height, 32)
    const color = new THREE.Color(district.color)

    const material = new THREE.MeshPhongMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      emissive: color,
      emissiveIntensity: 0.3
    })

    const mesh = new THREE.Mesh(geometry, material)
    // 圆柱体默认是 Y 轴方向，需要旋转到 Z 轴方向
    mesh.rotation.x = Math.PI / 2
    mesh.userData = { district }
    group.add(mesh)

    // 添加边框线
    const edgeGeometry = new THREE.EdgesGeometry(geometry)
    const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.6 })
    const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial)
    edges.rotation.x = Math.PI / 2
    group.add(edges)

    // 添加顶部发光圆盘
    const topGeometry = new THREE.CircleGeometry(radius * 1.1, 32)
    const topMaterial = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    })
    const topMesh = new THREE.Mesh(topGeometry, topMaterial)
    topMesh.name = 'top'
    group.add(topMesh)

    // 添加底部光环
    const ringGeometry = new THREE.RingGeometry(radius * 1.2, radius * 1.5, 32)
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: district.color,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide
    })
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial)
    ringMesh.name = 'ring'
    group.add(ringMesh)

    // 创建 CSS2D 标签（与柱子绑定，永远同步）
    const labelDiv = document.createElement('div')
    labelDiv.className = 'district-label'
    labelDiv.innerHTML = district.name
    labelDiv.style.cssText = `
      background: linear-gradient(135deg, rgba(0,20,40,0.9), rgba(0,60,100,0.8));
      border: 2px solid ${district.color};
      border-radius: 6px;
      padding: 6px 12px;
      color: #fff;
      font-size: 12px;
      font-weight: bold;
      white-space: nowrap;
      box-shadow: 0 0 15px ${district.color}60;
      cursor: pointer;
      pointer-events: auto;
      user-select: none;
    `
    labelDiv.addEventListener('click', (e) => {
      e.stopPropagation()
      if (onLabelClick) onLabelClick(district)
    })
    
    const label = new CSS2DObject(labelDiv)
    label.name = 'label'
    label.center.set(0.5, 0)  // 标签底部中心对齐
    group.add(label)

    // 存储数据用于动态更新
    districtMeshes.push({ district, group, height, radius })

    return group
  }

  // 创建简洁模式标签
  const createSimpleLabel = (district: District): THREE.Group => {
    if (!customCoords) throw new Error('CustomCoords not initialized')
    
    const group = new THREE.Group()
    const height = 100
    const radius = 100

    // 小圆圈标记
    const circleGeometry = new THREE.CircleGeometry(radius, 16)
    const color = new THREE.Color(district.color)
    const circleMaterial = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    })
    const circle = new THREE.Mesh(circleGeometry, circleMaterial)
    circle.position.z = 10
    group.add(circle)

    // 简洁标签 - 只显示名称缩写或短名
    const labelDiv = document.createElement('div')
    labelDiv.className = 'district-label simple-label'
    const displayName = district.name.length > 4 ? district.name.slice(0, 4) : district.name
    labelDiv.innerHTML = displayName
    labelDiv.style.cssText = `
      background: linear-gradient(135deg, rgba(0,20,40,0.85), rgba(0,40,80,0.75));
      border: 1px solid ${district.color};
      border-radius: 4px;
      padding: 3px 6px;
      color: #fff;
      font-size: 10px;
      font-weight: bold;
      white-space: nowrap;
      box-shadow: 0 0 8px ${district.color}40;
      cursor: pointer;
      pointer-events: auto;
      user-select: none;
    `
    labelDiv.addEventListener('click', (e) => {
      e.stopPropagation()
      if (onLabelClick) onLabelClick(district)
    })
    
    const label = new CSS2DObject(labelDiv)
    label.name = 'label'
    label.center.set(0.5, 0)
    group.add(label)

    districtMeshes.push({ district, group, height, radius })
    return group
  }

  // 创建热力图模式
  const createHeatmapMesh = (district: District): THREE.Group => {
    if (!customCoords) throw new Error('CustomCoords not initialized')
    
    const group = new THREE.Group()
    const maxGdp = 5000
    const intensity = Math.min(district.gdp / maxGdp, 1)
    
    const height = 50 + intensity * 300
    const radius = 400

    // 颜色根据强度从蓝到红渐变
    const hue = (1 - intensity) * 0.65  // 0.65是蓝色，0是红色
    const color = new THREE.Color().setHSL(hue, 1, 0.5)
    
    const geometry = new THREE.CylinderGeometry(radius, radius, height, 24)
    const material = new THREE.MeshPhongMaterial({
      color,
      transparent: true,
      opacity: 0.6 + intensity * 0.3,
      side: THREE.DoubleSide,
      emissive: color,
      emissiveIntensity: intensity * 0.5
    })

    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.x = Math.PI / 2
    mesh.userData = { district }
    group.add(mesh)

    // 标签只在hover时显示（通过CSS控制）
    const labelDiv = document.createElement('div')
    labelDiv.className = 'district-label heatmap-label'
    labelDiv.innerHTML = `<strong>${district.name}</strong><br/>GDP: ${district.gdp} 亿元`
    labelDiv.style.cssText = `
      background: rgba(0,0,0,0.9);
      border: 1px solid ${color.getStyle()};
      border-radius: 4px;
      padding: 5px 8px;
      color: #fff;
      font-size: 9px;
      white-space: nowrap;
      cursor: pointer;
      pointer-events: auto;
      user-select: none;
      opacity: 0;
      transition: opacity 0.2s;
    `
    labelDiv.addEventListener('mouseenter', () => { labelDiv.style.opacity = '1' })
    labelDiv.addEventListener('mouseleave', () => { labelDiv.style.opacity = '0' })
    labelDiv.addEventListener('click', (e) => {
      e.stopPropagation()
      if (onLabelClick) onLabelClick(district)
    })
    
    const label = new CSS2DObject(labelDiv)
    label.name = 'label'
    label.center.set(0.5, 0)
    group.add(label)

    districtMeshes.push({ district, group, height, radius })
    return group
  }

  // 创建气泡模式
  const createBubbleMesh = (district: District): THREE.Group => {
    if (!customCoords) throw new Error('CustomCoords not initialized')
    
    const group = new THREE.Group()
    
    // 气泡大小根据人口
    const bubbleSize = Math.sqrt(district.population / 10000) * 150 + 100
    const height = bubbleSize
    const radius = bubbleSize

    const geometry = new THREE.SphereGeometry(bubbleSize, 16, 16)
    const color = new THREE.Color(district.color)
    const material = new THREE.MeshPhongMaterial({
      color,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      emissive: color,
      emissiveIntensity: 0.2
    })

    const mesh = new THREE.Mesh(geometry, material)
    mesh.userData = { district }
    group.add(mesh)

    // 添加光环
    const ringGeometry = new THREE.RingGeometry(bubbleSize * 0.3, bubbleSize * 1.3, 32)
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: district.color,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide
    })
    const ring = new THREE.Mesh(ringGeometry, ringMaterial)
    ring.position.z = -bubbleSize * 0.5
    group.add(ring)

    // 简洁标签
    const labelDiv = document.createElement('div')
    labelDiv.className = 'district-label bubble-label'
    labelDiv.innerHTML = `<span style="font-size:11px">${district.name.slice(0, 3)}</span>`
    labelDiv.style.cssText = `
      background: transparent;
      color: #fff;
      font-size: 10px;
      font-weight: bold;
      text-shadow: 0 0 6px rgba(0,0,0,0.8), 0 0 3px ${district.color};
      cursor: pointer;
      pointer-events: auto;
      user-select: none;
    `
    labelDiv.addEventListener('click', (e) => {
      e.stopPropagation()
      if (onLabelClick) onLabelClick(district)
    })
    
    const label = new CSS2DObject(labelDiv)
    label.name = 'label'
    label.center.set(0.5, 0.5)
    group.add(label)

    districtMeshes.push({ district, group, height, radius })
    return group
  }

  // 创建图标模式
  const createIconMarker = (district: District): THREE.Group => {
    if (!customCoords) throw new Error('CustomCoords not initialized')
    
    const group = new THREE.Group()
    const height = 200
    const radius = 120

    // 使用统一的小图标标记（菱形/准星形状）
    const shape = new THREE.Shape()
    shape.moveTo(0, radius)
    shape.lineTo(radius * 0.7, 0)
    shape.lineTo(0, -radius * 0.5)
    shape.lineTo(-radius * 0.7, 0)
    shape.lineTo(0, radius)

    const iconGeometry = new THREE.ShapeGeometry(shape)
    const color = new THREE.Color(district.color)
    const iconMaterial = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    })
    const icon = new THREE.Mesh(iconGeometry, iconMaterial)
    icon.position.z = 50
    group.add(icon)

    // 添加悬停显示名称标签 - 创建一个包裹层以增加悬停触发区域
    const wrapperDiv = document.createElement('div')
    wrapperDiv.style.cssText = `
      position: relative;
      pointer-events: auto;
      padding: 30px;
      margin: -30px;
    `
    
    const labelDiv = document.createElement('div')
    labelDiv.className = 'district-label icon-label'
    labelDiv.innerHTML = district.name
    labelDiv.style.cssText = `
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 100%;
      background: linear-gradient(135deg, rgba(0,20,40,0.95), rgba(0,50,80,0.9));
      border: 1px solid ${district.color};
      border-radius: 4px;
      padding: 4px 8px;
      color: #fff;
      font-size: 11px;
      font-weight: bold;
      white-space: nowrap;
      box-shadow: 0 0 10px ${district.color}50;
      cursor: pointer;
      user-select: none;
      opacity: 0;
      transition: opacity 0.2s ease;
      pointer-events: none;
    `
    wrapperDiv.appendChild(labelDiv)
    
    wrapperDiv.addEventListener('click', (e) => {
      e.stopPropagation()
      if (onLabelClick) onLabelClick(district)
    })
    
    // 悬停事件绑定到包裹层
    wrapperDiv.addEventListener('mouseenter', () => {
      labelDiv.style.opacity = '1'
      labelDiv.style.pointerEvents = 'auto'
    })
    wrapperDiv.addEventListener('mouseleave', () => {
      labelDiv.style.opacity = '0'
      labelDiv.style.pointerEvents = 'none'
    })
    
    const label = new CSS2DObject(wrapperDiv)
    label.name = 'label'
    label.center.set(0.5, 1)
    group.add(label)

    icon.userData = { district }

    districtMeshes.push({ district, group, height, radius })
    return group
  }

  // 创建所有街镇模型 - 根据模式选择
  const createDistrictMeshes = (districts: District[], mode: DisplayMode = 'standard'): THREE.Group[] => {
    currentMode.value = mode
    districtMeshes = []
    
    switch (mode) {
      case 'simple':
        return districts.map(district => createSimpleLabel(district))
      case 'heatmap':
        return districts.map(district => createHeatmapMesh(district))
      case 'bubble':
        return districts.map(district => createBubbleMesh(district))
      case 'icon':
        return districts.map(district => createIconMarker(district))
      default:
        return districts.map(district => createDistrictMesh(district))
    }
  }

  // 创建粒子系统
  const createParticles = (): THREE.Points => {
    if (!customCoords) throw new Error('CustomCoords not initialized')
    
    const particleCount = 500
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)

    const center = customCoords.lngLatToCoord([121.47, 31.23])
    const range = 50000

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = center[0] + (Math.random() - 0.5) * range
      positions[i * 3 + 1] = center[1] + (Math.random() - 0.5) * range
      positions[i * 3 + 2] = Math.random() * 5000 + 500

      const t = Math.random()
      colors[i * 3] = t * 0.5 + 0.5
      colors[i * 3 + 1] = t * 0.5 + 0.8
      colors[i * 3 + 2] = 1
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: 80,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    })

    particles = new THREE.Points(geometry, material)
    return particles
  }

  // 更新粒子动画
  const updateParticles = () => {
    if (!particles || !customCoords) return

    const positions = particles.geometry.attributes.position.array as Float32Array
    const center = customCoords.lngLatToCoord([121.47, 31.23])
    const range = 50000
    
    for (let i = 0; i < positions.length / 3; i++) {
      positions[i * 3 + 2] += 10
      if (positions[i * 3 + 2] > 6000) {
        positions[i * 3 + 2] = 500
        // 重新随机位置
        positions[i * 3] = center[0] + (Math.random() - 0.5) * range
        positions[i * 3 + 1] = center[1] + (Math.random() - 0.5) * range
      }
    }
    particles.geometry.attributes.position.needsUpdate = true
  }

  // 更新所有柱子位置（每帧调用）
  const updateDistrictPositions = () => {
    if (!customCoords) return

    for (const data of districtMeshes) {
      const centerPos = customCoords.lngLatToCoord([data.district.center[0], data.district.center[1]])
      
      // 更新 group 内所有子对象的位置
      data.group.children.forEach(child => {
        if (child.name === 'top') {
          // 顶部圆盘
          child.position.set(centerPos[0], centerPos[1], data.height + 10)
        } else if (child.name === 'ring') {
          // 底部光环
          child.position.set(centerPos[0], centerPos[1], 5)
        } else if (child.name === 'label') {
          // 标签放在柱子顶部上方
          child.position.set(centerPos[0], centerPos[1], data.height + 100)
        } else {
          // 柱子和边框
          child.position.set(centerPos[0], centerPos[1], data.height / 2)
        }
      })
    }
  }

  // 初始化 CSS2D 标签渲染器
  const initLabelRenderer = (container: HTMLElement): CSS2DRenderer => {
    labelRenderer = new CSS2DRenderer()
    labelRenderer.setSize(container.clientWidth, container.clientHeight)
    labelRenderer.domElement.style.position = 'absolute'
    labelRenderer.domElement.style.top = '0'
    labelRenderer.domElement.style.left = '0'
    labelRenderer.domElement.style.pointerEvents = 'none'
    labelRenderer.domElement.style.zIndex = '10'
    container.appendChild(labelRenderer.domElement)
    
    // 监听容器大小变化
    const resizeObserver = new ResizeObserver(() => {
      if (labelRenderer) {
        labelRenderer.setSize(container.clientWidth, container.clientHeight)
      }
    })
    resizeObserver.observe(container)
    
    return labelRenderer
  }

  // 设置标签点击回调
  const setLabelClickHandler = (handler: (district: District) => void) => {
    onLabelClick = handler
  }

  // 渲染帧
  const renderFrame = (center: [number, number]) => {
    if (!renderer || !scene || !camera || !customCoords) return

    customCoords.setCenter(center)
    const { near, far, fov, up, lookAt, position } = customCoords.getCameraParams()

    camera.near = near
    camera.far = far
    camera.fov = fov
    camera.position.set(position[0], position[1], position[2])
    camera.up.set(up[0], up[1], up[2])
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2])
    camera.updateProjectionMatrix()

    // 更新柱子位置（关键：每帧重新计算坐标）
    updateDistrictPositions()
    updateParticles()

    renderer.resetState()
    renderer.render(scene, camera)
    
    // 渲染 CSS2D 标签
    if (labelRenderer) {
      labelRenderer.render(scene, camera)
    }
  }

  // 获取场景
  const getScene = () => scene

  // 清理所有街镇模型（用于切换模式）
  const clearDistrictMeshes = () => {
    if (!scene) return

    // 从场景中移除并清理每个街镇的资源
    for (const data of districtMeshes) {
      data.group.traverse((obj) => {
        const mesh = obj as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach(m => m.dispose())
          } else {
            mesh.material.dispose()
          }
        }
      })
      scene.remove(data.group)
    }

    // 清空数组
    districtMeshes = []
  }

  // 清理资源
  const dispose = () => {
    if (scene) {
      scene.clear()
      scene = null
    }
    if (renderer) {
      renderer.dispose()
      renderer = null
    }
    if (labelRenderer) {
      labelRenderer.domElement.remove()
      labelRenderer = null
    }
    camera = null
    particles = null
    customCoords = null
    districtMeshes = []
    onLabelClick = null
  }

  return {
    initScene,
    initRenderer,
    initLabelRenderer,
    setLabelClickHandler,
    createDistrictMesh,
    createDistrictMeshes,
    createParticles,
    updateParticles,
    renderFrame,
    getScene,
    clearDistrictMeshes,
    dispose,
    currentMode,
    districtMeshes
  }
}
