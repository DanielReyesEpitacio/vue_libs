<script setup lang="ts" generic="TCM,TMM">
import { ref, computed } from 'vue'
import type { MessengerConversation, MessengerConversationMessage, MessengerMessageAttachment } from './useMessengerController'

/* =========================
 * Types
 * ========================= */

/* =========================
 * Props
 * ========================= */

const props = defineProps<{
  conversations: MessengerConversation<TCM>[]
  messages: MessengerConversationMessage<TMM>[]

  activeConversationKey?: string | number

  loadingConversations?: boolean
  loadingMessages?: boolean
  sendingMessage?: boolean
  disableSendButton?: boolean
}>()

/* =========================
 * Emits
 * ========================= */

const emit = defineEmits<{
  (e: 'selectConversation', key: string | number): void
  (e: 'sendMessage', payload: { text: string, attachments?: Array<MessengerMessageAttachment> }): void
}>()

/* =========================
 * Local UI state (permitido)
 * ========================= */

const draft = ref('')

const canSend = computed(() => {
  return draft.value.trim().length > 0 && !props.sendingMessage
})

function submit() {
  if (!canSend.value) return

  emit('sendMessage', { text: draft.value })
  draft.value = ''
}
</script>

<template>
  <div class="chat-layout">
    <!-- ================= Conversations ================= -->
    <aside class="chat-conversations">
      <div v-if="loadingConversations" class="placeholder">Cargando conversaciones…</div>

      <button v-else v-for="c in conversations" :key="c.key" class="conversation"
        :data-active="c.key === activeConversationKey" @click="emit('selectConversation', c.key)">
        <slot name="conversations:item" :conversation="c" :active="c.key === activeConversationKey">
          {{ c.name }}
        </slot>
      </button>
    </aside>

    <!-- ================= Messages ================= -->
    <main class="chat-messages">
      <div v-if="loadingMessages" class="placeholder">Cargando mensajes…</div>

      <div v-else v-for="m in messages" :key="m.key" class="message" :data-side="m.sender">
        <slot name="message:item" :message="m">
          {{ m.text }}
        </slot>
      </div>
    </main>

    <!-- ================= Input ================= -->
    <footer class="chat-input">
      <slot name="input" :submit="submit" :can-send="canSend" :sending-message="sendingMessage" :draft="draft">
        <form @submit.prevent="submit">
          <input :disabled="sendingMessage" :placeholder="sendingMessage ? 'Enviando…' : 'Escribe un mensaje'"
            :value="draft" @input="draft = ($event.target as HTMLInputElement).value" />

          <button type="submit" :disabled="!canSend">
            {{ sendingMessage ? '...' : 'Enviar' }}
          </button>
        </form>
      </slot>
    </footer>
  </div>
</template>

<style scoped>
/* =========================
 * Root layout
 * ========================= */

.chat-layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-rows: 1fr auto;
  width: 100%;
  height: 100%;
  overflow: hidden;
  /* ⬅️ evita romper al padre */
}

/* =========================
 * Conversations (sidebar)
 * ========================= */

.chat-conversations {
  grid-row: 1 / span 2;
  overflow-y: auto;
  min-height: 0;
  /* ⬅️ CLAVE */
  border-right: 1px solid #ccc;
}

.conversation {
  display: block;
  width: 100%;
  padding: 8px;
  text-align: left;
  border: none;
  background: none;
  cursor: pointer;
}

.conversation[data-active='true'] {
  font-weight: bold;
}

/* =========================
 * Messages
 * ========================= */

.chat-messages {
  overflow-y: auto;
  min-height: 0;
  /* ⬅️ CLAVE */
  padding: 8px;

  display: flex;
  flex-direction: column;
  gap: 4px;
}

.message {
  max-width: 70%;
}

.message[data-side='self'] {
  align-self: flex-end;
}

.message[data-side='other'] {
  align-self: flex-start;
}

/* =========================
 * Input
 * ========================= */

.chat-input {
  border-top: 1px solid #ccc;
  padding: 8px;
  flex-shrink: 0;
}

.chat-input form {
  display: flex;
  gap: 4px;
}

.chat-input input {
  flex: 1;
}

/* =========================
 * Placeholder
 * ========================= */

.placeholder {
  padding: 8px;
  opacity: 0.6;
}
</style>
