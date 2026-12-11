import type {
  BuildOutcomeItem,
  BuildOverview,
  DailyActivity,
  DriverPassengerData,
  DualText,
  HeatPlatformRank,
  HourStat,
  KeywordCount,
  MonthlyReceipt,
  PlatformShare,
  PromptCategoryStat,
  QuarterEvolution,
  QuizOption,
  SprintMonth,
  TopModel,
  TopProject,
  WeekdayStat,
  WrappedData,
} from '../types/wrapped';

export interface ParseOptions {
  ownerName?: string;
  safeName?: string;
  year?: number | 'all'; // default 2026
  excludeKeywords?: string[]; // default ['therapy', 'medical', 'password', 'secret', 'sealed']
}

export interface ParseSummary {
  data: WrappedData;
  detectedSources: string[];
  skippedConversations: number;
  parsedPrompts: number;
}

type WebSource = 'ChatGPT' | 'Claude.ai';

interface ParsedPrompt {
  source: WebSource;
  text: string;
  words: number;
  tokens: number;
  timestampMs: number;
  dateStr: string; // YYYY-MM-DD
  monthStr: string; // YYYY-MM
  hour: number; // 0-23
  weekday: number; // 0 (Sun) - 6 (Sat)
  conversationId: string;
  conversationTitle: string;
  themeName: string;
  safeThemeName: string;
}

interface ParsedAssistantTurn {
  source: WebSource;
  model: string;
  displayModel: string;
  tokens: number;
  words: number;
  codeBlocks: number;
  hasPlan: boolean;
  timestampMs: number;
  monthStr: string;
}

interface ParsedConversation {
  id: string;
  source: WebSource;
  title: string;
  themeName: string;
  safeThemeName: string;
  prompts: ParsedPrompt[];
  assistantTurns: ParsedAssistantTurn[];
  totalTokens: number;
  createdAtMs: number;
}

const DEFAULT_EXCLUDE_KEYWORDS = ['therapy', 'medical', 'password', 'secret', 'sealed'];

const PLATFORM_COLORS: Record<WebSource, string> = {
  ChatGPT: '#10A37F',
  'Claude.ai': '#D97706',
};

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_MON_FIRST = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAY_FULL: Record<string, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
};

const ACCENT_PALETTE = ['#10A37F', '#D97706', '#8B5CF6', '#EC4899', '#06B6D4', '#F59E0B'];

// ---------------------------------------------------------------------------
// Zero-Dependency Browser ZIP Reader (Stored + Deflate-Raw via Central Dir)
// ---------------------------------------------------------------------------

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error(
      'Your browser does not support native ZIP decompression (DecompressionStream). Please extract the zip and upload conversations.json directly.'
    );
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  const safeCopy = new Uint8Array(compressed.byteLength);
  safeCopy.set(compressed);
  const writePromise = writer.write(safeCopy).then(() => writer.close());
  const readPromise = new Response(ds.readable).arrayBuffer();
  const [, buffer] = await Promise.all([writePromise, readPromise]);
  return new Uint8Array(buffer);
}

function findEocdOffset(bytes: Uint8Array, view: DataView): number {
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      return i;
    }
  }
  return -1;
}

async function extractConversationJsonsFromZip(buffer: ArrayBuffer): Promise<unknown[]> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const utf8 = new TextDecoder('utf-8');

  const eocdOffset = findEocdOffset(bytes, view);
  if (eocdOffset < 0) {
    throw new Error('Invalid ZIP file: End of Central Directory record not found.');
  }

  let totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  if (cdOffset === 0xffffffff || totalEntries === 0xffff) {
    const zip64LocatorOffset = eocdOffset - 20;
    if (zip64LocatorOffset >= 0 && view.getUint32(zip64LocatorOffset, true) === 0x07064b50) {
      const zip64EocdOffset = Number(view.getBigUint64(zip64LocatorOffset + 8, true));
      if (zip64EocdOffset >= 0 && view.getUint32(zip64EocdOffset, true) === 0x06064b50) {
        totalEntries = Number(view.getBigUint64(zip64EocdOffset + 32, true));
        cdOffset = Number(view.getBigUint64(zip64EocdOffset + 48, true));
      }
    }
  }

  const parsedPayloads: unknown[] = [];
  let ptr = cdOffset;

  for (let i = 0; i < totalEntries && ptr + 46 <= bytes.length; i++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;

    const compressionMethod = view.getUint16(ptr + 10, true);
    const compressedSize = view.getUint32(ptr + 20, true);
    const fileNameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);

    const fileName = utf8.decode(bytes.subarray(ptr + 46, ptr + 46 + fileNameLen));
    ptr += 46 + fileNameLen + extraLen + commentLen;

    const baseName = fileName.split('/').pop() ?? fileName;
    if (!/^conversations.*\.json$/i.test(baseName)) continue;

    if (localHeaderOffset + 30 > bytes.length || view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
      continue;
    }

    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > bytes.length) continue;

    const rawSlice = bytes.subarray(dataStart, dataEnd);
    let contentBytes: Uint8Array;

    if (compressionMethod === 0) {
      contentBytes = rawSlice;
    } else if (compressionMethod === 8) {
      contentBytes = await inflateRaw(rawSlice);
    } else {
      throw new Error(`Unsupported ZIP compression method (${compressionMethod}) for ${baseName}.`);
    }

    const jsonText = utf8.decode(contentBytes);
    try {
      parsedPayloads.push(JSON.parse(jsonText));
    } catch {
      // Skip malformed entry if another valid conversations*.json exists
    }
  }

  return parsedPayloads;
}

// ---------------------------------------------------------------------------
// Text, Timestamp, and Model Helpers
// ---------------------------------------------------------------------------

function toTimestampMs(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value < 1e12 ? Math.round(value * 1000) : Math.round(value);
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function toDateStr(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function toDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return `${FULL_MONTH_NAMES[m - 1] ?? ''} ${d}, ${y}`.trim();
}

function formatHourLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h === 0) return '12 AM';
  if (h < 12) return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
}

function formatTimeOfDay(ms: number): string {
  const d = new Date(ms);
  const h = d.getHours();
  const m = pad2(d.getMinutes());
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${ampm}`;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function formatTokensCompact(tokens: number): string {
  if (tokens >= 1e9) return `${(tokens / 1e9).toFixed(1)}B`;
  if (tokens >= 1e6) return `${(tokens / 1e6).toFixed(1)}M`;
  if (tokens >= 1e3) return `${(tokens / 1e3).toFixed(1)}K`;
  return `${tokens}`;
}

function countCodeBlocks(text: string): number {
  const matches = text.match(/```/g);
  return matches ? Math.max(1, Math.floor(matches.length / 2)) : 0;
}

