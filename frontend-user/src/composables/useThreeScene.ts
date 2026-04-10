import * as THREE from 'three'
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import type { District } from '../data/shanghaiDistricts'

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

  // 创建所有街镇模型
  const createDistrictMeshes = (districts: District[]): THREE.Group[] => {
    return districts.map(district => createDistrictMesh(district))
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

  // 切换到柱图模式
  const switchToColumnMode = () => {
    if (!scene) return
    for (const data of districtMeshes) {
      data.group.visible = true
      data.group.children.forEach(child => {
        if (child.type === 'Mesh' || child.type === 'LineSegments') {
          child.visible = true
        } else if (child.name === 'label') {
          child.visible = true
        }
      })
    }
    // 隐藏粒子（除了背景粒子）
    if (particles) {
      particles.visible = true
    }
  }

  // 切换到散点图模式
  const switchToScatterMode = () => {
    if (!scene) return
    for (const data of districtMeshes) {
      data.group.children.forEach(child => {
        if (child.name !== 'label') {
          child.visible = false
        }
      })
    }
    // 确保粒子可见
    if (particles) {
      particles.visible = true
    }
  }

  // 切换到精简模式
  const switchToSimpleMode = () => {
    if (!scene) return
    for (const data of districtMeshes) {
      data.group.children.forEach(child => {
        if (child.type === 'Mesh' || child.type === 'LineSegments') {
          child.visible = false
        } else if (child.name === 'label') {
          child.visible = true
        }
      })
    }
    // 隐藏背景粒子
    if (particles) {
      particles.visible = false
    }
  }

  // 高亮指定街镇
  const highlightDistrict = (district: District) => {
    if (!scene) return
    for (const data of districtMeshes) {
      if (data.district.code === district.code) {
        // 高亮匹配的街镇
        data.group.children.forEach(child => {
          if (child instanceof THREE.Mesh && child.material) {
            const material = child.material as THREE.MeshPhongMaterial
            if (material.emissiveIntensity !== undefined) {
              material.emissiveIntensity = 0.8
              material.opacity = 1
            }
          }
        })
        // 让高亮街镇显示在最前
        data.group.renderOrder = 1000
      } else {
        // 其他街镇变暗
        data.group.children.forEach(child => {
          if (child instanceof THREE.Mesh && child.material) {
            const material = child.material as THREE.MeshPhongMaterial
            if (material.emissiveIntensity !== undefined) {
              material.emissiveIntensity = 0.15
              material.opacity = 0.4
            }
          }
        })
        data.group.renderOrder = 0
      }
    }
  }

  // 清除所有高亮
  const clearHighlight = () => {
    if (!scene) return
    for (const data of districtMeshes) {
      data.group.children.forEach(child => {
        if (child instanceof THREE.Mesh && child.material) {
          const material = child.material as THREE.MeshPhongMaterial
          if (material.emissiveIntensity !== undefined) {
            material.emissiveIntensity = 0.3
            material.opacity = 0.85
          }
        }
      })
      data.group.renderOrder = 0
    }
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
    switchToColumnMode,
    switchToScatterMode,
    switchToSimpleMode,
    highlightDistrict,
    clearHighlight,
    renderFrame,
    getScene,
    dispose
  }
}
