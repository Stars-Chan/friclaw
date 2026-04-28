import type { InputTokenBreakdown, TokenBreakdownPart } from './types'

function estimateTextTokens(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0

  const asciiChars = (trimmed.match(/[\x00-\x7F]/g) ?? []).length
  const nonAsciiChars = trimmed.length - asciiChars

  return Math.max(1, Math.ceil(asciiChars / 4) + nonAsciiChars)
}

function buildEstimatedPart(label: string, text: string): TokenBreakdownPart {
  const chars = text.length
  if (!text.trim()) {
    return {
      label,
      chars,
      tokens: 0,
      method: 'unavailable',
    }
  }

  return {
    label,
    chars,
    tokens: estimateTextTokens(text),
    method: 'estimated',
  }
}

export function buildInputTokenBreakdown(input: {
  totalInputTokens?: number
  originalUserText?: string
  memoryPromptBlock?: string
  soulSystemPrompt?: string
}): InputTokenBreakdown {
  const rawUserText = buildEstimatedPart('用户原始消息', input.originalUserText ?? '')
  const memoryContext = buildEstimatedPart('记忆注入', input.memoryPromptBlock ?? '')
  const soulSystemPrompt = buildEstimatedPart('SOUL / system prompt', input.soulSystemPrompt ?? '')

  const knownTokenTotal = (rawUserText.tokens ?? 0) + (memoryContext.tokens ?? 0) + (soulSystemPrompt.tokens ?? 0)
  const hasMeasuredTotal = typeof input.totalInputTokens === 'number' && Number.isFinite(input.totalInputTokens)
  const wrapperTokens = hasMeasuredTotal
    ? Math.max(0, input.totalInputTokens! - knownTokenTotal)
    : undefined

  const wrapperRemainder: TokenBreakdownPart = {
    label: 'Claude Code 包装层剩余',
    chars: 0,
    tokens: wrapperTokens,
    method: hasMeasuredTotal ? 'derived_remainder' : 'unavailable',
  }

  return {
    totalInputTokens: input.totalInputTokens,
    isApproximate: true,
    parts: {
      rawUserText,
      memoryContext,
      soulSystemPrompt,
      wrapperRemainder,
    },
  }
}
