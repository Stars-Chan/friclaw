// src/types/message.ts
import type { PromptComposition } from '../agent/types'

export type MessageType = 'text' | 'command' | 'file' | 'image'

export interface Message {
  platform: 'feishu' | 'wecom' | 'weixin' | 'dashboard'
  chatId: string
  userId: string
  type: MessageType
  content: string
  messageId?: string
  chatType?: 'private' | 'group'
  attachments?: unknown[]
  promptComposition?: PromptComposition
}
