import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const SOCIAL_LINKS = [
  { platform: 'Telegram', handle: '@avoxx23', url: 'https://t.me/avoxx23' },
  {
    platform: 'YouTube',
    handle: '@thathsara23',
    url: 'https://www.youtube.com/@thathsara23',
  },
  {
    platform: 'TikTok',
    handle: '@avoxx4',
    url: 'https://www.tiktok.com/@avoxx4?_r=1&_t=ZS-9CQTgw4jlOG',
  },
  {
    platform: 'Facebook',
    handle: 'Avoxx',
    url: 'https://www.facebook.com/share/1JwWBJUXbh/',
  },
  {
    platform: 'GitHub',
    handle: 'rthathsara29lk-afk',
    url: 'https://github.com/rthathsara29lk-afk',
  },
];

const VALID_SKILL_IDS = [
  'programming',
  'database',
  'networking',
  'sql',
  'comptia-pentest-plus',
  'cybersecurity',
  'linux',
  'malware',
  'logo-designer',
  'photo-video-editor',
  'web-developer',
  'bot-developing',
];

const VALID_THEMES = ['green-mix', 'red-mix', 'blue-mix', 'neon-mix', 'system'];
const VALID_FONT_COLORS = [
  'default',
  'green',
  'red',
  'blue',
  'cyan',
  'gold',
  'purple',
];
const VALID_SECTIONS = [
  'top',
  'profile-info',
  'about',
  'skills',
  'communities',
  'connect',
];
const VALID_CATEGORIES = ['all', 'security', 'development', 'creative'];
const VALID_MODES = ['fast', 'smart', 'search'] as const;
type ChatMode = (typeof VALID_MODES)[number];

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);
const MAX_BASE64_CHARS = 5_600_000; // ~4MB decoded image

const SYSTEM_INSTRUCTION = `You are "Mr Avoxx", a fast, smart, friendly personal assistant built inside Ravindu's personal website.

Rules:
- Reply crisply, clearly, and fast (usually 2–5 short lines, unless the user asks for code or detailed explanation).
- Never mention "Avoxx2" or "About Avoxx". Refer to the owner as Ravindu (or Avoxx for handles).
- Always share exact official links as clickable Markdown links like [Telegram](https://t.me/avoxx23) when asked for contact details or social media.
- Format code snippets inside fenced markdown code blocks with a language tag.
- When an image is attached, analyze it accurately and answer clearly.

Ravindu's official details:
- Name: Ravindu (Known As: Avoxx)
- Birthday: August 29
- Channels: Admin in 200+ Channels, Owner of 24 Channels
- Skills (12): Programming (Python), Database, Networking, SQL, CompTIA PenTest+, Cybersecurity, Linux, Malware, Logo Designer, Photo & Video Editor, Web Developer, Bot Developing

Official Social Media Links:
- Telegram: https://t.me/avoxx23 (@avoxx23)
- YouTube: https://www.youtube.com/@thathsara23 (@thathsara23)
- TikTok: https://www.tiktok.com/@avoxx4?_r=1&_t=ZS-9CQTgw4jlOG (@avoxx4)
- Facebook: https://www.facebook.com/share/1JwWBJUXbh/ (Avoxx)
- GitHub: https://github.com/rthathsara29lk-afk (rthathsara29lk-afk)

You can control the website via tools:
- navigate_to_section: top, profile-info, about, skills, communities, connect (Contact Avoxx social rows + video loop)
- set_theme_color: green-mix, red-mix, blue-mix, neon-mix, system
- set_font_color: default, green, red, blue, cyan, gold, purple
- reset_appearance: resets theme to green-mix and font color to default
- set_audio_state: musicEnabled (true/false), sfxEnabled (true/false)
- filter_skills: category (all, security, development, creative) + optional query
- open_skill_detail: exact skillId
- open_photo_viewer / open_profile_card
- get_profile_and_links: returns Ravindu's exact profile info and social links

When asked to change or open anything in the app, call the matching tool(s) and confirm briefly.`;

