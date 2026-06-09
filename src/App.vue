<script setup lang="ts">
import { ref, watch } from 'vue'
import QCKanban from '@/Platform/Quetzalcoders/QCKanban/QCKanban.vue'

const columns = [
  {
    key: 'todo',
    title: 'Por hacer',
  },
  {
    key: 'doing',
    title: 'En progreso',
  },
  {
    key: 'done',
    title: 'Terminado',
  },
]

const tasks = ref([
  {
    id: 1,
    columnKey: 'todo',
    data: {
      title: 'Implementar login',
    },
  },
]);

const addTask = ()=>{
  tasks.value.push({
    id:2,
    columnKey: "todo",
    data:{
      title: 'Generar nuevos procesos'
    }
  })
}

async function onItemMoved(event: unknown) {
  console.log("Item movido",event);
}

async function onItemCreated(item: unknown) {
  console.log("Item creado",item);
}

async function onItemUpdated(item: unknown) {
  console.log("item actualizado",item)
}

async function onItemDeleted(item: unknown) {
  console.log("Item deleted",item);
}

watch(tasks,()=>{
  console.log("Las tareas",tasks.value)
})
</script>

<template>

  <v-btn @click="addTask">Agregar</v-btn>
  <QCKanban
    v-model:items="tasks"
    :columns="columns"
    @item-moved="onItemMoved"
    @item-created="onItemCreated"
    @item-updated="onItemUpdated"
    @item-deleted="onItemDeleted"
  >
    <template #item="{ item }">
      {{ item.data.title }}
    </template>
  </QCKanban>
</template>
