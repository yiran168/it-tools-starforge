import type emojiUnicodeData from 'unicode-emoji-json';

export type EmojiInfo = {
  title: string
  emoji: string
  codePoints: string
  unicode: string
} & typeof emojiUnicodeData[string];