function prettyModelName(rawSlug: string, source: WebSource): string {
  const s = rawSlug.trim();
  const lower = s.toLowerCase();
  if (!s) return source;

  if (lower.includes('gpt-5') && lower.includes('mini')) return 'GPT-5 mini';
  if (lower.includes('gpt-5')) return 'GPT-5';
  if (lower === 'gpt-4o' || lower.startsWith('gpt-4o-20')) return 'GPT-4o';
  if (lower.includes('gpt-4o-mini')) return 'GPT-4o mini';
  if (lower.includes('gpt-4-5') || lower.includes('gpt-4.5')) return 'GPT-4.5';
  if (lower.includes('gpt-4-turbo') || lower.startsWith('gpt-4-')) return 'GPT-4 Turbo';
  if (lower === 'gpt-4') return 'GPT-4';
  if (lower.includes('gpt-3.5')) return 'GPT-3.5';
  if (lower.startsWith('o4-mini')) return 'o4-mini';
  if (lower.startsWith('o3-pro')) return 'o3-pro';
  if (lower.startsWith('o3-mini')) return 'o3-mini';
  if (lower === 'o3') return 'o3';
  if (lower.startsWith('o1-mini')) return 'o1-mini';
  if (lower.startsWith('o1-pro')) return 'o1-pro';
  if (lower === 'o1' || lower.startsWith('o1-')) return 'o1';
  if (lower === 'auto') return 'ChatGPT Auto';

  if (lower.includes('opus-4') || lower.includes('4-opus')) return 'Claude Opus 4';
  if (lower.includes('sonnet-4') || lower.includes('4-sonnet')) return 'Claude Sonnet 4';
  if (lower.includes('haiku-4') || lower.includes('4-haiku')) return 'Claude Haiku 4';
  if (lower.includes('3-7-sonnet') || lower.includes('3.7-sonnet')) return 'Claude 3.7 Sonnet';
  if (lower.includes('3-5-sonnet') || lower.includes('3.5-sonnet')) return 'Claude 3.5 Sonnet';
  if (lower.includes('3-5-haiku') || lower.includes('3.5-haiku')) return 'Claude 3.5 Haiku';
  if (lower.includes('3-opus')) return 'Claude 3 Opus';
  if (lower === 'claude' || lower === 'claude.ai') return 'Claude.ai';

  return s
    .replace(/-\d{8}$/, '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

// ---------------------------------------------------------------------------
// Topic Clustering (for Top 5 Themes & Safe Mode Aliases)
// ---------------------------------------------------------------------------

interface ThemeRule {
  personal: string;
  safe: string;
  category: string;
  tagline: DualText;
  keywords: RegExp;
}

const THEME_RULES: readonly ThemeRule[] = [
  {
    personal: 'Code & Architecture',
    safe: 'Software Engineering',
    category: 'Engineering',
    tagline: {
      personal: 'Debugging, shipping features & untangling tricky code',
      safe: 'Code reviews, architecture & bug squashing',
    },
    keywords:
      /\b(code|bug|error|typescript|javascript|python|react|css|html|api|sql|git|docker|deploy|server|function|component|script|json|regex|vite|node|app|build|fix|debug|refactor|terminal|cli|database|backend|frontend)\b/i,
  },
  {
    personal: 'Writing & Editorial',
    safe: 'Writing & Comms',
    category: 'Editorial',
    tagline: {
      personal: 'Drafting emails, scripts, essays & sharp copy',
      safe: 'Drafting copy, editing & tone refinement',
    },
    keywords:
      /\b(write|rewrite|draft|email|essay|blog|post|caption|script|story|article|copy|edit|tone|letter|message|slack|newsletter|outline|summary|summarize|headline|hook)\b/i,
  },
  {
    personal: 'Strategy & Ideas',
    safe: 'Creative Strategy',
    category: 'Strategy',
    tagline: {
      personal: 'Brainstorming big bets, frameworks & decision trees',
      safe: 'Brainstorming, positioning & planning frameworks',
    },
    keywords:
      /\b(idea|ideas|brainstorm|strategy|plan|roadmap|pitch|launch|product|business|startup|market|growth|brand|naming|concept|pros and cons|compare|decide)\b/i,
  },
  {
    personal: 'Learning & Deep Dives',
    safe: 'Research & Learning',
    category: 'Knowledge',
    tagline: {
      personal: 'Asking "why" until complex topics finally click',
      safe: 'Concept exploration & mental model building',
    },
    keywords:
      /\b(explain|what is|how does|why does|teach|learn|understand|difference between|history|science|math|physics|philosophy|meaning|book|paper|study|concept)\b/i,
  },
  {
    personal: 'Career & Interview Prep',
    safe: 'Career & Leadership',
    category: 'Career',
    tagline: {
      personal: 'Resumes, negotiation scripts & next-chapter prep',
      safe: 'Career positioning, feedback & prep',
    },
    keywords:
      /\b(resume|cv|interview|salary|offer|job|career|manager|promotion|linkedin|portfolio|cover letter|negotiate|role|hiring)\b/i,
  },
  {
    personal: 'Data & Analysis',
    safe: 'Data & Analytics',
    category: 'Analytics',
    tagline: {
      personal: 'Formulas, metrics & turning messy tables into clarity',
      safe: 'Spreadsheet logic, metrics & data synthesis',
    },
    keywords:
      /\b(excel|sheet|sheets|csv|data|chart|graph|metric|analytics|pivot|formula|calculate|percent|stats|statistics|table|parse)\b/i,
  },
  {
    personal: 'Design & Visual Craft',
    safe: 'Design Systems',
    category: 'Design',
    tagline: {
      personal: 'Layouts, color palettes, typography & UI polish',
      safe: 'Visual hierarchy, UI polish & layout systems',
    },
    keywords:
      /\b(design|ui|ux|color|palette|font|typography|layout|figma|logo|image|svg|animation|motion|style|aesthetic|vibe|card)\b/i,
  },
  {
    personal: 'Travel & Life Admin',
    safe: 'Personal Ops & Travel',
    category: 'Life Ops',
    tagline: {
      personal: 'Itineraries, recipes, schedules & everyday logistics',
      safe: 'Scheduling, logistics & trip planning',
    },
    keywords:
      /\b(trip|travel|flight|hotel|itinerary|tokyo|paris|london|restaurant|recipe|cook|dinner|workout|schedule|budget|gift|weekend|checklist)\b/i,
  },
];

function classifyConversationTheme(title: string, sampleText: string): {
  themeName: string;
  safeThemeName: string;
  category: string;
  tagline: DualText;
} {
  const sample = sampleText.slice(0, 320);
  let bestRule: ThemeRule | null = null;
  let bestScore = 0;

  for (const rule of THEME_RULES) {
    const globalRe = new RegExp(rule.keywords.source, 'gi');
    const titleHits = (title.match(globalRe) ?? []).length;
    const bodyHits = (sample.match(globalRe) ?? []).length;
    const score = titleHits * 3 + bodyHits;
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule) {
    return {
      themeName: bestRule.personal,
      safeThemeName: bestRule.safe,
      category: bestRule.category,
      tagline: bestRule.tagline,
    };
  }
  return {
    themeName: 'Everyday Thinking',
    safeThemeName: 'General Exploration',
    category: 'General',
    tagline: {
      personal: 'Open-ended questions, quick sanity checks & curiosity',
      safe: 'Open-ended exploration & daily Q&A',
    },
  };
}

// ---------------------------------------------------------------------------
// ChatGPT & Claude.ai Conversation Parsers
// ---------------------------------------------------------------------------

function extractChatGptText(content: unknown): string {
  if (!content || typeof content !== 'object') return '';
  const c = content as Record<string, unknown>;
  if (typeof c.text === 'string') return c.text;
  if (Array.isArray(c.parts)) {
    const pieces: string[] = [];
    for (const part of c.parts) {
      if (typeof part === 'string') {
        pieces.push(part);
      } else if (part && typeof part === 'object') {
        const p = part as Record<string, unknown>;
        if (typeof p.text === 'string') pieces.push(p.text);
      }
    }
    return pieces.join('\n').trim();
  }
  return '';
}

function extractClaudeText(msg: Record<string, unknown>): string {
  if (typeof msg.text === 'string' && msg.text.trim()) {
    return msg.text.trim();
  }
  if (Array.isArray(msg.content)) {
    const pieces: string[] = [];
    for (const block of msg.content) {
      if (typeof block === 'string') {
        pieces.push(block);
      } else if (block && typeof block === 'object') {
        const b = block as Record<string, unknown>;
        if ((b.type === 'text' || b.type === undefined) && typeof b.text === 'string') {
          pieces.push(b.text);
        }
      }
    }
    return pieces.join('\n').trim();
  }
  return '';
}

function getOrderedChatGptNodes(
  mapping: Record<string, unknown>,
  currentNodeId: unknown
): Record<string, unknown>[] {
  if (typeof currentNodeId === 'string' && mapping[currentNodeId]) {
    const branch: Record<string, unknown>[] = [];
    const seen = new Set<string>();
    let cursor: string | null = currentNodeId;
    while (cursor && mapping[cursor] && !seen.has(cursor)) {
      seen.add(cursor);
      const node = mapping[cursor] as Record<string, unknown>;
      branch.push(node);
      cursor = typeof node.parent === 'string' ? node.parent : null;
    }
    branch.reverse();
    if (branch.length > 0) return branch;
  }

  return Object.values(mapping)
    .filter((n): n is Record<string, unknown> => Boolean(n && typeof n === 'object'))
    .sort((a, b) => {
      const ma = a.message as Record<string, unknown> | undefined;
      const mb = b.message as Record<string, unknown> | undefined;
      return (toTimestampMs(ma?.create_time) ?? 0) - (toTimestampMs(mb?.create_time) ?? 0);
    });
}

function containsExcludedKeyword(text: string, patterns: RegExp[]): boolean {
  for (const re of patterns) {
    if (re.test(text)) return true;
  }
  return false;
}

function parseRawConversations(
  payload: unknown,
  excludePatterns: RegExp[],
  counters: { skipped: number }
): ParsedConversation[] {
  if (!Array.isArray(payload)) return [];

  const conversations: ParsedConversation[] = [];

  for (let idx = 0; idx < payload.length; idx++) {
    const raw = payload[idx];
    if (!raw || typeof raw !== 'object') continue;
    const conv = raw as Record<string, unknown>;

    const isChatGpt = Boolean(conv.mapping && typeof conv.mapping === 'object');
    const isClaude = Array.isArray(conv.chat_messages);
    if (!isChatGpt && !isClaude) continue;

    const source: WebSource = isChatGpt ? 'ChatGPT' : 'Claude.ai';

    const rawTitle = isChatGpt
      ? typeof conv.title === 'string'
        ? conv.title.trim()
        : ''
      : typeof conv.name === 'string'
      ? conv.name.trim()
      : '';
    const title = rawTitle || 'Untitled Chat';

    if (excludePatterns.length > 0 && containsExcludedKeyword(title, excludePatterns)) {
      counters.skipped++;
      continue;
    }

    const convCreatedMs =
      toTimestampMs(isChatGpt ? conv.create_time : conv.created_at ?? conv.updated_at) ?? Date.now();
    const convId =
      (typeof conv.id === 'string' && conv.id) ||
      (typeof conv.uuid === 'string' && conv.uuid) ||
      `${source}-${idx}-${convCreatedMs}`;

    const rawPrompts: { text: string; ts: number }[] = [];
    const rawAssistant: { text: string; model: string; ts: number }[] = [];
    let excludedByBody = false;

    if (isChatGpt) {
      const mapping = conv.mapping as Record<string, unknown>;
      const nodes = getOrderedChatGptNodes(mapping, conv.current_node);
      const defaultSlug = typeof conv.default_model_slug === 'string' ? conv.default_model_slug : 'gpt-4o';

      for (const node of nodes) {
        const msg = node.message as Record<string, unknown> | undefined;
        if (!msg || typeof msg !== 'object') continue;

        const meta = (msg.metadata as Record<string, unknown> | undefined) ?? {};
        if (meta.is_visually_hidden_from_conversation === true) continue;

        const author = (msg.author as Record<string, unknown> | undefined) ?? {};
        const role = author.role;
        if (role !== 'user' && role !== 'assistant') continue;

        const text = extractChatGptText(msg.content);
        if (!text.trim()) continue;

        if (excludePatterns.length > 0 && containsExcludedKeyword(text, excludePatterns)) {
          excludedByBody = true;
          break;
        }

        const ts = toTimestampMs(msg.create_time) ?? convCreatedMs;
        if (role === 'user') {
          rawPrompts.push({ text, ts });
        } else {
          const model =
            (typeof meta.model_slug === 'string' && meta.model_slug) ||
            (typeof meta.default_model_slug === 'string' && meta.default_model_slug) ||
            defaultSlug;
          rawAssistant.push({ text, model, ts });
        }
      }
    } else {
      const msgs = conv.chat_messages as unknown[];
      const convModel = typeof conv.model === 'string' ? conv.model : 'Claude';

      for (const item of msgs) {
        if (!item || typeof item !== 'object') continue;
        const msg = item as Record<string, unknown>;
        const sender = msg.sender;
        if (sender !== 'human' && sender !== 'assistant') continue;

        const text = extractClaudeText(msg);
        if (!text.trim()) continue;

        if (excludePatterns.length > 0 && containsExcludedKeyword(text, excludePatterns)) {
          excludedByBody = true;
          break;
        }

        const ts = toTimestampMs(msg.created_at ?? msg.updated_at) ?? convCreatedMs;
        if (sender === 'human') {
          rawPrompts.push({ text, ts });
        } else {
          const model = typeof msg.model === 'string' && msg.model ? msg.model : convModel;
          rawAssistant.push({ text, model, ts });
        }
      }
    }

    if (excludedByBody) {
      counters.skipped++;
      continue;
    }

    if (rawPrompts.length === 0) continue;

    const samplePromptText = rawPrompts[0]?.text ?? '';
    const theme = classifyConversationTheme(title, samplePromptText);

    const prompts: ParsedPrompt[] = rawPrompts.map((p) => {
      const d = new Date(p.ts);
      const words = countWords(p.text);
      const dateStr = toDateStr(p.ts);
      return {
        source,
        text: p.text,
        words,
        tokens: Math.round(words * 1.35),
        timestampMs: p.ts,
        dateStr,
        monthStr: dateStr.slice(0, 7),
        hour: d.getHours(),
        weekday: d.getDay(),
        conversationId: convId,
        conversationTitle: title,
        themeName: theme.themeName,
        safeThemeName: theme.safeThemeName,
      };
    });

    const assistantTurns: ParsedAssistantTurn[] = rawAssistant.map((a) => {
      const words = countWords(a.text);
      const dateStr = toDateStr(a.ts);
      const codeBlocks = countCodeBlocks(a.text);
      const hasPlan =
        codeBlocks === 0 &&
        (/^(\d+\.|[-*])\s/m.test(a.text) || /\b(step 1|roadmap|plan:|outline)\b/i.test(a.text));
      return {
        source,
        model: a.model,
        displayModel: prettyModelName(a.model, source),
        tokens: Math.round(words * 1.35),
        words,
        codeBlocks,
        hasPlan,
        timestampMs: a.ts,
        monthStr: dateStr.slice(0, 7),
      };
    });

    const totalTokens =
      prompts.reduce((sum, p) => sum + p.tokens, 0) +
      assistantTurns.reduce((sum, a) => sum + a.tokens, 0);

    conversations.push({
      id: convId,
      source,
      title,
      themeName: theme.themeName,
      safeThemeName: theme.safeThemeName,
      prompts,
      assistantTurns,
      totalTokens,
      createdAtMs: prompts[0]?.timestampMs ?? convCreatedMs,
    });
  }

  return conversations;
}

// ---------------------------------------------------------------------------
// Aggregation & Metrics Engine
// ---------------------------------------------------------------------------

const PRAISE_PATTERNS: { word: string; regex: RegExp }[] = [
  { word: 'amazing', regex: /\bamazing\b/i },
  { word: 'perfect', regex: /\bperfect\b/i },
  { word: 'awesome', regex: /\bawesome\b/i },
  { word: 'brilliant', regex: /\bbrilliant\b/i },
  { word: 'love this', regex: /\blove (this|it)\b/i },
  { word: 'looks great', regex: /\blooks great\b/i },
  { word: 'so good', regex: /\bso good\b/i },
  { word: 'super clean', regex: /\bsuper clean\b/i },
  { word: 'fire', regex: /\b(fire|nailed it)\b/i },
  { word: 'thank you', regex: /\b(thank you|thanks)\b/i },
  { word: 'nice', regex: /\b(nice work|nice job|very nice)\b/i },
  { word: 'sick', regex: /\b(sick|clutch)\b/i },
];

const FRUSTRATION_PATTERNS: { word: string; safeWord: string; regex: RegExp }[] = [
  { word: 'wrong', safeWord: 'wrong', regex: /\bwrong\b/i },
  { word: 'broken', safeWord: 'broken', regex: /\bbroken\b/i },
  { word: "doesn't work", safeWord: "doesn't work", regex: /\b(doesn't|does not|didn't|not) work(ing)?\b/i },
  { word: 'still', safeWord: 'still', regex: /\bstill (broken|wrong|failing|not|buggy|missing)\b/i },
  { word: 'why', safeWord: 'why', regex: /^(why\b|wait why\b)/i },
  { word: 'stop', safeWord: 'stop', regex: /^(no,|stop\b|please stop\b)/i },
  { word: 'wtf', safeWord: 'wtf', regex: /\bwtf\b/i },
  { word: 'shit', safeWord: 'sh*t', regex: /\bshit\b/i },
  { word: 'fuck', safeWord: 'f**k', regex: /\bfuck\b/i },
  { word: 'fucking', safeWord: 'f***ing', regex: /\bfucking\b/i },
  { word: 'stupid', safeWord: 'stupid', regex: /\bstupid\b/i },
  { word: 'hate', safeWord: 'hate', regex: /\bhate\b/i },
  { word: 'annoying', safeWord: 'annoying', regex: /\bannoying\b/i },
];

const ONE_WORD_ALLOWLIST = new Set([
  'yes',
  'yep',
  'yeah',
  'ok',
  'okay',
  'sure',
  'continue',
  'proceed',
  'go',
  'done',
  'nice',
  'cool',
  'thanks',
  'more',
  'retry',
  'ship',
  'approve',
]);

function buildWrappedData(
  allConversations: ParsedConversation[],
  options: ParseOptions
): { data: WrappedData; detectedSources: string[]; parsedPrompts: number } {
  const requestedYear = options.year;
  let targetYear: number | 'all' = requestedYear ?? 2026;

  const filterByYear = (convs: ParsedConversation[], yr: number | 'all'): ParsedConversation[] => {
    if (yr === 'all') return convs;
    return convs
      .map((c) => {
        const prompts = c.prompts.filter((p) => Number(p.dateStr.slice(0, 4)) === yr);
        const assistantTurns = c.assistantTurns.filter((a) => Number(a.monthStr.slice(0, 4)) === yr);
        if (prompts.length === 0) return null;
        const totalTokens =
          prompts.reduce((s, p) => s + p.tokens, 0) +
          assistantTurns.reduce((s, a) => s + a.tokens, 0);
        return {
          ...c,
          prompts,
          assistantTurns,
          totalTokens,
          createdAtMs: prompts[0].timestampMs,
        };
      })
      .filter((c): c is ParsedConversation => c !== null);
  };

  let conversations = filterByYear(allConversations, targetYear);
  let yearFallbackNote: string | null = null;

  if (conversations.length === 0 && requestedYear === undefined) {
    let latestYear = 2026;
    let foundAny = false;
    for (const c of allConversations) {
      for (const p of c.prompts) {
        const y = Number(p.dateStr.slice(0, 4));
        if (!foundAny || y > latestYear) {
          latestYear = y;
          foundAny = true;
        }
      }
    }
    if (foundAny) {
      targetYear = latestYear;
      conversations = filterByYear(allConversations, latestYear);
      yearFallbackNote = `No 2026 chats were found in this export, so we wrapped your ${latestYear} archive automatically.`;
    }
  }

  const allPrompts: ParsedPrompt[] = [];
  const allTurns: ParsedAssistantTurn[] = [];
  for (const c of conversations) {
    allPrompts.push(...c.prompts);
    allTurns.push(...c.assistantTurns);
  }

  if (allPrompts.length === 0) {
    throw new Error(
      targetYear === 'all'
        ? 'No user prompts were found in the uploaded export files.'
        : `No user prompts were found for ${targetYear}. Try switching the year filter to "All Time".`
    );
  }

  allPrompts.sort((a, b) => a.timestampMs - b.timestampMs);

  const totalPrompts = allPrompts.length;
  const totalSessions = conversations.length;
  const totalWords = allPrompts.reduce((s, p) => s + p.words, 0);
  const novelsEquivalent = Number((totalWords / 80000).toFixed(1));

  // Build platforms sorted descending by prompt count; p1 maps to `claude*` UI lane, p2 to `codex*` UI lane
  const sourceStats = new Map<
    WebSource,
    { prompts: number; sessions: number; tokens: number }
  >();
  for (const c of conversations) {
    const cur = sourceStats.get(c.source) ?? { prompts: 0, sessions: 0, tokens: 0 };
    cur.prompts += c.prompts.length;
    cur.sessions++;
    cur.tokens += c.totalTokens;
    sourceStats.set(c.source, cur);
  }

  const platforms: PlatformShare[] = Array.from(sourceStats.entries())
    .map(([name, st]) => ({
      name,
      color: PLATFORM_COLORS[name],
      prompts: st.prompts,
      sessions: st.sessions,
      tokens: st.tokens,
      sharePct: Number(((st.prompts / totalPrompts) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.prompts - a.prompts);

  const p1Source = platforms[0].name as WebSource;
  const p2Source = platforms[1]?.name as WebSource | undefined;
  const detectedSources = platforms.map((p) => p.name);
  const hasTwoPlatforms = Boolean(p2Source);

  const isP1 = (src: WebSource): boolean => src === p1Source;

  const p1Prompts = platforms[0].prompts;
  const p2Prompts = platforms[1]?.prompts ?? 0;
  const p1Tokens = platforms[0].tokens;
  const p2Tokens = platforms[1]?.tokens ?? 0;
  const totalTokens = p1Tokens + p2Tokens;

  const firstPrompt = allPrompts[0];
  const lastPrompt = allPrompts[allPrompts.length - 1];
  const displayYear =
    typeof targetYear === 'number' ? targetYear : Number(lastPrompt.dateStr.slice(0, 4)) || 2026;

  // Estimate active hours from session span (clamped per gap <= 20 min, min 3 min per session)
  let estimatedMinutes = 0;
  let p2Minutes = 0;
  for (const c of conversations) {
    const times = c.prompts.map((p) => p.timestampMs).sort((a, b) => a - b);
    let convMin = 3;
    for (let i = 1; i < times.length; i++) {
      const gapMin = (times[i] - times[i - 1]) / 60000;
      convMin += Math.min(20, Math.max(1, gapMin));
    }
    estimatedMinutes += convMin;
    if (!isP1(c.source)) p2Minutes += convMin;
  }
  const estimatedHours = Math.max(1, Math.round(estimatedMinutes / 60));
  const codexTurnHours = Number((p2Minutes / 60).toFixed(1));

  // Daily activity & streak
  const dayCounts = new Map<string, { count: number; p1: number; p2: number; sessions: Set<string> }>();
  for (const p of allPrompts) {
    let entry = dayCounts.get(p.dateStr);
    if (!entry) {
      entry = { count: 0, p1: 0, p2: 0, sessions: new Set() };
      dayCounts.set(p.dateStr, entry);
    }
    entry.count++;
    if (isP1(p.source)) entry.p1++;
    else entry.p2++;
    entry.sessions.add(p.conversationId);
  }

  const activeDays = dayCounts.size;
  const rangeStartStr =
    typeof targetYear === 'number' ? `${targetYear}-01-01` : firstPrompt.dateStr;
  const rangeEndStr =
    typeof targetYear === 'number'
      ? Number(lastPrompt.dateStr.slice(0, 4)) === targetYear &&
        lastPrompt.dateStr > `${targetYear}-01-01`
        ? lastPrompt.dateStr
        : `${targetYear}-12-31`
      : lastPrompt.dateStr;

  const dailyActivity: DailyActivity[] = [];
  const startUtc = Date.parse(`${rangeStartStr}T00:00:00Z`);
  const endUtc = Date.parse(`${rangeEndStr}T00:00:00Z`);
  const dayStepMs = 86400000;

  let curStreak = 0;
  let curStreakStart = rangeStartStr;
  let longestStreakDays = 0;
  let streakStart = firstPrompt.dateStr;
  let streakEnd = firstPrompt.dateStr;

  if (Number.isFinite(startUtc) && Number.isFinite(endUtc) && endUtc >= startUtc) {
    const effectiveStart =
      endUtc - startUtc > 730 * dayStepMs ? endUtc - 730 * dayStepMs : startUtc;

    for (let t = effectiveStart; t <= endUtc; t += dayStepMs) {
      const d = new Date(t);
      const dateKey = `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
      const hit = dayCounts.get(dateKey);
      const count = hit?.count ?? 0;
      dailyActivity.push({
        date: dateKey,
        count,
        claude: hit?.p1 ?? 0,
        codex: hit?.p2 ?? 0,
      });

      if (count > 0) {
        if (curStreak === 0) curStreakStart = dateKey;
        curStreak++;
        if (curStreak > longestStreakDays) {
          longestStreakDays = curStreak;
          streakStart = curStreakStart;
          streakEnd = dateKey;
        }
      } else {
        curStreak = 0;
      }
    }
  }

  if (longestStreakDays === 0) {
    longestStreakDays = 1;
    streakStart = firstPrompt.dateStr;
    streakEnd = firstPrompt.dateStr;
  }

  const endMs = Date.parse(`${lastPrompt.dateStr}T00:00:00Z`);
  const streakEndMs = Date.parse(`${streakEnd}T00:00:00Z`);
  const isStillActive = Math.abs(endMs - streakEndMs) <= 2 * dayStepMs;
  const totalDaysElapsed = Math.max(1, dailyActivity.length);

  // Models aggregation (Top 5)
  const modelMap = new Map<
    string,
    { name: string; displayName: string; source: WebSource; turns: number; tokens: number }
  >();
  for (const t of allTurns) {
    const key = `${t.source}::${t.displayModel}`;
    const existing = modelMap.get(key);
    if (existing) {
      existing.turns++;
      existing.tokens += t.tokens;
    } else {
      modelMap.set(key, {
        name: t.model,
        displayName: t.displayModel,
        source: t.source,
        turns: 1,
        tokens: t.tokens,
      });
    }
  }

  if (modelMap.size === 0) {
    modelMap.set(`${p1Source}::${p1Source}`, {
      name: p1Source.toLowerCase(),
      displayName: p1Source,
      source: p1Source,
      turns: totalPrompts,
      tokens: totalTokens,
    });
  }

  const totalModelTurns = Math.max(
    1,
    Array.from(modelMap.values()).reduce((s, m) => s + m.turns, 0)
  );
  const sortedModels = Array.from(modelMap.values()).sort((a, b) => b.turns - a.turns);

  const topModels: TopModel[] = sortedModels.slice(0, 5).map((m, i) => ({
    rank: i + 1,
    name: m.name,
    displayName: m.displayName,
    platform: m.source,
    turns: m.turns,
    tokens: m.tokens,
    tokensFormatted: formatTokensCompact(m.tokens),
    sharePct: Number(((m.turns / totalModelTurns) * 100).toFixed(1)),
    accentColor: PLATFORM_COLORS[m.source],
  }));

  // Quiz (Card 05): Which model did you talk to most?
  const winnerModel = topModels[0];
  const quizPool: QuizOption[] = topModels.slice(0, 4).map((m, idx) => ({
    id: `model-${idx}`,
    label: m.displayName,
    sublabel: m.platform,
    isCorrect: idx === 0,
    statCallout: `${m.turns.toLocaleString()} turns (${m.sharePct}%)`,
    accentColor: ACCENT_PALETTE[idx % ACCENT_PALETTE.length],
  }));

  const fallbackDecoys = [
    { label: 'GPT-4o', sublabel: 'ChatGPT' },
    { label: 'Claude Sonnet 4', sublabel: 'Claude.ai' },
    { label: 'o3', sublabel: 'ChatGPT' },
    { label: 'Claude Opus 4', sublabel: 'Claude.ai' },
  ];
  for (const decoy of fallbackDecoys) {
    if (quizPool.length >= 4) break;
    if (!quizPool.some((q) => q.label.toLowerCase() === decoy.label.toLowerCase())) {
      quizPool.push({
        id: `decoy-${quizPool.length}`,
        label: decoy.label,
        sublabel: decoy.sublabel,
        isCorrect: false,
        statCallout: '0 turns',
        accentColor: ACCENT_PALETTE[quizPool.length % ACCENT_PALETTE.length],
      });
    }
  }
  const rotateOffset = totalPrompts % quizPool.length;
  const quizOptions: QuizOption[] = quizPool.map(
    (_, idx) => quizPool[(idx + rotateOffset) % quizPool.length]
  );

  // 12-Month Sprint + Monthly Receipts
  const monthBuckets = new Map<
    string,
    {
      p1: number;
      p2: number;
      themes: Map<string, { personal: string; safe: string; count: number }>;
      models: Map<string, number>;
    }
  >();
  for (const p of allPrompts) {
    let mb = monthBuckets.get(p.monthStr);
    if (!mb) {
      mb = { p1: 0, p2: 0, themes: new Map(), models: new Map() };
      monthBuckets.set(p.monthStr, mb);
    }
    if (isP1(p.source)) mb.p1++;
    else mb.p2++;

    const th = mb.themes.get(p.themeName) ?? {
      personal: p.themeName,
      safe: p.safeThemeName,
      count: 0,
    };
    th.count++;
    mb.themes.set(p.themeName, th);
  }
  for (const t of allTurns) {
    const mb = monthBuckets.get(t.monthStr);
    if (mb) {
      mb.models.set(t.displayModel, (mb.models.get(t.displayModel) ?? 0) + 1);
    }
  }

  let peakMonthKey = '';
  let peakMonthTotal = -1;
  const sprintMonths: SprintMonth[] = [];
  const monthlyReceipts: MonthlyReceipt[] = [];

  for (let m = 0; m < 12; m++) {
    const monthKey = `${displayYear}-${pad2(m + 1)}`;
    const mb = monthBuckets.get(monthKey);
    const p1Count = mb?.p1 ?? 0;
    const p2Count = mb?.p2 ?? 0;
    const total = p1Count + p2Count;
    if (total > peakMonthTotal) {
      peakMonthTotal = total;
      peakMonthKey = monthKey;
    }

    const winner: string =
      p1Count === p2Count ? 'Tie' : p1Count > p2Count ? p1Source : p2Source ?? p1Source;

    sprintMonths.push({
      month: monthKey,
      label: MONTH_LABELS[m],
      claude: p1Count,
      codex: p2Count,
      total,
      winner,
    });

    let topTheme: DualText = { personal: 'Quiet Month', safe: 'No Activity' };
    if (mb && mb.themes.size > 0) {
      const best = Array.from(mb.themes.values()).sort((a, b) => b.count - a.count)[0];
      topTheme = { personal: best.personal, safe: best.safe };
    }
    let topM = winnerModel.displayName;
    if (mb && mb.models.size > 0) {
      topM = Array.from(mb.models.entries()).sort((a, b) => b[1] - a[1])[0][0];
    }

    monthlyReceipts.push({
      month: monthKey,
      label: MONTH_LABELS[m],
      claudePrompts: p1Count,
      codexPrompts: p2Count,
      totalPrompts: total,
      topProject: topTheme,
      topModel: topM,
    });
  }

  const peakMonthObj = sprintMonths.find((m) => m.month === peakMonthKey);
  if (peakMonthObj && peakMonthObj.total > 0) {
    peakMonthObj.callout = 'Peak month';
  }

  // Top 5 Themes/Projects clustered from titles
  const themeAgg = new Map<
    string,
    {
      personal: string;
      safe: string;
      category: string;
      tagline: DualText;
      prompts: number;
      sessions: number;
      p1: number;
      p2: number;
      sampleTitles: Map<string, number>;
    }
  >();

  for (const c of conversations) {
    const cls = classifyConversationTheme(c.title, c.prompts[0]?.text ?? '');
    let agg = themeAgg.get(cls.themeName);
    if (!agg) {
      agg = {
        personal: cls.themeName,
        safe: cls.safeThemeName,
        category: cls.category,
        tagline: cls.tagline,
        prompts: 0,
        sessions: 0,
        p1: 0,
        p2: 0,
        sampleTitles: new Map(),
      };
      themeAgg.set(cls.themeName, agg);
    }
    agg.prompts += c.prompts.length;
    agg.sessions++;
    if (isP1(c.source)) agg.p1 += c.prompts.length;
    else agg.p2 += c.prompts.length;
    if (c.title !== 'Untitled Chat') {
      agg.sampleTitles.set(c.title, (agg.sampleTitles.get(c.title) ?? 0) + c.prompts.length);
    }
  }

  const topThemesList = Array.from(themeAgg.values())
    .sort((a, b) => b.prompts - a.prompts)
    .slice(0, 5);

  const topProjects: TopProject[] = topThemesList.map((t, idx) => {
    const primaryPlatform: string =
      t.p1 > 0 && t.p2 > 0 && Math.min(t.p1, t.p2) / Math.max(t.p1, t.p2) >= 0.35
        ? 'Both'
        : t.p1 >= t.p2
        ? p1Source
        : p2Source ?? p1Source;

    const topExampleTitle = Array.from(t.sampleTitles.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
    const personalTagline = topExampleTitle
      ? `${t.tagline.personal} (e.g. "${topExampleTitle.slice(0, 42)}${topExampleTitle.length > 42 ? '…' : ''}")`
      : t.tagline.personal;

    return {
      rank: idx + 1,
      name: { personal: t.personal, safe: t.safe },
      category: t.category,
      prompts: t.prompts,
      sessions: t.sessions,
      primaryPlatform,
      tagline: { personal: personalTagline, safe: t.tagline.safe },
      accentColor: ACCENT_PALETTE[idx % ACCENT_PALETTE.length],
    };
  });

  // Card 09 stats
  const totalCodeBlocks = allTurns.reduce((s, t) => s + t.codeBlocks, 0);
  const plansWritten = allTurns.filter((t) => t.hasPlan).length;
  const deepDiveThreads = conversations.filter((c) => c.prompts.length >= 10).length;
  const questionPrompts = allPrompts.filter((p) => /\?/.test(p.text)).length;
  const searchMentionTurns = allPrompts.filter((p) =>
    /\b(search|look up|latest|source|citation|find me|link)\b/i.test(p.text)
  ).length;
  const imageMentionTurns = allPrompts.filter((p) =>
    /\b(generate an image|draw|illustration|dalle|dall-e|image of|picture of)\b/i.test(p.text)
  ).length;

  const celebritySquad = topProjects.slice(0, 4).map((p) => ({
    name: p.name.safe,
    count: p.sessions,
  }));

  // Card 10: Peak Hours & Weekdays
  const hourBuckets: HourStat[] = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: formatHourLabel(hour),
    count: 0,
    claude: 0,
    codex: 0,
  }));
  const weekdayCounts = new Map<string, number>();
  for (const day of WEEKDAY_MON_FIRST) weekdayCounts.set(day, 0);

  for (const p of allPrompts) {
    const hb = hourBuckets[p.hour];
    hb.count++;
    if (isP1(p.source)) hb.claude++;
    else hb.codex++;

    const wdShort = WEEKDAY_SHORT[p.weekday];
    weekdayCounts.set(wdShort, (weekdayCounts.get(wdShort) ?? 0) + 1);
  }

  let peakHourStat = hourBuckets[0];
  for (const h of hourBuckets) {
    if (h.count > peakHourStat.count) peakHourStat = h;
  }

  let morningPeak = hourBuckets[9];
  for (let h = 6; h <= 12; h++) {
    if (hourBuckets[h].count > morningPeak.count) morningPeak = hourBuckets[h];
  }

  let secondWind = hourBuckets[21];
  for (let h = 19; h <= 23; h++) {
    if (hourBuckets[h].count > secondWind.count) secondWind = hourBuckets[h];
  }

  const nightOwlPrompts =
    hourBuckets[22].count +
    hourBuckets[23].count +
    hourBuckets[0].count +
    hourBuckets[1].count +
    hourBuckets[2].count +
    hourBuckets[3].count;

  const weekdays: WeekdayStat[] = WEEKDAY_MON_FIRST.map((day) => ({
    day,
    count: weekdayCounts.get(day) ?? 0,
  }));

  const sortedWeekdays = [...weekdays].sort((a, b) => b.count - a.count);
  const busiestWd = sortedWeekdays[0];
  const quietestWd = sortedWeekdays[sortedWeekdays.length - 1];
  const busiestMultiplier = Number(
    (busiestWd.count / Math.max(1, quietestWd.count)).toFixed(1)
  );

  const listeningPlace =
    peakHourStat.hour >= 21 || peakHourStat.hour <= 3
      ? {
          title: 'Neon Midnight Studio',
          subtitle: `Where deep thinking peaked right around ${peakHourStat.label}`,
          vibeTag: 'NIGHT OWL THINKER',
        }
      : peakHourStat.hour >= 5 && peakHourStat.hour <= 11
      ? {
          title: 'Morning Espresso Desk',
          subtitle: `Sharpest ideas shipped fresh at ${peakHourStat.label}`,
          vibeTag: 'EARLY-BIRD BUILDER',
        }
      : {
          title: 'Afternoon Flow State',
          subtitle: `Locked-in momentum surging around ${peakHourStat.label}`,
          vibeTag: 'DAYLIGHT ARCHITECT',
        };

  // Heat Index & Sentiment Analysis
  const praiseCounts = new Map<string, number>();
  const frustrationCounts = new Map<string, { word: string; safeWord: string; count: number }>();

  const slotHeat: Record<
    WebSource,
    { annoyed: number; praise: number; caps: number; excl: number; total: number }
  > = {
    'Claude.ai': { annoyed: 0, praise: 0, caps: 0, excl: 0, total: sourceStats.get('Claude.ai')?.prompts ?? 0 },
    ChatGPT: { annoyed: 0, praise: 0, caps: 0, excl: 0, total: sourceStats.get('ChatGPT')?.prompts ?? 0 },
  };
  const hourlyHeat = Array.from({ length: 24 }, () => ({ total: 0, heated: 0 }));

  let politeCount = 0;
  let p1Polite = 0;
  let p2Polite = 0;
  let pivotCount = 0;
  let p1Urgent = 0;
  let p2Urgent = 0;
  let umUhCount = 0;
  let voiceMentions = 0;
  let longestPromptWords = 0;

  const openerCounts = new Map<string, number>();
  const oneWordMap = new Map<string, number>();

  let shipCount = 0;
  let scratchCount = 0;
  let tasteCount = 0;
  let plumbingCount = 0;
  let learningCount = 0;

  // Driver vs. Passenger & judgment counters
  let dpPushback = 0;
  let dpDefer = 0;
  let dpWtfWhy = 0;
  let dpAskThink = 0;
  let dpDecideForMe = 0;

  const PUSHBACK_RE =
    /\b(actually|wait|no,|nope|instead|not quite|don't|do not|wrong|too long|too generic|rewrite|try again|make it|change that|fix this|why did you|that's not|stop|keep it|shorter|more specific|push back|challenge|don't like|doesn't work|not working)\b/i;
  const DEFER_RE =
    /^(yes|yep|yeah|ok|okay|sounds good|proceed|go ahead|looks good|perfect|ship it|do it|thanks|thank you|great|cool|sure|continue|approved|lgtm|nice|agreed|go for it|do that)[\s.!?,]*$/i;
  const WTF_WHY_RE =
    /\b(wtf|what the|why did you|why would|why is|why are|wait why|huh\?|seriously\??|no way|stop doing)\b|\?\?+/i;
  const ASK_THINK_RE =
    /\b(explain|compare|critique|pros and cons|tradeoffs?|trade-offs?|teach me|break down|why does|how does|how do|stress[- ]?test|push back|what am i missing|what do you think|help me think|walk me through)\b/i;
  const DECIDE_FOR_ME_RE =
    /\b(just pick|you decide|whatever you think|just write it|just do it|surprise me|your call|dealer's choice|pick one for me)\b/i;

  const categoryBuckets: Record<
    string,
    { name: string; p1: number; p2: number; group: PromptCategoryStat['group']; color: string }
  > = {
    build: { name: 'Building & Creating', p1: 0, p2: 0, group: 'build', color: '#10A37F' },
    think: { name: 'Knowledge & Thinking', p1: 0, p2: 0, group: 'taste', color: '#EC4899' },
    design: { name: 'Design & Creative', p1: 0, p2: 0, group: 'taste', color: '#8B5CF6' },
    ops: { name: 'Workflow & Automation', p1: 0, p2: 0, group: 'plumbing', color: '#06B6D4' },
    learn: { name: 'Learning & Asking Why', p1: 0, p2: 0, group: 'learn', color: '#F59E0B' },
    debug: { name: 'Debugging & Fixing', p1: 0, p2: 0, group: 'plumbing', color: '#FF5A36' },
  };

  for (const p of allPrompts) {
    const txt = p.text;
    const lower = txt.toLowerCase();
    const s = slotHeat[p.source];

    if (p.words > longestPromptWords) longestPromptWords = p.words;

    const exclMatches = txt.match(/!/g);
    if (exclMatches) s.excl += exclMatches.length;

    const capsMatches = txt.match(/\b[A-Z]{3,}\b/g);
    if (capsMatches) {
      const filteredCaps = capsMatches.filter(
        (w) => !/^(API|JSON|HTML|CSS|SQL|URL|PDF|GPT|LLM|CSV|HTTP|HTTPS|USA|USD|PST|EST|UTC)$/.test(w)
      );
      s.caps += filteredCaps.length;
    }

    let isPraise = false;
    for (const pat of PRAISE_PATTERNS) {
      if (pat.regex.test(txt)) {
        isPraise = true;
        praiseCounts.set(pat.word, (praiseCounts.get(pat.word) ?? 0) + 1);
      }
    }

    let isHeated = false;
    for (const pat of FRUSTRATION_PATTERNS) {
      if (pat.regex.test(txt)) {
        isHeated = true;
        const cur = frustrationCounts.get(pat.word) ?? {
          word: pat.word,
          safeWord: pat.safeWord,
          count: 0,
        };
        cur.count++;
        frustrationCounts.set(pat.word, cur);
      }
    }

    if (isPraise) s.praise++;
    if (isHeated) s.annoyed++;
    hourlyHeat[p.hour].total++;
    if (isHeated) hourlyHeat[p.hour].heated++;

    if (/\b(please|thank you|thanks|appreciate|could you|would you|sorry)\b/i.test(txt)) {
      politeCount++;
      if (isP1(p.source)) p1Polite++;
      else p2Polite++;
    }

    if (/\b(actually|wait|instead|never mind|scratch that|hold on|change that)\b/i.test(txt)) {
      pivotCount++;
    }
    if (/!|\b(asap|urgent|quickly|right now|hurry|immediately)\b/i.test(txt)) {
      if (isP1(p.source)) p1Urgent++;
      else p2Urgent++;
    }

    const umMatches = lower.match(/\b(um+|uh+)\b/g);
    if (umMatches) umUhCount += umMatches.length;
    if (/\b(dictat|voice mode|spoken|claude code|cloud code)\b/i.test(lower)) voiceMentions++;

    const openerTokens = lower
      .replace(/[^a-z0-9'\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 2);
    if (openerTokens.length >= 2 && openerTokens[0].length <= 12 && openerTokens[1].length <= 12) {
      const phrase = openerTokens.join(' ');
      openerCounts.set(phrase, (openerCounts.get(phrase) ?? 0) + 1);
    }

    if (p.words <= 2) {
      const cleanOne = lower.replace(/[^a-z]/g, '');
      if (ONE_WORD_ALLOWLIST.has(cleanOne)) {
        oneWordMap.set(cleanOne, (oneWordMap.get(cleanOne) ?? 0) + 1);
      }
    }

    if (/\b(ship|deploy|launch|publish|finish|final|complete|build|create|implement)\b/i.test(lower)) {
      shipCount++;
    } else if (/\b(draft|test|try|scratch|experiment|rough|brainstorm|idea)\b/i.test(lower)) {
      scratchCount++;
    }

    const isLearn = /\b(why|how does|how do|explain|what is|teach|understand|meaning)\b/i.test(lower);
    const isDebug = /\b(error|bug|fix|broken|crash|failed|doesn't work|not working|exception)\b/i.test(
      lower
    );
    const isDesign = /\b(design|color|font|layout|copy|tone|rewrite|style|aesthetic|ui|ux)\b/i.test(
      lower
    );
    const isOps = /\b(automate|workflow|schedule|script|spreadsheet|csv|pipeline|organize)\b/i.test(
      lower
    );
    const isBuild = /\b(build|create|write|generate|make|code|implement|draft)\b/i.test(lower);

    if (isLearn) learningCount++;
    if (isDesign) tasteCount++;
    else if (isDebug || isOps) plumbingCount++;
    else if (isBuild) tasteCount++;

    const isPushback = PUSHBACK_RE.test(txt);
    const isDefer = p.words <= 6 && !isPushback && DEFER_RE.test(txt.trim());
    if (isPushback) dpPushback++;
    else if (isDefer) dpDefer++;
    if (WTF_WHY_RE.test(txt)) dpWtfWhy++;
    if (ASK_THINK_RE.test(txt)) dpAskThink++;
    if (DECIDE_FOR_ME_RE.test(txt)) dpDecideForMe++;

    let catKey = 'think';
    if (isDebug) catKey = 'debug';
    else if (isLearn) catKey = 'learn';
    else if (isDesign) catKey = 'design';
    else if (isOps) catKey = 'ops';
    else if (isBuild) catKey = 'build';

    if (isP1(p.source)) categoryBuckets[catKey].p1++;
    else categoryBuckets[catKey].p2++;
  }

  const activeSources = platforms.map((p) => p.name as WebSource);
  const heatPlatforms: HeatPlatformRank[] = activeSources
    .map((src) => {
      const h = slotHeat[src];
      const denom = Math.max(1, h.total);
      return {
        rank: 1,
        platform: src,
        annoyedCount: h.annoyed,
        annoyedPct: Number(((h.annoyed / denom) * 100).toFixed(1)),
        praiseCount: h.praise,
        praisePct: Number(((h.praise / denom) * 100).toFixed(1)),
        praiseToHeatRatio: Number((h.praise / Math.max(1, h.annoyed)).toFixed(2)),
        capsCount: h.caps,
        exclCount: h.excl,
        accentColor: PLATFORM_COLORS[src],
      };
    })
    .sort((a, b) => b.annoyedPct - a.annoyedPct)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  let peakHeatHour = peakHourStat.hour;
  let peakHeatRate = -1;
  for (let h = 0; h < 24; h++) {
    if (hourlyHeat[h].total >= 5) {
      const rate = hourlyHeat[h].heated / hourlyHeat[h].total;
      if (rate > peakHeatRate) {
        peakHeatRate = rate;
        peakHeatHour = h;
      }
    }
  }
  const peakHeatPct =
    peakHeatRate >= 0 ? Number((peakHeatRate * 100).toFixed(1)) : heatPlatforms[0]?.annoyedPct ?? 0;

  const praiseKeywords: KeywordCount[] = Array.from(praiseCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({ word, count }));

  const frustrationTriggers: KeywordCount[] = Array.from(frustrationCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Prompt Evolution (Q1 -> Q4)
  const quarters: QuarterEvolution[] = (['Q1', 'Q2', 'Q3', 'Q4'] as const).map((q, idx) => {
    const startMonth = idx * 3 + 1;
    const endMonth = startMonth + 2;
    const qPrompts = allPrompts.filter((p) => {
      const m = Number(p.monthStr.slice(5, 7));
      return m >= startMonth && m <= endMonth;
    });
    const avgW =
      qPrompts.length > 0
        ? Number((qPrompts.reduce((s, p) => s + p.words, 0) / qPrompts.length).toFixed(1))
        : 0;
    const labelRange = ['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec'][idx];
    const note =
      avgW === 0
        ? 'No prompts logged'
        : avgW < 25
        ? 'Crisp, fast questions'
        : avgW < 75
        ? 'Multi-sentence context'
        : 'Deep, structured briefs';

    return {
      quarter: q,
      label: `${labelRange} (${p1Source})`,
      avgWords: avgW,
      prompts: qPrompts.length,
      note,
    };
  });

  const nonZeroQuarters = quarters.filter((q) => q.prompts > 0 && q.avgWords > 0);
  const firstQAvg = nonZeroQuarters[0]?.avgWords ?? 1;
  const lastQAvg = nonZeroQuarters[nonZeroQuarters.length - 1]?.avgWords ?? firstQAvg;
  const growthMultiplier = Number(Math.max(1, lastQAvg / Math.max(1, firstQAvg)).toFixed(1));

  const tasteTotal = Math.max(1, tasteCount + plumbingCount);
  const tasteSharePct = Number(((tasteCount / tasteTotal) * 100).toFixed(1));

  const totalActions = allTurns.length + totalCodeBlocks + plansWritten;
  const autonomyRatio = Number((totalActions / Math.max(1, totalPrompts)).toFixed(1));
  const shipToScratchRatio = Number((shipCount / Math.max(1, scratchCount)).toFixed(1));

  const oneWordApprovals = Array.from(oneWordMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({ word, count }));

  const topOpenerEntry = Array.from(openerCounts.entries()).sort((a, b) => b[1] - a[1])[0] ?? [
    'can you',
    1,
  ];
  const topOpenerPhrase =
    topOpenerEntry[0].charAt(0).toUpperCase() + topOpenerEntry[0].slice(1) + '…';

  const claudePolitePct = Number(((p1Polite / Math.max(1, p1Prompts)) * 100).toFixed(1));
  const codexPolitePct = p2Source
    ? Number(((p2Polite / Math.max(1, p2Prompts)) * 100).toFixed(1))
    : 0;
  const nicerTo =
    p2Source && codexPolitePct > claudePolitePct ? p2Source : p1Source;

  const claudeUrgentPct = Number(((p1Urgent / Math.max(1, p1Prompts)) * 100).toFixed(1));
  const codexUrgentPct = p2Source
    ? Number(((p2Urgent / Math.max(1, p2Prompts)) * 100).toFixed(1))
    : 0;
  const urgencyRatio = Number(
    (
      Math.max(claudeUrgentPct, codexUrgentPct) /
      Math.max(0.1, Math.min(claudeUrgentPct || 0.1, codexUrgentPct || 0.1))
    ).toFixed(1)
  );

  // Wildest Single Day
  let wildestDate = firstPrompt.dateStr;
  let wildestStats = dayCounts.get(wildestDate) ?? {
    count: 1,
    p1: 1,
    p2: 0,
    sessions: new Set<string>(),
  };
  for (const [dateKey, stats] of dayCounts.entries()) {
    if (stats.count > wildestStats.count) {
      wildestDate = dateKey;
      wildestStats = stats;
    }
  }
  const wildestPrompts = allPrompts.filter((p) => p.dateStr === wildestDate);
  const wildestHourCounts = new Array<number>(24).fill(0);
  const wildestThemes = new Map<string, { personal: string; safe: string; count: number }>();
  for (const p of wildestPrompts) {
    wildestHourCounts[p.hour]++;
    const t = wildestThemes.get(p.themeName) ?? {
      personal: p.themeName,
      safe: p.safeThemeName,
      count: 0,
    };
    t.count++;
    wildestThemes.set(p.themeName, t);
  }
  let wildestPeakHour = peakHourStat.hour;
  let wildestPeakMax = -1;
  wildestHourCounts.forEach((c, h) => {
    if (c > wildestPeakMax) {
      wildestPeakMax = c;
      wildestPeakHour = h;
    }
  });
  const wildestTopTheme = Array.from(wildestThemes.values()).sort((a, b) => b.count - a.count)[0] ?? {
    personal: topProjects[0]?.name.personal ?? 'Deep Focus',
    safe: topProjects[0]?.name.safe ?? 'Deep Focus',
  };
  const wildestDateObj = new Date(`${wildestDate}T12:00:00Z`);
  const wildestDayOfWeek = WEEKDAY_FULL[WEEKDAY_SHORT[wildestDateObj.getUTCDay()]] ?? 'Thursday';

  // Archetype & Book
  const isNightOwl = nightOwlPrompts / totalPrompts >= 0.22;
  const isCurious = learningCount / totalPrompts >= 0.18;
  const isBuilder = totalCodeBlocks >= 20 || shipCount > scratchCount;

  const archetypeTitle = isNightOwl
    ? 'The Midnight Architect'
    : isBuilder
    ? 'The Rapid Prototyper'
    : isCurious
    ? 'The Polymath Explorer'
    : 'The Editorial Alchemist';

  const archetypeBadge = `${detectedSources.join(' + ').toUpperCase()} • ${totalSessions.toLocaleString()} THREADS`;

  const ownerPersonal = options.ownerName?.trim() || 'You';
  const ownerSafe = options.safeName?.trim() || 'Creator';

  let p1Deep = 0;
  let p1Quick = 0;
  let p2Deep = 0;
  let p2Quick = 0;
  for (const c of conversations) {
    const isActionOrDeep =
      c.prompts.length >= 6 || c.assistantTurns.some((t) => t.codeBlocks > 0 || t.hasPlan);
    if (isP1(c.source)) {
      if (isActionOrDeep) p1Deep++;
      else p1Quick++;
    } else {
      if (isActionOrDeep) p2Deep++;
      else p2Quick++;
    }
  }
  const rubberDuckSessions = p1Quick + p2Quick;
  const shipyardSessions = p1Deep + p2Deep;
  const rubberDuckPct = Number(((rubberDuckSessions / Math.max(1, totalSessions)) * 100).toFixed(1));
  const shipyardPct = Number(((shipyardSessions / Math.max(1, totalSessions)) * 100).toFixed(1));

  const promptCategories: PromptCategoryStat[] = Object.values(categoryBuckets)
    .map((b) => {
      const count = b.p1 + b.p2;
      return {
        name: b.name,
        count,
        claude: b.p1,
        codex: b.p2,
        sharePct: Number(((count / totalPrompts) * 100).toFixed(1)),
        group: b.group,
        accentColor: b.color,
      };
    })
    .sort((a, b) => b.count - a.count);

  const avgPromptWords = Math.round(totalWords / totalPrompts);

  // Driver vs. Passenger + Turns-to-Answer metrics
  const dpTotal = Math.max(1, dpPushback + dpDefer);
  const driverPct = Math.round((dpPushback / dpTotal) * 100);
  const passengerPct = Math.max(0, 100 - driverPct);
  const pushbackRatio = Number((dpPushback / Math.max(1, dpDefer)).toFixed(1));
  const thinkRatio = Number((dpAskThink / Math.max(1, dpDecideForMe)).toFixed(1));

  const turnCounts = conversations.map((c) => c.prompts.length).sort((a, b) => a - b);
  const medianTurns =
    turnCounts.length > 0 ? turnCounts[Math.floor(turnCounts.length / 2)] : 1;
  const avgTurns = Number(
    (turnCounts.reduce((s, n) => s + n, 0) / Math.max(1, turnCounts.length)).toFixed(1)
  );
  const maxTurns = turnCounts.length > 0 ? turnCounts[turnCounts.length - 1] : 1;
  const quickCount = turnCounts.filter((n) => n <= 2).length;
  const workingCount = turnCounts.filter((n) => n >= 3 && n <= 9).length;
  const quickHitPct = Math.round((quickCount / Math.max(1, turnCounts.length)) * 100);
  const workingPct = Math.round((workingCount / Math.max(1, turnCounts.length)) * 100);
  const deepPct = Math.max(0, 100 - quickHitPct - workingPct);

  const driverPassenger: DriverPassengerData = {
    eyebrow: 'DRIVER VS. PASSENGER',
    headline:
      driverPct >= 60
        ? `You kept your hands on the wheel ${driverPct}% of the time.`
        : `You rode shotgun ${passengerPct}% of the time—and steered ${driverPct}%.`,
    driverPct,
    passengerPct,
    pushbackCount: dpPushback,
    deferCount: dpDefer,
    pushbackRatio,
    wtfWhyCount: dpWtfWhy,
    askThinkCount: dpAskThink,
    decideForMeCount: dpDecideForMe,
    thinkRatio,
    medianTurns,
    avgTurns,
    maxTurns,
    quickHitPct,
    workingPct,
    deepPct,
    verdict:
      driverPct >= 60
        ? `You pushed back ${pushbackRatio}× more than you rubber-stamped, and asked AI to explain or compare ${thinkRatio}× more than "just pick."`
        : `Averaging ${avgTurns} turns per thread with ${dpWtfWhy.toLocaleString()} reality checks across ${totalSessions.toLocaleString()} conversations.`,
  };

  // ChatGPT Work / Claude Cowork Card 07 Build Overview: Recurring Obsessions vs. 1-Day Rabbit Holes
  const deepDive6Count = conversations.filter((c) => c.prompts.length >= 6).length;
  const oneDayRabbitHolesAll = conversations
    .filter((c) => {
      const uniqueDays = new Set(c.prompts.map((p) => p.dateStr));
      return uniqueDays.size === 1 && c.prompts.length >= 3;
    })
    .sort((a, b) => b.prompts.length - a.prompts.length);

  const recurringObsessions: BuildOutcomeItem[] = topThemesList.slice(0, 6).map((t) => ({
    name: { personal: t.personal, safe: t.safe },
    status: 'live',
    note: {
      personal: `${t.sessions} threads · ${t.prompts.toLocaleString()} prompts`,
      safe: `${t.sessions} threads · ${t.prompts.toLocaleString()} prompts`,
    },
  }));

  const rabbitHoleItems: BuildOutcomeItem[] = oneDayRabbitHolesAll.slice(0, 6).map((c, idx) => {
    const shortTitle =
      c.title.length > 22 ? `${c.title.slice(0, 21).trim()}…` : c.title;
    const dateLabel = toDisplayDate(c.prompts[0]?.dateStr ?? '').replace(/, \d{4}$/, '');
    return {
      name: {
        personal: shortTitle === 'Untitled Chat' ? `${c.themeName} #${idx + 1}` : shortTitle,
        safe: `${c.safeThemeName} #${idx + 1}`,
      },
      status: 'rip',
      statusLabel: '1-DAY',
      note: {
        personal: `${c.prompts.length} prompts · ${dateLabel}`,
        safe: `${c.prompts.length} prompts · 1 day only`,
      },
    };
  });

  if (rabbitHoleItems.length === 0) {
    const quickOneOffs = [...conversations]
      .sort((a, b) => a.prompts.length - b.prompts.length)
      .slice(0, 4);
    quickOneOffs.forEach((c, idx) => {
      rabbitHoleItems.push({
        name: {
          personal: c.title.length > 22 ? `${c.title.slice(0, 21).trim()}…` : c.title,
          safe: `${c.safeThemeName} #${idx + 1}`,
        },
        status: 'rip',
        statusLabel: '1-DAY',
        note: {
          personal: `${c.prompts.length} prompts · quick detour`,
          safe: `${c.prompts.length} prompts · quick detour`,
        },
      });
    });
  }

  const subprojectHighlights = topThemesList.slice(0, 3).map((t) => {
    const topTitles = Array.from(t.sampleTitles.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    return {
      group: `${t.safe.toUpperCase()} (${t.sessions} THREADS)`,
      items:
        topTitles.length > 0
          ? topTitles.map(([title, count], idx) => ({
              personal: `${title} (${count} prompts)`,
              safe: `${t.safe} thread #${idx + 1} (${count} prompts)`,
            }))
          : [
              {
                personal: `${t.prompts.toLocaleString()} total prompts across ${t.sessions} threads`,
                safe: `${t.prompts.toLocaleString()} total prompts across ${t.sessions} threads`,
              },
            ],
    };
  });

  const webBuildOverview: BuildOverview = {
    totalCount: totalSessions,
    totalLabel: 'THREADS & WORKSPACES',
    subtitle: `Across recurring work themes, deep dives, plans, and 1-day rabbit holes.`,
    leftBadge: 'Recurring Obsessions',
    rightBadge: '1-Day Rabbit Holes',
    leftReceiptTitle: 'RECURRING OBSESSIONS',
    rightReceiptTitle: '1-DAY RABBIT HOLES',
    footerLeft: 'Receipts → Builds for thread breakdown',
    byTheNumbers: [
      {
        label: 'Total Threads',
        count: totalSessions,
        sublabel: detectedSources.join(' & '),
        accentColor: '#1DB954',
      },
      {
        label: 'Deep Dives',
        count: deepDive6Count,
        sublabel: '6+ turn sessions',
        accentColor: '#A855F7',
      },
      {
        label: 'Plans & Briefs',
        count: plansWritten,
        sublabel: 'Structured outputs',
        accentColor: '#F59E0B',
      },
      {
        label: '1-Day Spikes',
        count: oneDayRabbitHolesAll.length,
        sublabel: 'Intense single-day',
        accentColor: '#F037A5',
      },
    ],
    shipped: recurringObsessions,
    graveyard: rabbitHoleItems,
    subprojectHighlights,
  };

  const dataNotes: string[] = [
    `Parsed 100% locally in your browser from ${detectedSources.join(' & ')} export files.`,
    'Token totals are estimated at ~1.35× word count across user prompts and assistant replies.',
  ];
  if (yearFallbackNote) dataNotes.unshift(yearFallbackNote);

  const heatLeader = heatPlatforms[0];
  const heatRunnerUp = heatPlatforms[1];

  const data: WrappedData = {
    meta: {
      year: displayYear,
      generatedAt: new Date().toISOString(),
      dateRange: {
        start: firstPrompt.dateStr,
        end: lastPrompt.dateStr,
      },
      ownerName: { personal: ownerPersonal, safe: ownerSafe },
      platforms,
      dataNotes,
    },
    card01_intro: {
      year: displayYear,
      eyebrow: `${displayYear} AI WRAPPED`,
      headline:
        hasTwoPlatforms
          ? 'Two AIs. One nonstop year of thinking out loud.'
          : `A whole year of thinking out loud with ${p1Source}.`,
      subline: `${totalPrompts.toLocaleString()} prompts across ${detectedSources.join(' & ')} · ${formatTokensCompact(totalTokens)} est. tokens.`,
    },
    card02_firstPrompt: {
      date: firstPrompt.dateStr,
      displayDate: toDisplayDate(firstPrompt.dateStr),
      time: formatTimeOfDay(firstPrompt.timestampMs),
      platform: firstPrompt.source,
      project: { personal: firstPrompt.conversationTitle, safe: firstPrompt.safeThemeName },
      theme: {
        personal:
          firstPrompt.text.slice(0, 96).replace(/\s+/g, ' ') +
          (firstPrompt.text.length > 96 ? '…' : ''),
        safe: `${firstPrompt.themeName} session kickoff`,
      },
      footnote: `First conversation of ${displayYear}, logged on ${firstPrompt.source}.`,
    },
    card03_scale: {
      totalTokens,
      totalTokensFormatted: formatTokensCompact(totalTokens),
      claudeTokensFormatted: formatTokensCompact(p1Tokens),
      codexTokensFormatted: formatTokensCompact(p2Tokens),
      totalPrompts,
      claudePrompts: p1Prompts,
      codexPrompts: p2Prompts,
      totalSessions,
      totalWords,
      novelsEquivalent,
      activeDays,
      estimatedHours,
      codexTurnHours,
    },
    card04_streak: {
      longestStreakDays,
      streakStart,
      streakEnd,
      isStillActive,
      activeDaysTotal: activeDays,
      totalDaysElapsed,
      dailyActivity,
    },
    card05_quiz: {
      eyebrow: 'QUICK PULSE CHECK',
      question: 'Which model did you reach for the most?',
      options: quizOptions,
      winnerHeadline: `${winnerModel.displayName} led the pack.`,
      winnerBody: `${winnerModel.turns.toLocaleString()} assistant replies (${winnerModel.sharePct}% of your AI turns) on ${winnerModel.platform}.`,
    },
    card06_topModels: {
      eyebrow: 'YOUR HEAVY ROTATION',
      headline: `The ${topModels.length === 1 ? 'model' : 'models'} that powered your year.`,
      models: topModels,
    },
    card07_platformSprint: {
      eyebrow: 'THE 12-MONTH ARC',
      headline: hasTwoPlatforms
        ? `${p1Source} led overall across ${peakMonthObj?.total.toLocaleString() ?? totalPrompts}-prompt peaks.`
        : `${p1Source} carried every chapter of ${displayYear}.`,
      plotTwistTitle: peakMonthObj
        ? `${peakMonthObj.label} Was Peak Velocity`
        : 'Steady All-Year Pace',
      plotTwistSubtitle: peakMonthObj
        ? `${peakMonthObj.total.toLocaleString()} prompts in ${peakMonthObj.label} alone across ${detectedSources.join(' & ')}.`
        : 'Consistent curiosity month after month.',
      months: sprintMonths,
    },
    card08_topProjects: {
      eyebrow: 'OBSESSIONS VS. RABBIT HOLES',
      headline: `Your top ${topProjects.length} themes of ${displayYear}.`,
      projects: topProjects,
      buildOverview: webBuildOverview,
    },
    card09_agentArmy: {
      eyebrow: 'CONVERSATION DEPTH',
      headline: `You ran ${totalSessions.toLocaleString()} threads, ${deepDiveThreads.toLocaleString()} deep dives, and ${allTurns.length.toLocaleString()} AI replies.`,
      shellCommands: totalCodeBlocks,
      fileEdits: deepDiveThreads,
      mcpCalls: questionPrompts,
      contextCompactions: conversations.filter((c) => c.prompts.length >= 20).length,
      customSkills: themeAgg.size,
      plansWritten,
      subagentsDispatched: allTurns.length,
      claudeSubagents: allTurns.filter((t) => isP1(t.source)).length,
      codexSubagents: allTurns.filter((t) => !isP1(t.source)).length,
      guardianChecks: conversations.filter((c) => c.prompts.length >= 3).length,
      webSearches: searchMentionTurns,
      imagesGenerated: imageMentionTurns,
      celebritySquad,
    },
    card10_peakHours: {
      eyebrow: 'YOUR CREATIVE CLOCK',
      headline: `Peak momentum hit at ${peakHourStat.label} (${peakHourStat.count.toLocaleString()} prompts).`,
      hourlyPrompts: hourBuckets,
      peakHour: peakHourStat.hour,
      peakHourLabel: peakHourStat.label,
      peakHourCount: peakHourStat.count,
      morningPeakLabel: morningPeak.label,
      secondWindLabel: secondWind.label,
      nightOwlPrompts,
      weekdays,
      busiestWeekday: WEEKDAY_FULL[busiestWd.day] ?? busiestWd.day,
      quietestWeekday: WEEKDAY_FULL[quietestWd.day] ?? quietestWd.day,
      busiestMultiplier,
      listeningPlace,
    },
    card11_quirks: {
      eyebrow: 'PROMPT FINGERPRINT',
      headline: `How you actually talk to ${detectedSources.join(' & ')}.`,
      topOpener: {
        phrase: topOpenerPhrase,
        count: topOpenerEntry[1],
        detail: `Opened ${topOpenerEntry[1].toLocaleString()} prompts with this exact phrasing.`,
      },
      voiceDna: {
        cloudCodeCount: voiceMentions,
        realtimeSessions: 0,
        realtimeSegments: 0,
        umUhCount,
        headline:
          umUhCount > 5
            ? `Spotted ${umUhCount} conversational "um/uh" markers — thinking straight into the mic.`
            : `Averaged ${avgPromptWords} words per prompt with crisp keyboard precision.`,
      },
      pivotIndex: {
        pivotCount,
        pivotPct: Number(((pivotCount / totalPrompts) * 100).toFixed(1)),
        urgencyRatio,
        claudeUrgentPct,
        codexUrgentPct,
      },
      politeness: {
        politeCount,
        claudePolitePct,
        codexPolitePct,
        nicerTo,
      },
      longestPromptWords,
      avgPromptWords,
    },
    card12_wildestDay: {
      eyebrow: 'YOUR SINGLE WILDEST DAY',
      date: wildestDate,
      displayDate: toDisplayDate(wildestDate),
      dayOfWeek: wildestDayOfWeek,
      totalPrompts: wildestStats.count,
      claudePrompts: wildestStats.p1,
      codexPrompts: wildestStats.p2,
      sessions: wildestStats.sessions.size,
      headline: {
        personal: `${wildestStats.count} prompts on ${toDisplayDate(wildestDate)}`,
        safe: `${wildestStats.count}-Prompt Marathon Day`,
      },
      subheadline: {
        personal: `Spanning ${wildestStats.sessions.size} threads with ${wildestTopTheme.personal} leading the charge.`,
        safe: `Spanning ${wildestStats.sessions.size} parallel threads in one ${wildestDayOfWeek}.`,
      },
      topProject: {
        personal: wildestTopTheme.personal,
        safe: wildestTopTheme.safe,
      },
      peakHourLabel: formatHourLabel(wildestPeakHour),
    },
    card13_archetypeBook: {
      archetype: {
        eyebrow: `YOUR ${displayYear} AI ARCHETYPE`,
        title: archetypeTitle,
        badge: archetypeBadge,
        description: `Across ${totalSessions.toLocaleString()} conversations and ${formatTokensCompact(totalTokens)} estimated tokens, you used ${detectedSources.join(' & ')} as an extension of your own thinking.`,
        receipts: [
          `${longestStreakDays}-day longest active streak`,
          `${peakHourStat.label} peak creative hour`,
          `${topProjects[0]?.name.safe ?? 'General'} was your #1 focus`,
        ],
      },
      book: {
        title: {
          personal: `${ownerPersonal}'s ${displayYear} Prompt Almanac`,
          safe: `The ${displayYear} Prompt Almanac`,
        },
        subtitle: {
          personal: `${totalPrompts.toLocaleString()} Questions, Drafts & Midnight Breakthroughs`,
          safe: `${totalPrompts.toLocaleString()} Prompts Across ${detectedSources.join(' & ')}`,
        },
        authorLine: {
          personal: `${ownerPersonal} • ${displayYear} Edition`,
          safe: `${ownerSafe} • ${displayYear} Edition`,
        },
        spineTag: `VOL. ${displayYear}`,
        blurb: {
          personal: `From ${toDisplayDate(firstPrompt.dateStr)} to ${toDisplayDate(lastPrompt.dateStr)}, this edition captures ${totalWords.toLocaleString()} words of curiosity, building, and late-night breakthroughs.`,
          safe: `A ${totalWords.toLocaleString()}-word chronicle of exploration, problem-solving, and creative craft across ${activeDays} active days.`,
        },
        chapterTitles: {
          personal: [
            `Ch. 1 — ${toDisplayDate(firstPrompt.dateStr)} & the First Spark`,
            `Ch. 2 — ${topProjects[0]?.name.personal ?? 'Deep Work'} Obsessions`,
            `Ch. 3 — ${peakHourStat.label} Flow State`,
            `Ch. 4 — ${wildestStats.count} Prompts on ${wildestDate}`,
          ],
          safe: [
            `Ch. 1 — Opening the ${displayYear} Archive`,
            `Ch. 2 — ${topProjects[0]?.name.safe ?? 'Core Focus'}`,
            `Ch. 3 — ${peakHourStat.label} Peak Momentum`,
            `Ch. 4 — The ${wildestStats.count}-Prompt Sprint`,
          ],
        },
      },
    },
    card14_summary: {
      topPlatform: p1Source,
      topModel: winnerModel.displayName,
      totalTokensFormatted: formatTokensCompact(totalTokens),
      totalPromptsFormatted: totalPrompts.toLocaleString(),
      totalWordsFormatted:
        totalWords >= 1000 ? `${(totalWords / 1000).toFixed(1)}K` : `${totalWords}`,
      streakLabel: `${longestStreakDays} ${longestStreakDays === 1 ? 'Day' : 'Days'}`,
      archetypeTitle,
      peakHourLabel: peakHourStat.label,
      topProjects: {
        personal: topProjects.map((p) => p.name.personal),
        safe: topProjects.map((p) => p.name.safe),
      },
      monthlyReceipts,
    },
    card_heatIndex: {
      eyebrow: 'THE HEAT INDEX',
      headline:
        heatLeader && heatRunnerUp
          ? `${heatLeader.platform} caught more heat (${heatLeader.annoyedPct}% vs. ${heatRunnerUp.annoyedPct}%).`
          : `${p1Source} saw ${heatLeader?.praiseCount ?? 0} praise moments vs. ${heatLeader?.annoyedCount ?? 0} heated turns.`,
      winnerCallout: heatLeader
        ? `${heatLeader.platform} logged a ${heatLeader.praiseToHeatRatio}× praise-to-heat ratio across ${totalPrompts.toLocaleString()} prompts.`
        : 'Calm and collected all year.',
      peakHeatHourLabel: formatHourLabel(peakHeatHour),
      peakHeatNote: `${formatHourLabel(peakHeatHour)} hit a ${peakHeatPct}% heat rate across your sessions.`,
      exclSplitHeadline:
        heatLeader && heatRunnerUp
          ? `${heatLeader.exclCount} exclamation marks on ${heatLeader.platform} vs. ${heatRunnerUp.exclCount} on ${heatRunnerUp.platform}.`
          : `${heatLeader?.exclCount ?? 0} total exclamation marks across ${p1Source}.`,
      platforms: heatPlatforms,
      praiseQuotes: praiseKeywords.slice(0, 6),
      frustrationQuotes: frustrationTriggers.slice(0, 6),
    },
    card_promptEvolution: {
      eyebrow: 'PROMPT EVOLUTION',
      headline:
        growthMultiplier > 1.2
          ? `Your prompts grew ${growthMultiplier}× deeper across the year.`
          : `Consistent prompt craft averaging ${avgPromptWords} words per turn.`,
      growthMultiplier,
      voiceNote:
        umUhCount > 0
          ? `Detected ${umUhCount} conversational fillers ("um"/"uh") suggesting voice dictation mixed with typing.`
          : `Measured across ${totalPrompts.toLocaleString()} human prompts from Q1 through Q4.`,
      quarters,
      tasteCount,
      plumbingCount,
      tasteSharePct,
      learningCount,
      learningHeadline: `${learningCount.toLocaleString()} prompts asked "why" or "how" — balancing shipping with curiosity.`,
    },
    card_vibeCoderFlex: {
      eyebrow: 'LEVERAGE & VELOCITY',
      headline: `Every prompt unlocked ${autonomyRatio}× downstream replies, code blocks & plans.`,
      autonomyRatio,
      totalActions,
      totalPrompts,
      autonomySubline: `${allTurns.length.toLocaleString()} AI replies, ${totalCodeBlocks.toLocaleString()} code blocks & ${plansWritten.toLocaleString()} structured plans from ${totalPrompts.toLocaleString()} prompts.`,
      shipCount,
      scratchCount,
      shipToScratchRatio,
      oneWordApprovals,
    },
    card_driverPassenger: driverPassenger,
    extraReceipts: {
      rubberDuckVsShipyard: {
        rubberDuckSessions,
        rubberDuckPct,
        shipyardSessions,
        shipyardPct,
        claudeRubberDuck: p1Quick,
        claudeShipyard: p1Deep,
        codexRubberDuck: p2Quick,
        codexShipyard: p2Deep,
        tagline: `${shipyardSessions.toLocaleString()} deep-dive & build threads vs. ${rubberDuckSessions.toLocaleString()} quick-chat explorations.`,
      },
      frustrationTriggers,
      praiseKeywords,
      promptCategories,
    },
  };

  return { data, detectedSources, parsedPrompts: totalPrompts };
}

// ---------------------------------------------------------------------------
// Public Entrypoint
// ---------------------------------------------------------------------------

export async function parseExportFiles(
  files: File[],
  options: ParseOptions = {}
): Promise<ParseSummary> {
  if (!files || files.length === 0) {
    throw new Error('Please drop at least one ChatGPT or Claude.ai export (.zip or conversations.json).');
  }

  const rawKeywords = options.excludeKeywords ?? DEFAULT_EXCLUDE_KEYWORDS;
  const excludePatterns = rawKeywords
    .map((k) => k.trim())
    .filter(Boolean)
    .map((k) => new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));

  const jsonPayloads: unknown[] = [];

  for (const file of files) {
    const lowerName = file.name.toLowerCase();
    if (
      lowerName.endsWith('.zip') ||
      file.type === 'application/zip' ||
      file.type === 'application/x-zip-compressed'
    ) {
      const buffer = await file.arrayBuffer();
      const extracted = await extractConversationJsonsFromZip(buffer);
      if (extracted.length === 0) {
        throw new Error(
          `No conversations*.json file found inside "${file.name}". Make sure it is a ChatGPT or Claude.ai data export zip.`
        );
      }
      jsonPayloads.push(...extracted);
    } else if (lowerName.endsWith('.json') || file.type === 'application/json') {
      const text = await file.text();
      try {
        jsonPayloads.push(JSON.parse(text));
      } catch {
        throw new Error(`Could not parse "${file.name}" as valid JSON.`);
      }
    } else {
      throw new Error(
        `Unsupported file "${file.name}". Please upload a .zip export or conversations.json file.`
      );
    }
  }

  const counters = { skipped: 0 };
  const allConversations: ParsedConversation[] = [];

  for (const payload of jsonPayloads) {
    const parsed = parseRawConversations(payload, excludePatterns, counters);
    allConversations.push(...parsed);
  }

  if (allConversations.length === 0) {
    throw new Error(
      'No ChatGPT or Claude.ai conversations were recognized in the uploaded file(s).'
    );
  }

  const { data, detectedSources, parsedPrompts } = buildWrappedData(allConversations, options);

  return {
    data,
    detectedSources,
    skippedConversations: counters.skipped,
    parsedPrompts,
  };
}

export default parseExportFiles;
