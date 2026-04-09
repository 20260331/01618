<template>
  <div class="dashboard">
    <!-- 角落装饰 -->
    <div class="corner corner-tl" />
    <div class="corner corner-tr" />
    <div class="corner corner-bl" />
    <div class="corner corner-br" />
    
    <!-- 主要组件 -->
    <Header />
    <AMapContainer />
    <LeftPanel />
    <RightPanel />
    <BottomPanel />
    
    <!-- 加载动画 -->
    <transition name="fade">
      <div
        v-if="loading"
        class="loading-overlay"
      >
        <div class="loading-content">
          <div class="loading-spinner" />
          <div class="loading-text">
            数据加载中...
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Header from './components/Header.vue'
import AMapContainer from './components/AMapContainer.vue'
import LeftPanel from './components/LeftPanel.vue'
import RightPanel from './components/RightPanel.vue'
import BottomPanel from './components/BottomPanel.vue'

const loading = ref(true)

onMounted(() => {
  setTimeout(() => {
    loading.value = false
  }, 1500)
})
</script>

<style scoped>
.dashboard {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: #0a0e27;
}

/* 角落装饰 */
.corner {
  position: absolute;
  width: 30px;
  height: 30px;
  border: 2px solid #00d4ff;
  z-index: 100;
  pointer-events: none;
  opacity: 0.6;
}

.corner-tl {
  top: 5px;
  left: 5px;
  border-right: none;
  border-bottom: none;
}

.corner-tr {
  top: 5px;
  right: 5px;
  border-left: none;
  border-bottom: none;
}

.corner-bl {
  bottom: 5px;
  left: 5px;
  border-right: none;
  border-top: none;
}

.corner-br {
  bottom: 5px;
  right: 5px;
  border-left: none;
  border-top: none;
}

/* 加载动画 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #0a0e27;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-content {
  text-align: center;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(0, 212, 255, 0.2);
  border-top-color: #00d4ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 14px;
  color: #00d4ff;
  letter-spacing: 2px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 大屏适配 */
@media screen and (min-width: 1200px) {
  .corner {
    width: 50px;
    height: 50px;
    opacity: 1;
  }
  
  .corner-tl { top: 10px; left: 10px; }
  .corner-tr { top: 10px; right: 10px; }
  .corner-bl { bottom: 10px; left: 10px; }
  .corner-br { bottom: 10px; right: 10px; }
}
</style>
