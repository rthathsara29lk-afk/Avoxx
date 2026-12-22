import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
} from 'react';
import {
  Bot,
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Loader2,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  Paperclip,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  CHAT_STORAGE_KEY,
  describeAppAction,
  formatChatExport,
  isValidImageMimeType,
  loadStoredMessages,
  parseInlineTokens,
  parseRichBlocks,
  prepareMessagesForApi,
  type AppAction,
  type ChatAttachment,
  type ChatMessage,
  type ChatMode,
  type ChatSource,
} from '../utils/chat';

interface MrAvoxxChatProps {
  open: boolean;
  onToggleOpen: (open: boolean) => void;
  appState: {
    theme: string;
    fontColor: string;
    musicEnabled: boolean;
    sfxEnabled: boolean;
  };
  onExecuteActions: (actions: AppAction[]) => void;
}

interface SpeechRecognitionResultLike {
  transcript: string;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<SpeechRecognitionResultLike>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const STARTER_PROMPTS = [
  'Show all social media links',
  'Switch theme to red mix',
  'Tell me about Ravindu',
  'Latest cybersecurity news',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hi! I am Mr Avoxx chat bot. Ask me anything about Ravindu, search the live web, upload an image or screenshot, use voice input, or tell me to control themes, font colors, music, and sections.',
};

const MODE_OPTIONS: Array<{
  id: ChatMode;
  label: string;
  title: string;
}> = [
  { id: 'fast', label: 'Fast', title: 'Fastest replies (Gemini Flash Lite)' },
  { id: 'smart', label: 'Smart', title: 'Deeper reasoning mode' },
  { id: 'search', label: 'Web', title: 'Live web search with sources' },
];

function formatLatency(ms?: number): string | null {
  if (typeof ms !== 'number' || ms <= 0) return null;
  return `${(ms / 1000).toFixed(1)}s`;
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' Code snippet omitted. ')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1')
    .replace(/[`*_#]/g, '')
    .trim();
}

function CodeBlock({
  language,
  code,
}: {
  language: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <div className="my-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[var(--line)] bg-[var(--surface-alt)] text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
        <span>{language || 'code'}</span>
        <button
          type="button"
          onClick={() => void handleCopyCode()}
          className="inline-flex items-center gap-1 normal-case tracking-normal text-[11px] hover:text-[var(--ink)] transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-xs leading-relaxed font-mono text-[var(--ink)] whitespace-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function InlineRichText({
  text,
  isUser,
}: {
  text: string;
  isUser: boolean;
}) {
  const tokens = parseInlineTokens(text);

  return (
    <>
      {tokens.map((token, idx) => {
        if (token.type === 'link') {
          return (
            <a
              key={idx}
              href={token.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline underline-offset-2 font-medium break-all ${
                isUser ? 'text-current' : 'text-[var(--accent)] hover:opacity-85'
              }`}
            >
              {token.value}
            </a>
          );
        }
        if (token.type === 'code') {
          return (
            <code
              key={idx}
              className={`px-1.5 py-0.5 rounded font-mono text-[12px] ${
                isUser
                  ? 'bg-black/20 text-current'
                  : 'bg-[var(--surface)] border border-[var(--line)] text-[var(--accent)]'
              }`}
            >
              {token.value}
            </code>
          );
        }
        if (token.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold">
              {token.value}
            </strong>
          );
        }
        return <span key={idx}>{token.value}</span>;
      })}
    </>
  );
}

