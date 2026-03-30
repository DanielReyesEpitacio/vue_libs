<script setup lang="ts" generic="TCM,TMM">

import { ref, watch, type Ref } from 'vue';
import type { MessengerConversation, MessengerConversationFetcher, MessengerConversationMessage, MessengerConversationMessageFetcher, MessengerConversationMessageSubmitHandler, MessengerMessageAttachment } from './useMessengerController';
import useMessengerController from './useMessengerController';
import ChatLayout from './ChatLayout.vue';


const props = defineProps<{
  autoload?: boolean;
  currentConversationKey: string | number | undefined;
  conversations: Array<MessengerConversation<TCM>>;
  messages: Array<MessengerConversationMessage<TMM>>;
  conversationsFetcher: MessengerConversationFetcher<TCM>;
  messagesFetcher: MessengerConversationMessageFetcher<TMM, MessengerConversation<TCM>>;
  messageSubmit: MessengerConversationMessageSubmitHandler<TMM>
}>();

const emit = defineEmits<{
  (e: 'update:conversations', value: Array<MessengerConversation<TCM>>): void;
  (e: 'update:messages', value: Array<MessengerConversationMessage<TMM>>): void;
  (e: 'update:currentConversationKey', value: string | number | undefined): void;
}>();

const controller = useMessengerController<TCM, TMM>({
  autoload: props.autoload || true,
  fetchConversations: props.conversationsFetcher,
  fetchMessages: props.messagesFetcher,
  submitMessage: props.messageSubmit
});


const internalConversationsState = ref([...props.conversations]) as Ref<Array<MessengerConversation<TCM>>>;
const internalMessagesState = ref([...props.messages]) as Ref<Array<MessengerConversationMessage<TMM>>>;
const internalCurrentConversationKey = ref<string | number | undefined>(props.currentConversationKey);



const fireUpdateConversations = async () => {

  emit('update:conversations', internalConversationsState.value);
}

const fireUpdateMessages = () => {
  emit('update:messages', internalMessagesState.value);
}

const fireUpdateCurrentConversationKey = () => {
  emit('update:currentConversationKey', internalCurrentConversationKey.value);
}

const handleSendMessage = (event: { text: string, attachments?: Array<MessengerMessageAttachment> }) => {

  if (!controller.currentConversation.value) {
    console.log("No hay una conversacion seleccionada")
    return;
  }

  controller.sendMessage({
    type: 'text',
    conversationId: controller.currentConversation.value.key,
    text: event.text
  });
}

//---------------- Observa los cambios en el controller para notificar al padre ------//
watch(
  controller.messages,
  (newValue) => {
    internalMessagesState.value = [...newValue];
    fireUpdateMessages();
  }
);

watch(
  controller.conversations,
  (newValue) => {
    internalConversationsState.value = [...newValue];
    fireUpdateConversations();
  }
);

watch(
  controller.currentConversation,
  (newValue) => {
    internalCurrentConversationKey.value = newValue?.key;
    fireUpdateCurrentConversationKey();
  }
);

//------- Observa los cambios en los estados internos para notificar al padre ----
/*
watch(
  internalConversationsState,
  fireUpdateConversations
);

watch(
  internalMessagesState,
  fireUpdateMessages
);

watch(
  internalCurrentConversationKey,
  fireUpdateCurrentConversationKey
);
*/


// --- Oberva los cambios en las props para actualizar los estados internos ---- //

watch(
  () => props.conversations,
  (newValue) => {
    internalConversationsState.value = [...newValue];
  }
);

watch(
  () => props.messages,
  (newValue) => {
    internalMessagesState.value = [...newValue];
  }
);

watch(
  () => props.currentConversationKey,
  (newValue) => {
    internalCurrentConversationKey.value = newValue;
  }
);

// --- Termina observacion de las props ---- //

</script>

<template>
  <ChatLayout :messages :conversations @send-message="handleSendMessage"></ChatLayout>
</template>

<style scoped></style>