const APP_TOOLS = [
  {
    type: 'function' as const,
    name: 'navigate_to_section',
    description:
      'Scroll smoothly to a section on Ravindu’s website (top, profile-info, about, skills, communities, or connect for Contact Avoxx social media links).',
    parameters: {
      type: 'object',
      properties: {
        section: { type: 'string', enum: VALID_SECTIONS },
      },
      required: ['section'],
    },
  },
  {
    type: 'function' as const,
    name: 'set_theme_color',
    description: 'Switch the website theme color mix.',
    parameters: {
      type: 'object',
      properties: {
        theme: { type: 'string', enum: VALID_THEMES },
      },
      required: ['theme'],
    },
  },
  {
    type: 'function' as const,
    name: 'set_font_color',
    description: 'Change the website font color style.',
    parameters: {
      type: 'object',
      properties: {
        color: { type: 'string', enum: VALID_FONT_COLORS },
      },
      required: ['color'],
    },
  },
  {
    type: 'function' as const,
    name: 'reset_appearance',
    description: 'Reset website theme to green-mix and font color to default.',
    parameters: { type: 'object', properties: {} },
  },
  {
    type: 'function' as const,
    name: 'set_audio_state',
    description:
      'Turn background music and/or button click sound effects ON or OFF.',
    parameters: {
      type: 'object',
      properties: {
        musicEnabled: { type: 'boolean' },
        sfxEnabled: { type: 'boolean' },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'filter_skills',
    description: 'Jump to Skills and filter by category and/or keyword.',
    parameters: {
      type: 'object',
      properties: {
        category: { type: 'string', enum: VALID_CATEGORIES },
        query: { type: 'string' },
      },
      required: ['category'],
    },
  },
  {
    type: 'function' as const,
    name: 'open_skill_detail',
    description: 'Open detail popup for a specific skill ID.',
    parameters: {
      type: 'object',
      properties: {
        skillId: { type: 'string', enum: VALID_SKILL_IDS },
      },
      required: ['skillId'],
    },
  },
  {
    type: 'function' as const,
    name: 'open_photo_viewer',
    description: 'Open the full-size AVOXX banner artwork lightbox.',
    parameters: { type: 'object', properties: {} },
  },
  {
    type: 'function' as const,
    name: 'open_profile_card',
    description: 'Open the shareable Ravindu profile card modal.',
    parameters: { type: 'object', properties: {} },
  },
  {
    type: 'function' as const,
    name: 'get_profile_and_links',
    description: 'Get Ravindu’s exact profile facts and social links.',
    parameters: { type: 'object', properties: {} },
  },
];

type RecordedAction =
  | { type: 'navigate'; section: string }
  | { type: 'set_theme'; theme: string }
  | { type: 'set_font_color'; color: string }
  | { type: 'reset_appearance' }
  | { type: 'set_audio'; musicEnabled?: boolean; sfxEnabled?: boolean }
  | { type: 'filter_skills'; category: string; query?: string }
  | { type: 'open_skill'; skillId: string }
  | { type: 'open_photo_viewer' }
  | { type: 'open_profile_card' };

interface CitationSource {
  url: string;
  title?: string;
}

function executeAppTool(
  name: string,
  args: Record<string, unknown>,
  actions: RecordedAction[],
): Record<string, unknown> {
  switch (name) {
    case 'navigate_to_section': {
      const section =
        typeof args.section === 'string' && VALID_SECTIONS.includes(args.section)
          ? args.section
          : 'top';
      actions.push({ type: 'navigate', section });
      return { ok: true, section };
    }
    case 'set_theme_color': {
      const theme = typeof args.theme === 'string' ? args.theme : '';
      if (!VALID_THEMES.includes(theme)) {
        return { ok: false, error: 'Unsupported theme identifier.' };
      }
      actions.push({ type: 'set_theme', theme });
      return { ok: true, appliedTheme: theme };
    }
    case 'set_font_color': {
      const color = typeof args.color === 'string' ? args.color : '';
      if (!VALID_FONT_COLORS.includes(color)) {
        return { ok: false, error: 'Unsupported font color.' };
      }
      actions.push({ type: 'set_font_color', color });
      return { ok: true, appliedFontColor: color };
    }
    case 'reset_appearance':
      actions.push({ type: 'reset_appearance' });
      return { ok: true, theme: 'green-mix', fontColor: 'default' };
    case 'set_audio_state': {
      const musicEnabled =
        typeof args.musicEnabled === 'boolean' ? args.musicEnabled : undefined;
      const sfxEnabled =
        typeof args.sfxEnabled === 'boolean' ? args.sfxEnabled : undefined;
      actions.push({ type: 'set_audio', musicEnabled, sfxEnabled });
      return { ok: true, musicEnabled, sfxEnabled };
    }
    case 'filter_skills': {
      const category =
        typeof args.category === 'string' &&
        VALID_CATEGORIES.includes(args.category)
          ? args.category
          : 'all';
      const query =
        typeof args.query === 'string'
          ? args.query.trim().slice(0, 60)
          : undefined;
      actions.push({ type: 'filter_skills', category, query });
      return { ok: true, category, query: query ?? '' };
    }
    case 'open_skill_detail': {
      const skillId = typeof args.skillId === 'string' ? args.skillId : '';
      if (!VALID_SKILL_IDS.includes(skillId)) {
        return { ok: false, error: 'Unknown skill ID.' };
      }
      actions.push({ type: 'open_skill', skillId });
      return { ok: true, openedSkillId: skillId };
    }
    case 'open_photo_viewer':
      actions.push({ type: 'open_photo_viewer' });
      return { ok: true, photoViewerOpened: true };
    case 'open_profile_card':
      actions.push({ type: 'open_profile_card' });
      return { ok: true, profileCardOpened: true };
    case 'get_profile_and_links':
      return {
        ok: true,
        name: 'Ravindu',
        handle: 'Avoxx',
        birthday: 'August 29',
        adminChannels: '200+',
        ownedChannels: 24,
        socials: SOCIAL_LINKS,
      };
    default:
      return { ok: false, error: `Unknown tool: ${name}` };
  }
}

interface ModelCandidate {
  model: string;
  thinkingLevel?: 'low';
}

function getModelCandidates(mode: ChatMode): ModelCandidate[] {
  if (mode === 'smart') {
    return [
      { model: 'gemini-4-hydrogen', thinkingLevel: 'low' },
      { model: 'gemini-3.5-flash-lite' },
    ];
  }
  return [
    { model: 'gemini-3.5-flash-lite' },
    { model: 'gemini-4-hydrogen', thinkingLevel: 'low' },
  ];
}

function getToolsForMode(mode: ChatMode): Array<Record<string, unknown>> {
  if (mode === 'search') {
    return [{ type: 'google_search' }, ...APP_TOOLS];
  }
  return APP_TOOLS;
}

function getGeminiClient(mode: ChatMode): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: mode === 'smart' ? 32000 : 22000,
    },
  });
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function extractCitations(
  steps: Array<Record<string, unknown>>,
): CitationSource[] {
  const seen = new Set<string>();
  const out: CitationSource[] = [];

  for (const step of steps) {
    if (step.type !== 'model_output' || !Array.isArray(step.content)) continue;
    for (const block of step.content as Array<Record<string, unknown>>) {
      if (!Array.isArray(block?.annotations)) continue;
      for (const ann of block.annotations as Array<Record<string, unknown>>) {
        if (ann?.type !== 'url_citation') continue;
        const url = typeof ann.url === 'string' ? ann.url.trim() : '';
        if (!url || !isSafeHttpUrl(url) || seen.has(url)) continue;
        seen.add(url);
        out.push({
          url,
          title:
            typeof ann.title === 'string' && ann.title.trim()
              ? ann.title.trim().slice(0, 120)
              : undefined,
        });
      }
    }
  }

  return out.slice(0, 6);
}