function MessageContent({
  text,
  isUser,
}: {
  text: string;
  isUser: boolean;
}) {
  const blocks = parseRichBlocks(text);

  return (
    <div className="space-y-1.5 break-words">
      {blocks.map((block, idx) => {
        if (block.type === 'code') {
          return (
            <CodeBlock key={idx} language={block.language} code={block.code} />
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={idx} className="list-disc pl-4 space-y-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="leading-relaxed">
                  <InlineRichText text={item} isUser={isUser} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-wrap leading-relaxed">
            <InlineRichText text={block.text} isUser={isUser} />
          </p>
        );
      })}
    </div>
  );
}

function loadInitialHistory(): ChatMessage[] {
  try {
    return loadStoredMessages(
      window.localStorage.getItem(CHAT_STORAGE_KEY),
      INITIAL_MESSAGE,
    );
  } catch {
    return [INITIAL_MESSAGE];
  }
}

export function MrAvoxxChat({
  open,
  onToggleOpen,
  appState,
  onExecuteActions,
}: MrAvoxxChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(loadInitialHistory);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<ChatMode>('fast');
  const [loading, setLoading] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const voiceSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);
  const ttsSupported = useMemo(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
    [],
  );

  useEffect(() => {
    try {
      const serializable = messages
        .filter((m) => !m.isError)
        .slice(-30)
        .map(({ attachment: _att, ...rest }) => rest);
      window.localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(serializable),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      if (ttsSupported) {
        window.speechSynthesis.cancel();
      }
      setSpeakingId(null);
      recognitionRef.current?.stop();
      setListening(false);
    }
  }, [open, ttsSupported]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onToggleOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onToggleOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      recognitionRef.current?.stop();
      if (ttsSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [ttsSupported]);

  function handleStopGeneration() {
    abortRef.current?.abort();
    abortRef.current = null;
  }

  function processImageFile(file: File) {
    setUploadError(null);
    if (!isValidImageMimeType(file.type)) {
      setUploadError('Only PNG, JPEG, WebP, or GIF images are supported.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError('Image must be smaller than 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachment({
          dataUrl: reader.result,
          mimeType: file.type,
          name: file.name || 'pasted-image.png',
        });
      }
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected image.');
    };
    reader.readAsDataURL(file);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const items = event.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          event.preventDefault();
          processImageFile(file);
          return;
        }
      }
    }
  }

  function handleToggleVoice() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    try {
      const recognition = new Ctor();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => {
        setListening(false);
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
    }
  }

  function handleToggleSpeak(msg: ChatMessage) {
    if (!ttsSupported) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      stripMarkdownForSpeech(msg.text),
    );
    utterance.rate = 1.02;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utterance);
  }

  async function handleCopyMessage(msg: ChatMessage) {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === msg.id ? null : prev));
      }, 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  function handleExportChat() {
    const content = formatChatExport(messages);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mr-avoxx-chat.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function runStreamRequest(
    historyToSend: ChatMessage[],
    assistantId: string,
    selectedMode: ChatMode,
  ) {
    const apiMessages = prepareMessagesForApi(historyToSend, 12);
    if (apiMessages.length === 0) return;

    setLoading(true);
    setStatusNote(selectedMode === 'search' ? 'Searching the web...' : null);

    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      selectedMode === 'smart' ? 45000 : 35000,
    );

    const startedAt = Date.now();
    let accumulatedText = '';
    let collectedActions: AppAction[] = [];
    let collectedSources: ChatSource[] = [];
    let receivedAnyDelta = false;
    let streamError: string | null = null;
    let doneLatencyMs: number | undefined;

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: apiMessages,
          mode: selectedMode,
          appState,
        }),
      });

      if (!response.ok) {
        let errorMsg = 'Could not reach Mr Avoxx right now.';
        try {
          const data = (await response.json()) as { error?: string };
          if (data.error) errorMsg = data.error;
        } catch {
          // Keep default error message
        }
        throw new Error(errorMsg);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming is not supported by this browser.');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';

        for (const frame of frames) {
          const line = frame
            .split('\n')
            .find((l) => l.startsWith('data:'));
          if (!line) continue;
          const rawJson = line.slice(5).trim();
          if (!rawJson) continue;

          let event: Record<string, unknown>;
          try {
            event = JSON.parse(rawJson) as Record<string, unknown>;
          } catch {
            continue;
          }

          if (event.type === 'delta' && typeof event.text === 'string') {
            receivedAnyDelta = true;
            setStatusNote(null);
            accumulatedText += event.text;
            const snapshot = accumulatedText;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, text: snapshot } : m,
              ),
            );
          } else if (event.type === 'status' && typeof event.text === 'string') {
            setStatusNote(event.text);
          } else if (event.type === 'actions' && Array.isArray(event.actions)) {
            const newActions = event.actions as AppAction[];
            collectedActions = [...collectedActions, ...newActions];
            onExecuteActions(newActions);
            const actSnapshot = collectedActions;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, actions: actSnapshot } : m,
              ),
            );
          } else if (event.type === 'sources' && Array.isArray(event.sources)) {
            collectedSources = event.sources as ChatSource[];
            const srcSnapshot = collectedSources;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, sources: srcSnapshot } : m,
              ),
            );
          } else if (event.type === 'done') {
            if (typeof event.latencyMs === 'number') {
              doneLatencyMs = event.latencyMs;
            }
          } else if (event.type === 'error' && typeof event.error === 'string') {
            streamError = event.error;
          }
        }
      }

      if (streamError) {
        throw new Error(streamError);
      }

      const finalLatency = doneLatencyMs ?? Date.now() - startedAt;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text:
                  accumulatedText.trim() ||
                  (collectedActions.length > 0
                    ? 'Done! I updated the website for you.'
                    : 'Done! Let me know what else you need.'),
                actions:
                  collectedActions.length > 0 ? collectedActions : undefined,
                sources:
                  collectedSources.length > 0 ? collectedSources : undefined,
                latencyMs: finalLatency,
              }
            : m,
        ),
      );
    } catch (error) {
      const isAbort =
        error instanceof DOMException && error.name === 'AbortError';
      if (isAbort && receivedAnyDelta) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, latencyMs: Date.now() - startedAt }
              : m,
          ),
        );
      } else {
        const message = isAbort
          ? 'Stopped waiting for a reply. Please try again.'
          : error instanceof Error
            ? error.message
            : 'Mr Avoxx hit an unexpected error. Please try again.';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: message,
                  isError: true,
                }
              : m,
          ),
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setStatusNote(null);
      setLoading(false);
    }
  }

  async function sendMessage(rawText: string, explicitMode?: ChatMode) {
    const text = rawText.trim();
    if ((!text && !attachment) || loading) return;

    const activeMode = explicitMode ?? mode;
    const now = Date.now();
    const userMsg: ChatMessage = {
      id: `u-${now}`,
      role: 'user',
      text: text || 'Please analyze this image.',
      attachment: attachment ?? undefined,
    };
    const assistantId = `a-${now + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      mode: activeMode,
    };

    const historyForApi = [...messages, userMsg];
    setMessages([...historyForApi, placeholderMsg]);
    setInput('');
    setAttachment(null);
    setUploadError(null);

    await runStreamRequest(historyForApi, assistantId, activeMode);
  }

  async function handleRegenerate() {
    if (loading) return;
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx < 0) return;

    const historyForApi = messages.slice(0, lastUserIdx + 1);
    const assistantId = `a-${Date.now()}`;
    setMessages([
      ...historyForApi,
      { id: assistantId, role: 'assistant', text: '', mode },
    ]);

    await runStreamRequest(historyForApi, assistantId, mode);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleReset() {
    handleStopGeneration();
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setAttachment(null);
    setUploadError(null);
    setMessages([INITIAL_MESSAGE]);
    try {
      window.localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  const lastAssistantId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant' && messages[i].id !== 'welcome') {
        return messages[i].id;
      }
    }
    return null;
  }, [messages]);

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => onToggleOpen(true)}
          aria-label="Open Mr Avoxx chat bot"
          className="theme-cta fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full text-sm font-semibold shadow-xl min-h-[48px] whitespace-nowrap"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span>Mr Avoxx</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="mr-avoxx-title"
          className={`fixed bottom-4 right-4 left-4 sm:left-auto ${
            expanded ? 'sm:w-[560px]' : 'sm:w-[416px]'
          } h-[min(640px,calc(100vh-2rem))] z-50 flex flex-col rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] shadow-2xl overflow-hidden transition-[width] duration-200`}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--line)] bg-[var(--surface-alt)] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="theme-cta inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0">
                <Bot className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="mr-avoxx-title"
                  className="font-display text-sm font-bold text-[var(--ink)] truncate"
                >
                  Mr Avoxx chat bot
                </h2>
                <p className="text-[11px] text-[var(--ink-muted)] truncate">
                  {mode === 'fast'
                    ? 'Fast streaming mode'
                    : mode === 'smart'
                      ? 'Smart reasoning mode'
                      : 'Web search enabled'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleExportChat}
                aria-label="Export chat transcript"
                title="Export chat (.txt)"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-label={expanded ? 'Compact chat window' : 'Expand chat window'}
                title={expanded ? 'Compact width' : 'Expand width'}
                className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors"
              >
                {expanded ? (
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Clear chat history"
                title="Clear chat history"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onToggleOpen(false)}
                aria-label="Close Mr Avoxx chat bot"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Mode Selector Bar */}
          <div className="px-3 py-2 border-b border-[var(--line)] bg-[var(--surface)] flex items-center gap-1.5 shrink-0">
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  title={opt.title}
                  aria-pressed={active}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    active
                      ? 'theme-cta border-transparent'
                      : 'border-[var(--line)] bg-[var(--surface-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {opt.id === 'fast' && <Zap className="w-3.5 h-3.5" aria-hidden="true" />}
                  {opt.id === 'smart' && <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />}
                  {opt.id === 'search' && <Globe className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Message Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isStreamingEmpty =
                !isUser && loading && msg.id === lastAssistantId && !msg.text;
              const latencyLabel = formatLatency(msg.latencyMs);
              const showToolbar =
                !isUser &&
                !msg.isError &&
                msg.id !== 'welcome' &&
                msg.text.trim().length > 0 &&
                !(loading && msg.id === lastAssistantId);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm ${
                      isUser
                        ? 'theme-cta font-medium rounded-br-sm'
                        : msg.isError
                          ? 'bg-red-950/75 border border-red-500/60 text-red-100 rounded-bl-sm'
                          : 'bg-[var(--surface-elevated)] border border-[var(--line)] text-[var(--ink)] rounded-bl-sm'
                    }`}
                  >
                    {msg.attachment && (
                      <div className="mb-2">
                        <img
                          src={msg.attachment.dataUrl}
                          alt={msg.attachment.name}
                          className="max-h-44 rounded-lg border border-black/15 object-cover"
                        />
                      </div>
                    )}

                    {isStreamingEmpty ? (
                      <div className="inline-flex items-center gap-2 text-xs text-[var(--ink-muted)] py-0.5">
                        <Loader2
                          className="w-3.5 h-3.5 animate-spin text-[var(--accent)]"
                          aria-hidden="true"
                        />
                        <span>{statusNote || 'Replying...'}</span>
                      </div>
                    ) : (
                      <MessageContent text={msg.text} isUser={isUser} />
                    )}
                  </div>

                  {/* Action badges */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.actions.map((action, idx) => (
                        <span
                          key={`${msg.id}-act-${idx}`}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] bg-[var(--surface-alt)] border border-[var(--line)] px-2.5 py-1 rounded-md"
                        >
                          <Wand2 className="w-3 h-3" aria-hidden="true" />
                          <span>{describeAppAction(action)}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Web Search source citations */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.sources.map((src) => (
                        <a
                          key={src.url}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent)] bg-[var(--surface-alt)] border border-[var(--line)] px-2 py-1 rounded-md transition-colors"
                        >
                          <Globe className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="truncate max-w-[160px]">
                            {src.title || getHostname(src.url)}
                          </span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Message toolbar (copy, speak, regenerate, timing) */}
                  {(showToolbar || (msg.isError && msg.id === lastAssistantId)) && (
                    <div className="mt-1 flex items-center gap-1.5 px-1 text-[11px] text-[var(--ink-muted)]">
                      {showToolbar && (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleCopyMessage(msg)}
                            aria-label="Copy reply"
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:text-[var(--ink)] hover:bg-[var(--surface-alt)] transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                          </button>

                          {ttsSupported && (
                            <button
                              type="button"
                              onClick={() => handleToggleSpeak(msg)}
                              aria-label={
                                speakingId === msg.id
                                  ? 'Stop reading aloud'
                                  : 'Read reply aloud'
                              }
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:text-[var(--ink)] hover:bg-[var(--surface-alt)] transition-colors"
                            >
                              {speakingId === msg.id ? (
                                <VolumeX className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                              ) : (
                                <Volume2 className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>{speakingId === msg.id ? 'Stop' : 'Listen'}</span>
                            </button>
                          )}
                        </>
                      )}

                      {msg.id === lastAssistantId && !loading && (
                        <button
                          type="button"
                          onClick={() => void handleRegenerate()}
                          aria-label="Regenerate last reply"
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:text-[var(--ink)] hover:bg-[var(--surface-alt)] transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          <span>Retry</span>
                        </button>
                      )}

                      {latencyLabel && (
                        <span className="ml-1 tabular-nums text-[10px] opacity-75">
                          {latencyLabel}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <div ref={scrollEndRef} />
          </div>

          {/* Starter Prompts */}
          {messages.length === 1 && !loading && (
            <div className="px-4 pb-2 flex flex-wrap gap-1.5 shrink-0">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() =>
                    void sendMessage(
                      prompt,
                      prompt === 'Latest cybersecurity news' ? 'search' : undefined,
                    )
                  }
                  className="px-2.5 py-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] bg-[var(--surface-alt)] hover:bg-[var(--surface-elevated)] border border-[var(--line)] rounded-lg transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Attachment preview & upload error */}
          {(attachment || uploadError) && (
            <div className="px-3 py-2 border-t border-[var(--line)] bg-[var(--surface-alt)] shrink-0">
              {attachment && (
                <div className="flex items-center gap-2.5">
                  <img
                    src={attachment.dataUrl}
                    alt={attachment.name}
                    className="w-11 h-11 rounded-lg object-cover border border-[var(--line)] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[var(--ink)] truncate">
                      {attachment.name}
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      Ready to analyze
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    aria-label="Remove attached image"
                    className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
              {uploadError && (
                <p className="text-xs text-red-400 mt-1">{uploadError}</p>
              )}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-[var(--line)] bg-[var(--surface-alt)] flex items-center gap-1.5 shrink-0"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  processImageFile(file);
                }
                event.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              aria-label="Attach image"
              title="Attach image or paste screenshot"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--accent)] transition-colors shrink-0 disabled:opacity-50"
            >
              <Paperclip className="w-4 h-4" aria-hidden="true" />
            </button>

            {voiceSupported && (
              <button
                type="button"
                onClick={handleToggleVoice}
                disabled={loading}
                aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                title={listening ? 'Listening... click to stop' : 'Voice input'}
                className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors shrink-0 disabled:opacity-50 ${
                  listening
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-black'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--accent)]'
                }`}
              >
                {listening ? (
                  <MicOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Mic className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            )}

            <label htmlFor="mr-avoxx-input" className="sr-only">
              Message Mr Avoxx chat bot
            </label>
            <input
              ref={inputRef}
              id="mr-avoxx-input"
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onPaste={handlePaste}
              placeholder={
                attachment ? 'Ask about this image...' : 'Ask Mr Avoxx anything...'
              }
              disabled={loading}
              maxLength={2000}
              className="flex-1 min-w-0 px-3 py-2.5 text-sm bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--ink-muted)]/75 border border-[var(--line)] focus:border-[var(--accent)] rounded-xl outline-none transition-colors disabled:opacity-60 min-h-[42px]"
            />

            {loading ? (
              <button
                type="button"
                onClick={handleStopGeneration}
                aria-label="Stop generating reply"
                title="Stop"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-red-500/60 bg-red-950/70 text-red-100 hover:bg-red-900/80 transition-colors shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() && !attachment}
                aria-label="Send message to Mr Avoxx"
                className="theme-cta inline-flex items-center justify-center w-10 h-10 rounded-xl shrink-0 disabled:opacity-45"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </form>
        </div>
      )}
    </>
  );
}
