import { computed, ref, watch } from 'vue'

import type { Tool } from '../types/Tool'
import { useAPI } from './UseAPI'

export const loading = ref(false)
export const error = ref<string | null>(null)

const tools = ref<Tool[]>(JSON.parse(localStorage.getItem('tools') || '[]'))
const lastSaved = ref<string | null>(null)

watch(tools, (latest) => {
  localStorage.setItem('tools', JSON.stringify(latest))
  lastSaved.value = new Date().toLocaleTimeString()
}, { deep: true })

export function useTools() {
  const { request } = useAPI()

  const toolCount = computed(() => tools.value.length)

  function addTool(name: string, description: string, condition: string, image?: string) {
    tools.value.push({ id: Date.now(), name, description, condition, image})
  }

  function getTool(id: number): Tool | undefined {
    return tools.value.find((t) => t.id === id)
  }

  function updateTool(editingTool: Tool) {
    const tool = tools.value.find((item) => item.id === editingTool.id)
    if (tool) {
      tool.name = editingTool.name
      tool.description = editingTool.description
      tool.condition = editingTool.condition
      tool.image = editingTool.image
    }
  }

  function deleteTool(id: number) {
    tools.value = tools.value.filter((tool) => tool.id !== id)
  }

  async function fetchTools() {
    if (loading.value) return
    loading.value = true
    error.value = null
    try {
      tools.value = await request<Tool[]>('/api/tools')
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'An unknown error occurred'
    } finally {
      loading.value = false
    }
  }

  async function initTools() {
    if (localStorage.getItem('tools') === null) {
      await fetchTools()
    }
  }

  function clearAll() {
    tools.value = []
  }

  return {
    tools,
    toolCount,
    lastSaved,
    addTool,
    getTool,
    updateTool,
    deleteTool,
    clearAll,
    fetchTools,
    initTools,
  }
}