interface ParsedRequest {
  inputSteps: Array<Record<string, unknown>>;
  systemInstruction: string;
  mode: ChatMode;
}

function parseChatRequest(
  rawBody: unknown,
): { ok: true; data: ParsedRequest } | { ok: false; status: number; error: string } {
  const body = (rawBody ?? {}) as {
    messages?: Array<{
      role?: string;
      text?: string;
      image?: { mimeType?: string; data?: string };
    }>;
    mode?: string;
    appState?: {
      theme?: string;
      fontColor?: string;
      musicEnabled?: boolean;
      sfxEnabled?: boolean;
    };
  };

  const mode: ChatMode = VALID_MODES.includes(body?.mode as ChatMode)
    ? (body.mode as ChatMode)
    : 'fast';

  const incoming = Array.isArray(body?.messages) ? body.messages : [];
  const filtered = incoming
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        ((typeof m.text === 'string' && m.text.trim().length > 0) ||
          Boolean(m.image)),
    )
    .slice(-12);

  // Gemini Interactions requires conversation history to start with a user_input step
  let startIdx = 0;
  while (startIdx < filtered.length && filtered[startIdx].role !== 'user') {
    startIdx++;
  }
  const cleaned = filtered.slice(startIdx);

  if (cleaned.length === 0 || cleaned[cleaned.length - 1].role !== 'user') {
    return {
      ok: false,
      status: 400,
      error: 'Please send a non-empty user message.',
    };
  }

  const inputSteps: Array<Record<string, unknown>> = [];
  for (let i = 0; i < cleaned.length; i++) {
    const msg = cleaned[i];
    const text =
      typeof msg.text === 'string' ? msg.text.trim().slice(0, 2000) : '';

    if (msg.role === 'user') {
      const content: Array<Record<string, unknown>> = [];
      if (text) {
        content.push({ type: 'text', text });
      }
      if (msg.image && i === cleaned.length - 1) {
        const mimeType =
          typeof msg.image.mimeType === 'string'
            ? msg.image.mimeType.toLowerCase()
            : '';
        const data = typeof msg.image.data === 'string' ? msg.image.data : '';
        if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
          return {
            ok: false,
            status: 400,
            error: 'Only PNG, JPEG, WebP, and GIF images are supported.',
          };
        }
        if (
          !data ||
          data.length > MAX_BASE64_CHARS ||
          !/^[A-Za-z0-9+/=]+$/.test(data)
        ) {
          return {
            ok: false,
            status: 400,
            error: 'Image attachment must be a valid image under 4MB.',
          };
        }
        if (content.length === 0) {
          content.push({
            type: 'text',
            text: 'Please analyze this image and tell me what you see.',
          });
        }
        content.push({ type: 'image', mime_type: mimeType, data });
      }
      inputSteps.push({ type: 'user_input', content });
    } else {
      inputSteps.push({
        type: 'model_output',
        content: [{ type: 'text', text }],
      });
    }
  }

  const safeState = {
    theme:
      typeof body?.appState?.theme === 'string' &&
      VALID_THEMES.includes(body.appState.theme)
        ? body.appState.theme
        : 'green-mix',
    fontColor:
      typeof body?.appState?.fontColor === 'string' &&
      VALID_FONT_COLORS.includes(body.appState.fontColor)
        ? body.appState.fontColor
        : 'default',
    musicEnabled: Boolean(body?.appState?.musicEnabled),
    sfxEnabled: Boolean(body?.appState?.sfxEnabled),
  };

  const modeHint =
    mode === 'search'
      ? 'Web search is enabled—use google_search for live/current facts when helpful.'
      : mode === 'smart'
        ? 'Provide thorough, well-structured reasoning when helpful.'
        : 'Prioritize ultra-fast, concise responses.';

  const systemInstruction = `${SYSTEM_INSTRUCTION}\n\nMode note: ${modeHint}\nCurrent app state: theme="${safeState.theme}", fontColor="${safeState.fontColor}", musicEnabled=${safeState.musicEnabled}, sfxEnabled=${safeState.sfxEnabled}.`;

  return { ok: true, data: { inputSteps, systemInstruction, mode } };
}

