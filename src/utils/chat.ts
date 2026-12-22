export type AppAction =
  | {
      type: 'navigate';
      section:
        | 'top'
        | 'profile-info'
        | 'about'
        | 'skills'
        | 'communities'
        | 'connect';
    }
  | {
      type: 'set_theme';
      theme: 'green-mix' | 'red-mix' | 'blue-mix' | 'neon-mix' | 'system';
    }
  | {
      type: 'set_font_color';
      color: 'default' | 'green' | 'red' | 'blue' | 'cyan' | 'gold' | 'purple';
    }
  | {
      type: 'reset_appearance';
    }
  | {
      type: 'set_audio';
      musicEnabled?: boolean;
      sfxEnabled?: boolean;
    }
  | {
      type: 'filter_skills';
      category: 'all' | 'security' | 'development' | 'creative';
      query?: string;
    }
  | {
      type: 'open_skill';
      skillId: string;
    }
  | {
      type: 'open_photo_viewer';
    }
  | {
      type: 'open_profile_card';
    };

export type ChatMode = 'fast' | 'smart' | 'search';

export interface ChatSource {
  url: string;
  title?: string;
}

export interface ChatAttachment {
  dataUrl: string;
  mimeType: string;
  name: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: AppAction[];
  sources?: ChatSource[];
  attachment?: ChatAttachment;
  mode?: ChatMode;
  latencyMs?: number;
  isError?: boolean;
}

export interface ApiChatMessage {
  role: 'user' | 'assistant';
  text: string;
  image?: {
    mimeType: string;
    data: string;
  };
}

export const CHAT_STORAGE_KEY = 'avoxx-mr-avoxx-history-v1';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

export function isValidImageMimeType(mime: string): boolean {
  return ALLOWED_IMAGE_MIME_TYPES.has(mime.toLowerCase());
}

export function extractDataUrlParts(
  dataUrl: string,
): { mimeType: string; data: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl.trim(),
  );
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  if (!isValidImageMimeType(mimeType)) return null;
  return { mimeType, data: match[2] };
}

export interface TextSegment {
  type: 'text' | 'link';
  value: string;
  href?: string;
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Parses markdown links `[label](https://...)` and raw `https://...` URLs
 * into safe typed segments rendered via standard React `<a>` elements.
 */
export function parseMessageSegments(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const pattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)<>,]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: text.slice(lastIndex, match.index),
      });
    }

    if (match[1] && match[2] && isSafeHttpUrl(match[2])) {
      segments.push({
        type: 'link',
        value: match[1],
        href: match[2],
      });
    } else if (match[3]) {
      const cleaned = match[3].replace(/[.,;:!?)]+$/, '');
      const trailing = match[3].slice(cleaned.length);
      if (isSafeHttpUrl(cleaned)) {
        segments.push({
          type: 'link',
          value: cleaned,
          href: cleaned,
        });
      } else {
        segments.push({ type: 'text', value: cleaned });
      }
      if (trailing) {
        segments.push({ type: 'text', value: trailing });
      }
    }

    lastIndex = match.index + match[0].length;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    segments.push({
      type: 'text',
      value: text.slice(lastIndex),
    });
  }

  return segments;
}

export interface BoldSegment {
  text: string;
  bold: boolean;
}

/**
 * Splits `**bold**` markdown spans into plain React text/strong segments.
 */
export function splitBoldSegments(text: string): BoldSegment[] {
  const parts: BoldSegment[] = [];
  const pattern = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    parts.push({ text: match[1], bold: true });
    lastIndex = match.index + match[0].length;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), bold: false });
  }

  return parts.length > 0 ? parts : [{ text, bold: false }];
}

export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'code'; value: string }
  | { type: 'link'; value: string; href: string };

/**
 * Safely parses inline markdown tokens (`[label](url)`, raw URLs, `` `code` ``,
 * and `**bold**`) without using raw HTML injection.
 */
