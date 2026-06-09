<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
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
  {
    key: 'stop',
    title: 'Detenido',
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
  {
    id:2,
    columnKey: 'todo',
    data:{
      title:'Notificar cambios'
    }
  },
  {
    id:3,
    columnKey: 'stop',
    data:{
      title:'Mejorar experiencia UX'
    }
  },
  {
    id:4,
    columnKey: 'doing',
    data:{
      title:'Mejorar organizacion de codigo'
    }
  },
  {
    id:5,
    columnKey: 'done',
    data:{
      title:'Continuar proceso'
    }
  },
  {
    id:6,
    columnKey: 'done',
    data:{
      title:'Cambiar libreria de kanban'
    }
  },
  {
    id:7,
    columnKey: 'done',
    data:{
      title:'Ver peliculas'
    }
  }
])

const kanbanRef = useTemplateRef<typeof QCKanban>('kanbanRef');


const removeTask = (taskId:number)=>{
  tasks.value = tasks.value.filter(t => t.id !== taskId);
}

const moved = (e:unknown)=>{
  console.log(e)
}

</script>

<template>
  <div style="height: 50vh">
    <QCKanban
      ref="kanbanRef"
      v-model:items="tasks"
      :columns="columns"
      @item-moved="moved"
    >
      <template #column.header="{ title, column }">
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span>{{title}}</span>
          <span>{{tasks.filter(e => e.columnKey === column.key).length}}</span>
        </div>
      </template>
      <template #item="{ item }">
        <v-card style="cursor: move" class="mb-2">
          <v-card-title>{{ item.data.title }}</v-card-title>
          <v-card-actions>
            <v-btn @click="removeTask(item.id as number)">Eliminar</v-btn>
          </v-card-actions>
        </v-card>
      </template>
    </QCKanban>
  </div>
</template>