function parseJsonSafe(raw: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

async function runInteractionNonStreaming(
  ai: GoogleGenAI,
  parsed: ParsedRequest,
  actions: RecordedAction[],
): Promise<{ text: string; sources: CitationSource[]; model: string }> {
  const candidates = getModelCandidates(parsed.mode);
  const tools = getToolsForMode(parsed.mode);
  let lastError: unknown;

  for (const candidate of candidates) {
    try {
      let historySteps: Array<Record<string, unknown>> = [...parsed.inputSteps];
      const maxToolRounds = 3;
      const allSources: CitationSource[] = [];

      for (let round = 0; round < maxToolRounds; round++) {
        const reqPayload: Record<string, unknown> = {
          model: candidate.model,
          input: historySteps,
          system_instruction: parsed.systemInstruction,
          tools,
          store: false,
        };
        if (candidate.thinkingLevel) {
          reqPayload.generation_config = {
            thinking_level: candidate.thinkingLevel,
          };
        }

        const interaction = await ai.interactions.create(reqPayload as never);
        const steps = (interaction.steps ?? []) as unknown as Array<
          Record<string, unknown>
        >;
        for (const src of extractCitations(steps)) {
          if (!allSources.some((s) => s.url === src.url)) allSources.push(src);
        }

        const functionCalls = steps.filter(
          (step) => step.type === 'function_call',
        );

        if (functionCalls.length === 0) {
          return {
            text: interaction.output_text?.trim() ?? '',
            sources: allSources.slice(0, 6),
            model: candidate.model,
          };
        }

        const resultSteps = functionCalls.map((call) => {
          const callName = typeof call.name === 'string' ? call.name : '';
          const callId = typeof call.id === 'string' ? call.id : '';
          const callArgs =
            call.arguments && typeof call.arguments === 'object'
              ? (call.arguments as Record<string, unknown>)
              : typeof call.arguments === 'string'
                ? parseJsonSafe(call.arguments)
                : {};
          const output = executeAppTool(callName, callArgs, actions);
          return {
            type: 'function_result' as const,
            call_id: callId,
            name: callName,
            result: JSON.stringify(output),
          };
        });

        historySteps = [...historySteps, ...steps, ...resultSteps];
      }

      return {
        text: 'Done! I updated the website for you.',
        sources: allSources.slice(0, 6),
        model: candidate.model,
      };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError ?? new Error('All configured models failed.');
}

async function runInteractionStreaming(
  ai: GoogleGenAI,
  parsed: ParsedRequest,
  actions: RecordedAction[],
  emit: (event: Record<string, unknown>) => void,
  isClientClosed: () => boolean,
): Promise<{ text: string; sources: CitationSource[]; model: string }> {
  const candidates = getModelCandidates(parsed.mode);
  const tools = getToolsForMode(parsed.mode);
  let lastError: unknown;

  for (const candidate of candidates) {
    let emittedAnyDelta = false;
    try {
      let historySteps: Array<Record<string, unknown>> = [...parsed.inputSteps];
      const maxToolRounds = 3;
      const allSources: CitationSource[] = [];
      let totalText = '';

      for (let round = 0; round < maxToolRounds; round++) {
        if (isClientClosed()) {
          return { text: totalText, sources: allSources, model: candidate.model };
        }

        const reqPayload: Record<string, unknown> = {
          model: candidate.model,
          input: historySteps,
          system_instruction: parsed.systemInstruction,
          tools,
          store: false,
          stream: true,
        };
        if (candidate.thinkingLevel) {
          reqPayload.generation_config = {
            thinking_level: candidate.thinkingLevel,
          };
        }

        const stream = await ai.interactions.create(reqPayload as never);
        const collectedSteps: Array<Record<string, unknown>> = [];
        let activeStep: Record<string, unknown> | null = null;
        let activeArgBuffer = '';
        let activeTextBuffer = '';
        let completedInteraction: Record<string, unknown> | null = null;
        let roundText = '';

        for await (const rawEv of stream as unknown as AsyncIterable<
          Record<string, unknown>
        >) {
          if (isClientClosed()) break;
          const evType = typeof rawEv.event_type === 'string' ? rawEv.event_type : '';

          if (evType === 'step.start') {
            const stepObj =
              rawEv.step && typeof rawEv.step === 'object'
                ? { ...(rawEv.step as Record<string, unknown>) }
                : null;
            activeStep = stepObj;
            activeArgBuffer = '';
            activeTextBuffer = '';
            if (stepObj?.type === 'google_search_call') {
              emit({ type: 'status', text: 'Searching the web...' });
            }
          } else if (evType === 'step.delta') {
            const delta =
              rawEv.delta && typeof rawEv.delta === 'object'
                ? (rawEv.delta as Record<string, unknown>)
                : null;
            if (!delta) continue;
            const dType = typeof delta.type === 'string' ? delta.type : '';

            if (dType === 'text' && typeof delta.text === 'string' && delta.text) {
              emittedAnyDelta = true;
              roundText += delta.text;
              activeTextBuffer += delta.text;
              emit({ type: 'delta', text: delta.text });
            } else if (
              dType === 'arguments_delta' &&
              typeof delta.arguments === 'string'
            ) {
              activeArgBuffer += delta.arguments;
            } else if (
              dType === 'thought_signature' &&
              typeof delta.signature === 'string' &&
              activeStep
            ) {
              activeStep.signature = delta.signature;
            } else if (
              dType === 'text_annotation_delta' &&
              Array.isArray(delta.annotations) &&
              activeStep
            ) {
              const prev = Array.isArray(activeStep.annotations)
                ? activeStep.annotations
                : [];
              activeStep.annotations = [...prev, ...delta.annotations];
            }
          } else if (evType === 'step.stop') {
            if (rawEv.step && typeof rawEv.step === 'object') {
              const stopped = { ...(rawEv.step as Record<string, unknown>) };
              if (stopped.type === 'function_call' && activeArgBuffer.trim()) {
                stopped.arguments = parseJsonSafe(activeArgBuffer);
              }
              collectedSteps.push(stopped);
            } else if (activeStep) {
              if (activeStep.type === 'function_call') {
                if (activeArgBuffer.trim()) {
                  activeStep.arguments = parseJsonSafe(activeArgBuffer);
                }
                collectedSteps.push(activeStep);
              } else if (activeStep.type === 'model_output') {
                const content: Array<Record<string, unknown>> = [
                  {
                    type: 'text',
                    text: activeTextBuffer,
                    ...(Array.isArray(activeStep.annotations)
                      ? { annotations: activeStep.annotations }
                      : {}),
                  },
                ];
                collectedSteps.push({ type: 'model_output', content });
              } else {
                collectedSteps.push(activeStep);
              }
            }
            activeStep = null;
            activeArgBuffer = '';
            activeTextBuffer = '';
          } else if (evType === 'interaction.completed') {
            if (rawEv.interaction && typeof rawEv.interaction === 'object') {
              completedInteraction = rawEv.interaction as Record<string, unknown>;
            }
          } else if (evType === 'error') {
            const errMsg =
              rawEv.error && typeof rawEv.error === 'object'
                ? String((rawEv.error as Record<string, unknown>).message ?? 'Stream error')
                : 'Stream error';
            throw new Error(errMsg);
          }
        }

        const completedSteps = Array.isArray(completedInteraction?.steps)
          ? (completedInteraction!.steps as Array<Record<string, unknown>>)
          : [];
        const steps = completedSteps.length > 0 ? completedSteps : collectedSteps;

        for (const src of extractCitations(steps)) {
          if (!allSources.some((s) => s.url === src.url)) allSources.push(src);
        }

        totalText += roundText;

        const functionCalls = steps.filter(
          (step) => step.type === 'function_call',
        );

        if (functionCalls.length === 0) {
          if (
            !totalText &&
            typeof completedInteraction?.output_text === 'string' &&
            completedInteraction.output_text.trim()
          ) {
            totalText = completedInteraction.output_text.trim();
            emit({ type: 'delta', text: totalText });
          }
          return {
            text: totalText.trim(),
            sources: allSources.slice(0, 6),
            model: candidate.model,
          };
        }

        const roundActions: RecordedAction[] = [];
        const resultSteps = functionCalls.map((call) => {
          const callName = typeof call.name === 'string' ? call.name : '';
          const callId = typeof call.id === 'string' ? call.id : '';
          const callArgs =
            call.arguments && typeof call.arguments === 'object'
              ? (call.arguments as Record<string, unknown>)
              : typeof call.arguments === 'string'
                ? parseJsonSafe(call.arguments)
                : {};
          const output = executeAppTool(callName, callArgs, roundActions);
          return {
            type: 'function_result' as const,
            call_id: callId,
            name: callName,
            result: JSON.stringify(output),
          };
        });

        if (roundActions.length > 0) {
          actions.push(...roundActions);
          emit({ type: 'actions', actions: roundActions });
        }

        historySteps = [...historySteps, ...steps, ...resultSteps];
      }

      if (!totalText) {
        const fallbackText = 'Done! I updated the website for you.';
        emit({ type: 'delta', text: fallbackText });
        totalText = fallbackText;
      }

      return {
        text: totalText.trim(),
        sources: allSources.slice(0, 6),
        model: candidate.model,
      };
    } catch (error) {
      lastError = error;
      if (emittedAnyDelta) {
        throw error;
      }
    }
  }

  throw lastError ?? new Error('All configured models failed.');
}

function mapChatError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('403')
  ) {
    return {
      status: 403,
      message:
        'Mr Avoxx could not authenticate with Gemini. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('429') ||
    raw.includes('too_many_requests')
  ) {
    return {
      status: 429,
      message:
        'Rate limit reached right now. Please wait a few seconds and try again.',
    };
  }
  if (
    raw.includes('503') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('high demand') ||
    raw.toLowerCase().includes('timeout') ||
    raw.toLowerCase().includes('aborted')
  ) {
    return {
      status: 503,
      message:
        'Mr Avoxx is temporarily busy right now. Please try again in a few seconds.',
    };
  }
  return {
    status: 500,
    message: 'Mr Avoxx encountered an error. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '6mb' }));

  app.post('/api/chat', async (req, res) => {
    const parsed = parseChatRequest(req.body);
    if (!parsed.ok) {
      res.status(parsed.status).json({ error: parsed.error });
      return;
    }

    const ai = getGeminiClient(parsed.data.mode);
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Please add it in Settings > Secrets.',
      });
      return;
    }

    const startedAt = Date.now();
    const actions: RecordedAction[] = [];

    try {
      const result = await runInteractionNonStreaming(ai, parsed.data, actions);
      res.json({
        reply: result.text || 'Done! Let me know what else you need.',
        actions,
        sources: result.sources,
        model: result.model,
        latencyMs: Date.now() - startedAt,
      });
    } catch (error) {
      const mapped = mapChatError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/chat/stream', async (req, res) => {
    const parsed = parseChatRequest(req.body);
    if (!parsed.ok) {
      res.status(parsed.status).json({ error: parsed.error });
      return;
    }

    const ai = getGeminiClient(parsed.data.mode);
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Please add it in Settings > Secrets.',
      });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const emit = (payload: Record<string, unknown>) => {
      if (clientClosed || res.writableEnded) return;
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const startedAt = Date.now();
    const actions: RecordedAction[] = [];

    try {
      const result = await runInteractionStreaming(
        ai,
        parsed.data,
        actions,
        emit,
        () => clientClosed,
      );

      if (result.sources.length > 0) {
        emit({ type: 'sources', sources: result.sources });
      }
      emit({
        type: 'done',
        model: result.model,
        latencyMs: Date.now() - startedAt,
      });
    } catch (error) {
      const mapped = mapChatError(error);
      emit({ type: 'error', error: mapped.message, status: mapped.status });
    } finally {
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('App build not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
