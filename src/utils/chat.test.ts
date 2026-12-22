import test from 'node:test';
import assert from 'node:assert/strict';
import {
  describeAppAction,
  extractDataUrlParts,
  formatChatExport,
  isSafeHttpUrl,
  loadStoredMessages,
  parseInlineTokens,
  parseMessageSegments,
  parseRichBlocks,
  prepareMessagesForApi,
  splitBoldSegments,
  type ChatMessage,
} from './chat';

test('isSafeHttpUrl permits only http and https protocols', () => {
  assert.equal(isSafeHttpUrl('https://t.me/avoxx23'), true);
  assert.equal(isSafeHttpUrl('http://example.com'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('not a url'), false);
});

test('parseMessageSegments parses markdown and raw URLs safely while ignoring unsafe links', () => {
  const input =
    'Visit [Telegram](https://t.me/avoxx23) or https://github.com/rthathsara29lk-afk. Bad: javascript:alert(1)';
  const segments = parseMessageSegments(input);

  assert.deepEqual(segments, [
    { type: 'text', value: 'Visit ' },
    { type: 'link', value: 'Telegram', href: 'https://t.me/avoxx23' },
    { type: 'text', value: ' or ' },
    {
      type: 'link',
      value: 'https://github.com/rthathsara29lk-afk',
      href: 'https://github.com/rthathsara29lk-afk',
    },
    { type: 'text', value: '.' },
    { type: 'text', value: ' Bad: javascript:alert(1)' },
  ]);
});

test('describeAppAction returns clear labels for every action type', () => {
  assert.equal(
    describeAppAction({ type: 'navigate', section: 'profile-info' }),
    'Jumped to Profile Information',
  );
  assert.equal(
    describeAppAction({ type: 'navigate', section: 'connect' }),
    'Jumped to Contact Avoxx',
  );
  assert.equal(
    describeAppAction({ type: 'set_theme', theme: 'green-mix' }),
    'Switched theme to Green Mix',
  );
  assert.equal(
    describeAppAction({ type: 'set_font_color', color: 'green' }),
    'Set font color to Green',
  );
  assert.equal(
    describeAppAction({ type: 'reset_appearance' }),
    'Reset theme and font color',
  );
  assert.equal(
    describeAppAction({ type: 'set_audio', musicEnabled: true, sfxEnabled: false }),
    'Audio: Music ON, Click SFX OFF',
  );
  assert.equal(
    describeAppAction({ type: 'filter_skills', category: 'security', query: 'SQL' }),
    'Filtered skills: SQL',
  );
  assert.equal(
    describeAppAction({ type: 'open_skill', skillId: 'linux' }),
    'Opened skill details (linux)',
  );
  assert.equal(
    describeAppAction({ type: 'open_photo_viewer' }),
    'Opened banner photo viewer',
  );
  assert.equal(
    describeAppAction({ type: 'open_profile_card' }),
    'Opened profile card',
  );
});

test('splitBoldSegments splits markdown bold markers safely', () => {
  assert.deepEqual(
    splitBoldSegments('Studies **Cybersecurity** and **Linux**.'),
    [
      { text: 'Studies ', bold: false },
      { text: 'Cybersecurity', bold: true },
      { text: ' and ', bold: false },
      { text: 'Linux', bold: true },
      { text: '.', bold: false },
    ],
  );
  assert.deepEqual(splitBoldSegments('Plain text only'), [
    { text: 'Plain text only', bold: false },
  ]);
});

test('parseInlineTokens supports links, inline code, and bold text safely', () => {
  assert.deepEqual(
    parseInlineTokens('Run `nmap -sV` on **Linux** via [GitHub](https://github.com/rthathsara29lk-afk)'),
    [
      { type: 'text', value: 'Run ' },
      { type: 'code', value: 'nmap -sV' },
      { type: 'text', value: ' on ' },
      { type: 'bold', value: 'Linux' },
      { type: 'text', value: ' via ' },
      { type: 'link', value: 'GitHub', href: 'https://github.com/rthathsara29lk-afk' },
    ],
  );
});

test('parseRichBlocks separates fenced code blocks, bullet lists, and paragraphs', () => {
  const input = [
    'Here is a quick command:',
    '',
    '- First check network',
    '- Then scan ports',
    '',
    '```bash',
    'ping -c 4 1.1.1.1',
    '```',
  ].join('\n');

  assert.deepEqual(parseRichBlocks(input), [
    { type: 'paragraph', text: 'Here is a quick command:' },
    { type: 'list', items: ['First check network', 'Then scan ports'] },
    { type: 'code', language: 'bash', code: 'ping -c 4 1.1.1.1' },
  ]);
});

test('prepareMessagesForApi strips leading assistant welcome messages and errors', () => {
  const messages: ChatMessage[] = [
    { id: 'welcome', role: 'assistant', text: 'Welcome!' },
    { id: 'u1', role: 'user', text: 'Hi' },
    { id: 'e1', role: 'assistant', text: 'Oops', isError: true },
    { id: 'a1', role: 'assistant', text: 'Hello!' },
    {
      id: 'u2',
      role: 'user',
      text: 'Check this',
      attachment: {
        name: 'shot.png',
        mimeType: 'image/png',
        dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
    },
  ];

  const apiMsgs = prepareMessagesForApi(messages);
  assert.equal(apiMsgs[0].role, 'user');
  assert.equal(apiMsgs.length, 3);
  assert.deepEqual(apiMsgs[2].image, {
    mimeType: 'image/png',
    data: 'iVBORw0KGgo=',
  });
});

test('extractDataUrlParts validates allowed image mime types', () => {
  assert.deepEqual(extractDataUrlParts('data:image/jpeg;base64,/9j/4AAQ'), {
    mimeType: 'image/jpeg',
    data: '/9j/4AAQ',
  });
  assert.equal(extractDataUrlParts('data:image/svg+xml;base64,PHN2Zz4='), null);
  assert.equal(extractDataUrlParts('not-a-data-url'), null);
});

test('loadStoredMessages falls back safely and formatChatExport includes sources', () => {
  const initial: ChatMessage = { id: 'welcome', role: 'assistant', text: 'Hi!' };
  assert.deepEqual(loadStoredMessages('{bad json', initial), [initial]);

  const saved: ChatMessage[] = [
    { id: 'u1', role: 'user', text: 'Latest Python?' },
    {
      id: 'a1',
      role: 'assistant',
      text: 'Python 3.13+',
      sources: [{ url: 'https://www.python.org', title: 'Python.org' }],
    },
  ];
  const loaded = loadStoredMessages(JSON.stringify(saved), initial);
  assert.equal(loaded.length, 2);

  const exported = formatChatExport(loaded);
  assert.match(exported, /You:\nLatest Python\?/);
  assert.match(exported, /Python\.org: https:\/\/www\.python\.org/);
});