export function parseInlineTokens(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const segments = parseMessageSegments(text);

  for (const segment of segments) {
    if (segment.type === 'link' && segment.href) {
      tokens.push({ type: 'link', value: segment.value, href: segment.href });
      continue;
    }

    const codePattern = /`([^`\n]+)`/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null = codePattern.exec(segment.value);

    while (match !== null) {
      if (match.index > lastIndex) {
        for (const boldPart of splitBoldSegments(
          segment.value.slice(lastIndex, match.index),
        )) {
          tokens.push({
            type: boldPart.bold ? 'bold' : 'text',
            value: boldPart.text,
          });
        }
      }
      tokens.push({ type: 'code', value: match[1] });
      lastIndex = match.index + match[0].length;
      match = codePattern.exec(segment.value);
    }

    if (lastIndex < segment.value.length) {
      for (const boldPart of splitBoldSegments(segment.value.slice(lastIndex))) {
        tokens.push({
          type: boldPart.bold ? 'bold' : 'text',
          value: boldPart.text,
        });
      }
    }
  }

  return tokens;
}

export type RichBlock =
  | { type: 'code'; language: string; code: string }
  | { type: 'list'; items: string[] }
  | { type: 'paragraph'; text: string };

/**
 * Splits a chat message into fenced code blocks, bullet lists, and paragraphs
 * for clean safe rendering in React.
 */
export function parseRichBlocks(text: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  const fencePattern = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = fencePattern.exec(text);

  const pushTextBlocks = (chunk: string) => {
    const lines = chunk.split(/\r?\n/);
    let paragraphLines: string[] = [];
    let listItems: string[] = [];

    const flushParagraph = () => {
      if (paragraphLines.length > 0) {
        const joined = paragraphLines.join('\n').trim();
        if (joined) {
          blocks.push({ type: 'paragraph', text: joined });
        }
        paragraphLines = [];
      }
    };

    const flushList = () => {
      if (listItems.length > 0) {
        blocks.push({ type: 'list', items: listItems });
        listItems = [];
      }
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      const bulletMatch = /^[-*•]\s+(.+)$/.exec(trimmed);
      if (bulletMatch) {
        flushParagraph();
        listItems.push(bulletMatch[1]);
      } else if (trimmed === '') {
        flushParagraph();
        flushList();
      } else {
        flushList();
        paragraphLines.push(rawLine);
      }
    }

    flushParagraph();
    flushList();
  };

  while (match !== null) {
    if (match.index > lastIndex) {
      pushTextBlocks(text.slice(lastIndex, match.index));
    }
    blocks.push({
      type: 'code',
      language: (match[1] || 'text').toLowerCase(),
      code: match[2].replace(/\n$/, ''),
    });
    lastIndex = match.index + match[0].length;
    match = fencePattern.exec(text);
  }

  if (lastIndex < text.length) {
    pushTextBlocks(text.slice(lastIndex));
  }

  return blocks.length > 0 ? blocks : [{ type: 'paragraph', text }];
}

/**
 * Prepares chat history for the Gemini API:
 * - Drops error messages
 * - Drops leading assistant messages (Gemini requires history to start with user)
 * - Caps to last `maxCount` messages while still starting on a user message
 * - Attaches inline image bytes only for the latest user message with an attachment
 */
export function prepareMessagesForApi(
  messages: ChatMessage[],
  maxCount = 12,
): ApiChatMessage[] {
  const valid = messages.filter(
    (m) =>
      !m.isError &&
      (m.role === 'user' || m.role === 'assistant') &&
      (m.text.trim().length > 0 || Boolean(m.attachment)),
  );

  let startIdx = 0;
  while (startIdx < valid.length && valid[startIdx].role !== 'user') {
    startIdx++;
  }

  let sliced = valid.slice(startIdx).slice(-maxCount);
  while (sliced.length > 0 && sliced[0].role !== 'user') {
    sliced = sliced.slice(1);
  }

  let lastUserIdx = -1;
  for (let i = sliced.length - 1; i >= 0; i--) {
    if (sliced[i].role === 'user') {
      lastUserIdx = i;
      break;
    }
  }

  return sliced.map((msg, idx) => {
    const out: ApiChatMessage = {
      role: msg.role,
      text: msg.text.trim() || (msg.attachment ? 'Please analyze this image.' : ''),
    };

    if (idx === lastUserIdx && msg.attachment) {
      const parts = extractDataUrlParts(msg.attachment.dataUrl);
      if (parts) {
        out.image = parts;
      }
    } else if (msg.attachment && msg.role === 'user') {
      out.text = `[Attached image: ${msg.attachment.name}] ${out.text}`.trim();
    }

    return out;
  });
}

export function loadStoredMessages(
  raw: string | null,
  initialMessage: ChatMessage,
): ChatMessage[] {
  if (!raw) return [initialMessage];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [initialMessage];
    }
    const sanitized: ChatMessage[] = parsed
      .filter(
        (item): item is ChatMessage =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as ChatMessage).id === 'string' &&
          ((item as ChatMessage).role === 'user' ||
            (item as ChatMessage).role === 'assistant') &&
          typeof (item as ChatMessage).text === 'string' &&
          !(item as ChatMessage).isError,
      )
      .slice(-30)
      .map((item) => ({
        id: item.id,
        role: item.role,
        text: item.text,
        actions: Array.isArray(item.actions) ? item.actions : undefined,
        sources: Array.isArray(item.sources) ? item.sources : undefined,
        mode: item.mode,
        latencyMs: typeof item.latencyMs === 'number' ? item.latencyMs : undefined,
      }));
    return sanitized.length > 0 ? sanitized : [initialMessage];
  } catch {
    return [initialMessage];
  }
}

export function formatChatExport(messages: ChatMessage[]): string {
  const lines = [
    'Mr Avoxx Chat Transcript',
    '========================',
    '',
  ];

  for (const msg of messages) {
    if (msg.isError) continue;
    const speaker = msg.role === 'user' ? 'You' : 'Mr Avoxx';
    lines.push(`${speaker}:`);
    if (msg.attachment) {
      lines.push(`[Image: ${msg.attachment.name}]`);
    }
    lines.push(msg.text.trim());
    if (msg.sources && msg.sources.length > 0) {
      lines.push('Sources:');
      for (const src of msg.sources) {
        lines.push(`- ${src.title ? `${src.title}: ` : ''}${src.url}`);
      }
    }
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}

export function describeAppAction(action: AppAction): string {
  switch (action.type) {
    case 'navigate': {
      const labels: Record<string, string> = {
        top: 'Top',
        'profile-info': 'Profile Information',
        about: 'About',
        skills: 'Skills',
        communities: 'Communities',
        connect: 'Contact Avoxx',
      };
      return `Jumped to ${labels[action.section] ?? action.section}`;
    }
    case 'set_theme': {
      const labels: Record<string, string> = {
        'green-mix': 'Green Mix',
        'red-mix': 'Red Mix',
        'blue-mix': 'Blue Mix',
        'neon-mix': 'Neon Mix',
        system: 'System',
      };
      return `Switched theme to ${labels[action.theme] ?? action.theme}`;
    }
    case 'set_font_color': {
      const label = action.color.charAt(0).toUpperCase() + action.color.slice(1);
      return `Set font color to ${label}`;
    }
    case 'reset_appearance':
      return 'Reset theme and font color';
    case 'set_audio': {
      const parts: string[] = [];
      if (typeof action.musicEnabled === 'boolean') {
        parts.push(`Music ${action.musicEnabled ? 'ON' : 'OFF'}`);
      }
      if (typeof action.sfxEnabled === 'boolean') {
        parts.push(`Click SFX ${action.sfxEnabled ? 'ON' : 'OFF'}`);
      }
      return parts.length > 0 ? `Audio: ${parts.join(', ')}` : 'Updated audio settings';
    }
    case 'filter_skills':
      if (action.query) {
        return `Filtered skills: ${action.query}`;
      }
      return `Filtered skills: ${action.category}`;
    case 'open_skill':
      return `Opened skill details (${action.skillId})`;
    case 'open_photo_viewer':
      return 'Opened banner photo viewer';
    case 'open_profile_card':
      return 'Opened profile card';
  }
}
