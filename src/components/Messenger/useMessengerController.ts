import { onMounted, ref, type Ref, watch } from 'vue'

export default function useMessengerController<TCMeta, TMMeta>(
  config: MessengerControllerConfig<TCMeta, TMMeta>,
): MessengerControllerOutput<TCMeta, TMMeta> {
  const loadingConversations: Ref<boolean> = ref(false)
  const loadingMessages: Ref<boolean> = ref(false)
  const sendingMessage: Ref<boolean> = ref(false)

  const currentConversation = ref(null) as Ref<MessengerConversation<TCMeta> | null>

  const conversations = ref([]) as Ref<Array<MessengerConversation<TCMeta>>>
  const messages = ref([]) as Ref<Array<MessengerConversationMessage<TMMeta>>>

  const loadConversations = async () => {
    // Si autoload está activo, el controller gestiona la carga
    if (!config.autoload) {
      console.warn('La propiedad autoload es true, no se puede cargar manualmente los mensajes.')
      return
    }
    loadingConversations.value = true

    try {
      conversations.value = await config.fetchConversations()
    } catch (e) {
      console.error(e)
    } finally {
      loadingConversations.value = false
    }
  }

  const loadMessages = async () => {
    loadingMessages.value = true
    try {
      if (!currentConversation.value) return
      messages.value = await config.fetchMessages(currentConversation.value)
    } catch (e) {
      console.log(e)
    } finally {
      loadingMessages.value = false
    }
  }

  const selectConversation = async (conversation: MessengerConversation<TCMeta>) => {
    // Si ya es la conversación actual, no hacer nada
    if (currentConversation.value?.key === conversation.key) return

    currentConversation.value = conversation
  }

  const handleSubmitMessage = async (message: MessengerMessageEvent) => {
    sendingMessage.value = true
    try {
      //currentConversation.value = await config.submitMessage(message);
      const newMessage = await config.submitMessage(message)
      messages.value.push(newMessage)
    } catch (e) {
      console.log(e)
    } finally {
      sendingMessage.value = false
    }
  }

  const sendMessage = (message: MessengerMessageEvent) => {
    handleSubmitMessage(message)
  }

  const updateConversationsList = (conversation: MessengerConversation<TCMeta>) => {
    const index = conversations.value.findIndex((c) => c.key === conversation.key)

    if (index !== -1) {
      conversations.value[index] = conversation
    } else {
      conversations.value.push(conversation)
    }
  }

  const updateMessagesList = (message: MessengerConversationMessage<TMMeta>) => {
    if (currentConversation.value?.key !== message.conversationId) return
    messages.value.push(message)
  }

  watch(() => currentConversation.value?.key, loadMessages)

  onMounted(() => {
    if (config.autoload) loadConversations()
  })

  return {
    loadingConversations,
    loadingMessages,
    sendingMessage,
    messages,
    conversations,
    currentConversation,
    loadConversations,
    loadMessages,
    selectConversation,
    sendMessage,
    updateConversationsList,
    updateMessagesList,
  }
}

/**
 * Una función asíncrona que devuelve una lista de conversaciones.
 */
export type MessengerConversationFetcher<TMetadata> = () => Promise<
  Array<MessengerConversation<TMetadata>>
>

/**
 * Una funcion que dado un payload "Crudo" debe transformar la salida en un Message adecuado para el messenger
 */
export type MessengerConversationMapper<TIn, TOut> = (rawData: TIn) => TOut

/**
 * Una funcion asincrona que debe devolver todos los mensajes de una conversacion
 */
export type MessengerConversationMessageFetcher<T, TMessageConversation> = (
  conversation: TMessageConversation,
) => Promise<Array<MessengerConversationMessage<T>>>

/**
 * Una funcion asincrona que debe realizar el proceso de submit de un mensaje
 */
export type MessengerConversationMessageSubmitHandler<U> = (
  message: MessengerMessageEvent,
) => Promise<MessengerConversationMessage<U>>

export type MessengerMessageEvent = {
  type: string
  attachments?: Array<MessengerMessageAttachment>
  conversationId: string | number,
  text:string
}

export type MessengerMessageAttachment = {
  id: string | number
  file: File | Blob // El archivo real
  previewUrl?: string // URL para previsualización (ObjectURL)
  name: string
  type: AttachmentType
  size: number
  mimeType: string
  progress?: number // 0-100 para upload
  error?: string
  uploadedUrl?: string // URL final en servidor
  thumbnailUrl?: string // Para imágenes/videos
  dimensions?: { width: number; height: number } // Para imágenes/videos
  duration?: number // Para audio/video (en segundos)
}

export type AttachmentType =
  | 'image'
  | 'video'
  | 'audio'
  | 'document'
  | 'location'
  | 'contact'
  | 'sticker'
  | 'voice_note'
  | 'poll'

export type MessengerControllerConfig<TCMeta, TMMeta> = {
  autoload?: boolean
  fetchConversations: MessengerConversationFetcher<TCMeta>
  fetchMessages: MessengerConversationMessageFetcher<TMMeta, MessengerConversation<TCMeta>>
  submitMessage: MessengerConversationMessageSubmitHandler<TMMeta>
}

export type MessengerControllerOutput<MCMetadata, MMMetadata> = {
  loadingConversations: Ref<boolean>
  loadingMessages: Ref<boolean>
  sendingMessage: Ref<boolean>
  conversations: Ref<Array<MessengerConversation<MCMetadata>>>
  messages: Ref<Array<MessengerConversationMessage<MMMetadata>>>
  currentConversation: Ref<MessengerConversation<MCMetadata> | null>
  loadConversations: () => Promise<void>
  loadMessages: () => Promise<void>
  selectConversation: (conversation: MessengerConversation<MCMetadata>) => Promise<void>
  sendMessage: (message: MessengerMessageEvent) => void
  updateConversationsList: (conversation: MessengerConversation<MCMetadata>) => void
  updateMessagesList: (message: MessengerConversationMessage<MMMetadata>) => void
}

export type MessengerConversation<TMedata> = {
  key: string | number
  name: string
  lastMessage: string
  unreadMessages: number
  metadata?: TMedata
}

export type MessengerConversationMessage<TMetadata> = {
  key: string | number
  sender: 'self' | 'other'
  senderName: string
  timestamp?: number
  status?: 'sent' | 'delivered' | 'read'
  attachments?: Array<MessengerMessageAttachment>
  metadata?: TMetadata
  conversationId: string | number
  text: string
}

export type MessengerSendMessageEvent = {
  id: string | number
}
