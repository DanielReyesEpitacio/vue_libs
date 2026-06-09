<script setup lang="ts" generic="TData">
import { computed, ref } from 'vue'
import type { CQKanbanColumn, CQKanbanItem, CQKanbanProps } from './types'

const props = defineProps<CQKanbanProps<TData>>()

const emit = defineEmits<{
  itemMoved: [
    {
      item: CQKanbanItem<TData>
      fromColumn: string | number
      toColumn: string | number
    },
  ]
}>()

defineSlots<{
  'column'(props: { column: CQKanbanColumn; items: CQKanbanItem<TData>[] }): unknown
  'column.header'(props: { title?: string; column: CQKanbanColumn }): unknown
  'item'(props: { item: CQKanbanItem<TData> }): unknown
}>()

const modelItems = defineModel<CQKanbanItem<TData>[]>('items')

const internalItems = ref([] as CQKanbanItem<TData>[])

if (props.defaultItems) {
  internalItems.value = props.defaultItems as CQKanbanItem<TData>[]
}

const items = computed<CQKanbanItem<TData>[]>({
  get(): CQKanbanItem<TData>[] {
    return modelItems.value ?? (internalItems.value as CQKanbanItem<TData>[])
  },
  set(value: CQKanbanItem<TData>[]) {
    if (modelItems.value !== undefined) {
      modelItems.value = value
    } else {
      internalItems.value = value as typeof internalItems.value
    }
  },
})

const draggedItemId = ref<string | number | null>(null)

function dragStart(itemId: string | number) {
  draggedItemId.value = itemId
}

function drop(columnKey: string | number) {
  if (draggedItemId.value == null) return

  const item = items.value.find((x) => x.id === draggedItemId.value)

  if (!item) {
    draggedItemId.value = null
    return
  }

  const oldColumn = item.columnKey

  if (oldColumn === columnKey) {
    draggedItemId.value = null
    return
  }

  items.value = items.value.map((x) => (x.id === item.id ? { ...x, columnKey } : x))

  emit('itemMoved', {
    item: { ...item, columnKey },
    fromColumn: oldColumn,
    toColumn: columnKey,
  })

  draggedItemId.value = null
}

function createItem(item: CQKanbanItem<TData>) {
  items.value = [...items.value, item]
}

function updateItem(item: CQKanbanItem<TData>) {
  items.value = items.value.map((x) => (x.id === item.id ? item : x))
}

function deleteItem(itemId: string | number) {
  const item = items.value.find((x) => x.id === itemId)
  if (!item) return
  items.value = items.value.filter((x) => x.id !== itemId)
}

defineExpose({ createItem, updateItem, deleteItem })
</script>

<template>
  <div class="qc__kanban-container">
    <div
      v-for="column in columns"
      :key="column.key"
      class="qc__kanban-column"
      @dragover.prevent
      @drop="drop(column.key)"
    >
      <slot name="column" :column="column" :items="items.filter((x) => x.columnKey === column.key)">
        <slot name="column.header" :column="column" :title="column.title">
          <div class="qc__kanban-column-header">
            {{ column.title ?? column.key }}
          </div>
        </slot>

        <div
          v-for="item in items.filter((x) => x.columnKey === column.key)"
          :key="item.id"
          draggable="true"
          @dragstart="dragStart(item.id)"
        >
          <slot name="item" :item="item">
            <div class="qc__kanban-card">
              {{ item.data }}
            </div>
          </slot>
        </div>
      </slot>
    </div>
  </div>
</template>

<style scoped>
.qc__kanban-container {
  display: flex;
  gap: 1rem;
  align-items: stretch;
  height: 100%;
}

.qc__kanban-column {
  flex: 1;
  min-width: 280px;
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow-y: auto;
}

.qc__kanban-column-header {
  margin-bottom: 1rem;
  font-weight: 600;
}

.qc__kanban-card {
  padding: 0.75rem;
  margin-bottom: 0.75rem;
  border: 1px solid #e5e5e5;
  border-radius: 6px;
  cursor: move;
}
</style>
