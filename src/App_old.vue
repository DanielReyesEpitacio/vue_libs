<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import ChatLayout from '@/components/Messenger/ChatLayout.vue'
import type {
  MessengerConversation,
  MessengerConversationMessage,
} from './components/Messenger/useMessengerController'
import ApplicationBootstrapper from '@/shared/components/ApplicationBootstrapper.vue'
import QCKanban from '@/Platform/Quetzalcoders/QCKanban/QCKanban.vue'

/* =========================
 * Fake data
 * ========================= */

const conversations = ref<MessengerConversation<null>[]>([
  { key: 'c1', name: 'Soporte', lastMessage: 'El ultimo mensaje jeje', unreadMessages: 0 },
  { key: 'c2', name: 'Ventas', lastMessage: 'No se creo la venta', unreadMessages: 2 },
  { key: 'c3', name: 'Proyecto X', lastMessage: 'El proyecto fallo', unreadMessages: 10 },
])

const messages = ref<MessengerConversationMessage<null>[]>([])

const activeConversationKey = ref<string | number | undefined>(undefined)

/* =========================
 * Loading states
 * ========================= */

const loadingConversations = ref(true)
const loadingMessages = ref(false)
const sendingMessage = ref(false)

/* =========================
 * Fake backend
 * ========================= */

function fakeFetchMessages(
  conversationKey: string | number,
): Promise<MessengerConversationMessage<null>[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          key: `${conversationKey}-1`,
          text: 'Hola 👋',
          sender: 'other',
          senderName: 'El usuario 1',
          conversationId: 1,
        },
        {
          key: `${conversationKey}-2`,
          text: 'Este es un chat falso',
          sender: 'self',
          senderName: 'El usuario 2',
          conversationId: 2,
        },
      ])
    }, 800)
  })
}

function fakeSendMessage(text: string): Promise<MessengerConversationMessage<null>> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        key: crypto.randomUUID(),
        text,
        sender: 'self',
        senderName: 'El otro usuario jeje',
        conversationId: 5,
      })
    }, 600)
  })
}

/* =========================
 * Handlers
 * ========================= */

async function handleSelectConversation(key: string | number) {
  activeConversationKey.value = key
  loadingMessages.value = true
  messages.value = []

  const result = await fakeFetchMessages(key)
  messages.value = result
  loadingMessages.value = false
}

async function handleSendMessage(payload: { text: string }) {
  sendingMessage.value = true

  const saved = await fakeSendMessage(payload.text)
  messages.value.push(saved)

  sendingMessage.value = false
}

/* =========================
 * Initial load
 * ========================= */

setTimeout(() => {
  loadingConversations.value = false
}, 1000)

const arg = ref<Array<string>>([])

const add = () => {
  arg.value.push('nuevo')
}



const boot = ()=> new Promise((resolve,rej) => {
  setTimeout(() => {
    //rej({msg:'Esto es un mensaje de error jejej'})
    resolve({value:123});
  },3000)
});

type UserModel = {
  id:number;
  name:string;
}


</script>

<template>
  <QCKanban />
  <ApplicationBootstrapper :boot="boot">
    <template #default="{config}">
      <h1>Esta es la app {{config}}</h1>
    </template>

  </ApplicationBootstrapper>
</template>

<!--<template>
  <div style="height: 100vh; padding: 1rem">
    <v-app>
      <v-navigation-drawer> </v-navigation-drawer>
      <v-app-bar>
        <v-app-bar-nav-icon />
        <v-app-bar-title>Mi aplicacion</v-app-bar-title>
      </v-app-bar>
      <v-main>
        <v-container fluid>
          <v-row>
            <v-col cols="12">
              <v-btn>oliwis</v-btn>
              <v-card>
                <v-card-title class="bg-primary">
                  Crea nuevo cliente
                  <v-btn  variant="tonal">Accionar</v-btn>
                </v-card-title>
                <v-card-text class="mt-4">
                  <v-text-field label="Nuevo" />
                </v-card-text>
                <v-card-actions>
                  <v-btn >Aceptar</v-btn>
                  <v-btn >Cancelar</v-btn>
                </v-card-actions>
              </v-card>
            </v-col>
          </v-row>
        </v-container>
      </v-main>
    </v-app>

  </div>
</template>-->

<!--<template>
  <ChatLayout :conversations="conversations" :messages="messages" :active-conversation-key="activeConversationKey"
  :loading-conversations="loadingConversations" :loading-messages="loadingMessages"
  :sending-message="sendingMessage" @select-conversation="handleSelectConversation"
  @send-message="handleSendMessage">
  <template #conversations:item="{ conversation, active }">
    <p :style="{ 'backgroundColor': active ? 'green' : 'transparent' }">
      {{ conversation.name }}
    </p>
  </template>

  <template #message:item="{ message }">
    <h4 :style="{ 'backgroundColor': message.sender === 'self' ? 'red' : 'blue' }">{{ message.text }}</h4>
  </template>
</ChatLayout>
</template>-->
