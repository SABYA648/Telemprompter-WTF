import type { VoiceMode } from './types';

export const ANALYTICS_EVENTS = [
  'started_teleprompter',
  'paused_teleprompter',
  'resumed_teleprompter',
  'finished_teleprompter',
  'left_teleprompter_early',
  'restarted_teleprompter',
  'opened_appearance_panel',
  'opened_shortcuts_panel',
  'entered_fullscreen',
  'exited_fullscreen',
  'enabled_smart_pace',
  'smart_pace_microphone_blocked',
  'smart_pace_unavailable',
  'opened_voice_tracking_panel',
  'chose_manual_scrolling',
  'started_voice_model_download',
  'finished_voice_model_download',
  'failed_voice_model_download',
  'enabled_private_precision',
  'private_precision_fell_back',
  'removed_voice_model',
  'started_recording',
  'finished_recording',
  'saved_recording',
  'discarded_recording',
  'recording_start_failed',
  'opened_recording_panel',
  'opened_picture_in_picture',
  'imported_plain_text_script',
  'cleared_script',
  'cleared_local_data',
  'changed_presenter_setting',
  'pace_cue_shown',
  'shared_teleprompter_link',
  'clicked_open_teleprompter',
  'allowed_usage_analytics',
  'declined_usage_analytics',
  'used_speed_calculator',
  'used_speaking_time_tool',
] as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];
export type SafeAnalyticsProperties = Record<string, string | number | boolean>;

export const VOICE_MODE_PARAMS = ['manual', 'smart_pace', 'private_precision'] as const;
export const SCRIPT_SIZE_BUCKETS = [
  '1_100',
  '101_300',
  '301_750',
  '751_1500',
  '1501_plus',
] as const;
export const ENTRY_CONTEXTS = ['new_script', 'restored_script'] as const;
export const PROGRESS_BUCKETS = ['0_25', '25_50', '50_75', '75_95', '95_100'] as const;
export const DURATION_BUCKETS = ['under_1m', '1_5m', '5_15m', '15m_plus'] as const;
export const SCRIPT_KINDS = ['plain', 'production'] as const;
export const CONTROL_SOURCES = ['button', 'keyboard'] as const;
export const CALCULATOR_MODES = ['find_pace', 'find_time'] as const;
export const RECORDING_FAIL_REASONS = ['permission_blocked', 'unavailable'] as const;
export const PRECISION_MODEL_IDS = ['whisper-tiny-v1'] as const;
export const FALLBACK_REASONS = [
  'alignment_low',
  'runtime_error',
  'unsupported',
  'memory',
  'user_switch',
] as const;
export const RECORDING_TYPES = ['screen', 'camera'] as const;
export const PIP_MODES = ['document', 'video', 'popout'] as const;
export const SHARE_METHODS = ['native', 'clipboard'] as const;
export const IMPORT_SOURCE_TYPES = ['txt'] as const;
export const CUE_KINDS = ['push', 'ease'] as const;
export const SETTING_NAMES = [
  'fontSize',
  'lineHeight',
  'textWidth',
  'alignment',
  'baseScrollSpeed',
  'mirror',
  'verticalFlip',
  'focusLine',
  'focusPosition',
  'speakingWpm',
  'voiceMode',
  'targetDurationSeconds',
  'paceCues',
] as const;
export const PAGE_TYPES = [
  'guide',
  'tool',
  'feature',
  'listing',
  'about',
  'privacy',
  'not_found',
  'voice_docs',
] as const;
export const CONTENT_CLUSTERS = [
  'youtube',
  'recording',
  'presentation',
  'zoom',
  'voice_tracking',
  'speed',
  'speaking_time',
  'getting_started',
  'features',
  'privacy',
] as const;
export const CTA_LOCATIONS = ['inline', 'end', 'header', 'callout'] as const;
// True first-use transfer of Private Precision (12 model files plus the ONNX runtime WASM and loader, all in the managed download)
// expressed as a decimal MB bucket, keeping the event low cardinality.
export const MODEL_SIZE_BUCKETS = ['65_70_mb'] as const;

export type VoiceModeParam = (typeof VOICE_MODE_PARAMS)[number];
export type ScriptSizeBucket = (typeof SCRIPT_SIZE_BUCKETS)[number];
export type EntryContext = (typeof ENTRY_CONTEXTS)[number];
export type ProgressBucket = (typeof PROGRESS_BUCKETS)[number];
export type DurationBucket = (typeof DURATION_BUCKETS)[number];
export type ScriptKind = (typeof SCRIPT_KINDS)[number];
export type ControlSource = (typeof CONTROL_SOURCES)[number];
export type CalculatorMode = (typeof CALCULATOR_MODES)[number];
export type RecordingFailReason = (typeof RECORDING_FAIL_REASONS)[number];
export type PrecisionModelId = (typeof PRECISION_MODEL_IDS)[number];
export type ModelSizeBucket = (typeof MODEL_SIZE_BUCKETS)[number];
export type FallbackReason = (typeof FALLBACK_REASONS)[number];
export type RecordingType = (typeof RECORDING_TYPES)[number];
export type PipMode = (typeof PIP_MODES)[number];
export type ShareMethod = (typeof SHARE_METHODS)[number];
export type ImportSourceType = (typeof IMPORT_SOURCE_TYPES)[number];
export type SettingName = (typeof SETTING_NAMES)[number];
export type CueKind = (typeof CUE_KINDS)[number];
export type PageType = (typeof PAGE_TYPES)[number];
export type ContentCluster = (typeof CONTENT_CLUSTERS)[number];
export type CtaLocation = (typeof CTA_LOCATIONS)[number];

export const PRIVATE_PRECISION_SIZE_BUCKET: ModelSizeBucket = '65_70_mb';

export interface AnalyticsEventProperties {
  started_teleprompter: {
    voice_mode: VoiceModeParam;
    script_size_bucket: ScriptSizeBucket;
    entry_context: EntryContext;
    script_kind: ScriptKind;
  };
  paused_teleprompter: { control_source: ControlSource };
  resumed_teleprompter: { control_source: ControlSource };
  finished_teleprompter: Record<string, never>;
  left_teleprompter_early: {
    progress_bucket: ProgressBucket;
    duration_bucket: DurationBucket;
    voice_mode: VoiceModeParam;
  };
  restarted_teleprompter: { control_source: ControlSource };
  opened_appearance_panel: Record<string, never>;
  opened_shortcuts_panel: Record<string, never>;
  entered_fullscreen: Record<string, never>;
  exited_fullscreen: Record<string, never>;
  enabled_smart_pace: Record<string, never>;
  smart_pace_microphone_blocked: Record<string, never>;
  smart_pace_unavailable: Record<string, never>;
  opened_voice_tracking_panel: Record<string, never>;
  chose_manual_scrolling: Record<string, never>;
  started_voice_model_download: { model_id: PrecisionModelId };
  finished_voice_model_download: {
    model_id: PrecisionModelId;
    size_bucket: ModelSizeBucket;
  };
  failed_voice_model_download: Record<string, never>;
  enabled_private_precision: Record<string, never>;
  private_precision_fell_back: { reason: FallbackReason };
  removed_voice_model: Record<string, never>;
  started_recording: { recording_type: RecordingType; microphone_included: boolean };
  finished_recording: { recording_type: RecordingType; duration_bucket: DurationBucket };
  saved_recording: { recording_type: RecordingType };
  discarded_recording: { recording_type: RecordingType };
  recording_start_failed: { reason: RecordingFailReason };
  opened_recording_panel: Record<string, never>;
  opened_picture_in_picture: { pip_mode: PipMode };
  imported_plain_text_script: { source_type: ImportSourceType };
  cleared_script: Record<string, never>;
  cleared_local_data: Record<string, never>;
  changed_presenter_setting: { setting: SettingName };
  pace_cue_shown: { cue: CueKind };
  shared_teleprompter_link: { method: ShareMethod };
  clicked_open_teleprompter: {
    page_type: PageType;
    content_cluster?: ContentCluster;
    cta_location: CtaLocation;
  };
  allowed_usage_analytics: Record<string, never>;
  declined_usage_analytics: Record<string, never>;
  used_speed_calculator: { calculator_mode: CalculatorMode };
  used_speaking_time_tool: Record<string, never>;
}

export function scriptSizeBucket(wordCount: number): ScriptSizeBucket {
  if (wordCount <= 100) return '1_100';
  if (wordCount <= 300) return '101_300';
  if (wordCount <= 750) return '301_750';
  if (wordCount <= 1500) return '751_1500';
  return '1501_plus';
}

export function progressBucket(fraction: number): ProgressBucket {
  const value = Math.min(1, Math.max(0, Number.isFinite(fraction) ? fraction : 0));
  if (value < 0.25) return '0_25';
  if (value < 0.5) return '25_50';
  if (value < 0.75) return '50_75';
  if (value < 0.95) return '75_95';
  return '95_100';
}

export function durationBucket(seconds: number): DurationBucket {
  const value = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  if (value < 60) return 'under_1m';
  if (value < 300) return '1_5m';
  if (value < 900) return '5_15m';
  return '15m_plus';
}

export function voiceModeParam(mode: VoiceMode): VoiceModeParam {
  if (mode === 'smart') return 'smart_pace';
  if (mode === 'precision') return 'private_precision';
  return 'manual';
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    umami?: { track: (event: string, data?: Record<string, unknown>) => void };
  }
}

export function isAllowedAnalyticsEvent(value: string): value is AnalyticsEvent {
  return (ANALYTICS_EVENTS as readonly string[]).includes(value);
}

type PropertyRule = readonly string[] | 'boolean';

const EVENT_PROPERTY_SCHEMA: Record<AnalyticsEvent, Record<string, PropertyRule>> = {
  started_teleprompter: {
    voice_mode: VOICE_MODE_PARAMS,
    script_size_bucket: SCRIPT_SIZE_BUCKETS,
    entry_context: ENTRY_CONTEXTS,
    script_kind: SCRIPT_KINDS,
  },
  paused_teleprompter: { control_source: CONTROL_SOURCES },
  resumed_teleprompter: { control_source: CONTROL_SOURCES },
  finished_teleprompter: {},
  left_teleprompter_early: {
    progress_bucket: PROGRESS_BUCKETS,
    duration_bucket: DURATION_BUCKETS,
    voice_mode: VOICE_MODE_PARAMS,
  },
  restarted_teleprompter: { control_source: CONTROL_SOURCES },
  opened_appearance_panel: {},
  opened_shortcuts_panel: {},
  entered_fullscreen: {},
  exited_fullscreen: {},
  enabled_smart_pace: {},
  smart_pace_microphone_blocked: {},
  smart_pace_unavailable: {},
  opened_voice_tracking_panel: {},
  chose_manual_scrolling: {},
  started_voice_model_download: { model_id: PRECISION_MODEL_IDS },
  finished_voice_model_download: {
    model_id: PRECISION_MODEL_IDS,
    size_bucket: MODEL_SIZE_BUCKETS,
  },
  failed_voice_model_download: {},
  enabled_private_precision: {},
  private_precision_fell_back: { reason: FALLBACK_REASONS },
  removed_voice_model: {},
  started_recording: { recording_type: RECORDING_TYPES, microphone_included: 'boolean' },
  finished_recording: { recording_type: RECORDING_TYPES, duration_bucket: DURATION_BUCKETS },
  saved_recording: { recording_type: RECORDING_TYPES },
  discarded_recording: { recording_type: RECORDING_TYPES },
  recording_start_failed: { reason: RECORDING_FAIL_REASONS },
  opened_recording_panel: {},
  opened_picture_in_picture: { pip_mode: PIP_MODES },
  imported_plain_text_script: { source_type: IMPORT_SOURCE_TYPES },
  cleared_script: {},
  cleared_local_data: {},
  changed_presenter_setting: { setting: SETTING_NAMES },
  pace_cue_shown: { cue: CUE_KINDS },
  shared_teleprompter_link: { method: SHARE_METHODS },
  clicked_open_teleprompter: {
    page_type: PAGE_TYPES,
    content_cluster: CONTENT_CLUSTERS,
    cta_location: CTA_LOCATIONS,
  },
  allowed_usage_analytics: {},
  declined_usage_analytics: {},
  used_speed_calculator: { calculator_mode: CALCULATOR_MODES },
  used_speaking_time_tool: {},
};

export function validateEventProperties(
  event: AnalyticsEvent,
  properties: SafeAnalyticsProperties,
): SafeAnalyticsProperties {
  const schema = EVENT_PROPERTY_SCHEMA[event];
  return Object.fromEntries(
    Object.entries(properties).filter(([key, value]) => {
      const rule = schema[key];
      if (!rule) return false;
      if (rule === 'boolean') return typeof value === 'boolean';
      return typeof value === 'string' && rule.includes(value);
    }),
  );
}

const PROHIBITED_PROPERTY_PATTERN =
  /(script|transcript|recognition|voice|audio|filename|file_name|microphone|clipboard|screen_title|error_message|content|text)/i;

// These taxonomy keys trip the content-word pattern above by name only. Their values are
// constrained to fixed enums or booleans by EVENT_PROPERTY_SCHEMA, so they cannot carry
// user content.
const SAFE_TAXONOMY_KEYS = new Set([
  'voice_mode',
  'script_size_bucket',
  'script_kind',
  'microphone_included',
  'content_cluster',
  'entry_context',
  'control_source',
  'calculator_mode',
]);

export function filterSafeProperties(properties: SafeAnalyticsProperties): SafeAnalyticsProperties {
  return Object.fromEntries(
    Object.entries(properties).filter(
      ([key, value]) =>
        /^[a-z][a-z0-9_]{0,39}$/.test(key) &&
        (!PROHIBITED_PROPERTY_PATTERN.test(key) || SAFE_TAXONOMY_KEYS.has(key)) &&
        (typeof value === 'boolean' ||
          (typeof value === 'number' && Number.isFinite(value)) ||
          (typeof value === 'string' && value.length <= 40 && !/[\s]{3,}/.test(value))),
    ),
  );
}

function clearGaCookies(): void {
  if (typeof document === 'undefined') return;
  const names = document.cookie
    .split(';')
    .map((entry) => entry.trim().split('=')[0] ?? '')
    .filter((name) => name === '_ga' || name.startsWith('_ga_'));
  if (!names.length) return;
  const hostname = typeof location === 'undefined' ? '' : location.hostname;
  const domains = hostname ? ['', `domain=${hostname}`, `domain=.${hostname}`] : [''];
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; ${domain}` : ''}`;
    }
  }
}

const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const UMAMI_WEBSITE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DEFAULT_UMAMI_SCRIPT_SRC = 'https://analytics.sabya.pm/script.js';

export function parseGaMeasurementId(value = ''): string {
  return GA_MEASUREMENT_ID_PATTERN.test(value) ? value : '';
}

export function parseUmamiWebsiteId(value = ''): string {
  return UMAMI_WEBSITE_ID_PATTERN.test(value) ? value.toLowerCase() : '';
}

export function parseUmamiScriptSrc(value = ''): string {
  if (!value) return DEFAULT_UMAMI_SCRIPT_SRC;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return '';
    if (url.hostname !== 'analytics.sabya.pm') return '';
    if (url.pathname !== '/script.js') return '';
    if (url.search || url.hash) return '';
    return url.toString();
  } catch {
    return '';
  }
}

export class Analytics {
  private readonly measurementId: string;
  private readonly umamiWebsiteId: string;
  private readonly umamiScriptSrc: string;
  private enabled = false;
  private loaded = false;
  private pendingUmami: Array<{ event: AnalyticsEvent; properties: SafeAnalyticsProperties }> = [];

  constructor(measurementId = '', umamiWebsiteId = '', umamiScriptSrc = DEFAULT_UMAMI_SCRIPT_SRC) {
    this.measurementId = parseGaMeasurementId(measurementId);
    this.umamiWebsiteId = parseUmamiWebsiteId(umamiWebsiteId);
    this.umamiScriptSrc = this.umamiWebsiteId ? parseUmamiScriptSrc(umamiScriptSrc) : '';
  }

  get available(): boolean {
    return Boolean(this.measurementId || (this.umamiWebsiteId && this.umamiScriptSrc));
  }

  get isEnabled(): boolean {
    return this.enabled;
  }

  allow(): void {
    if (!this.available) return;
    this.enabled = true;
    this.load();
  }

  deny(): void {
    this.enabled = false;
    this.pendingUmami = [];
    clearGaCookies();
    if (this.loaded && typeof document !== 'undefined') {
      window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
      document
        .querySelectorAll('script[data-teleprompter-analytics]')
        .forEach((script) => script.remove());
      delete window.gtag;
      delete window.dataLayer;
      delete window.umami;
      this.loaded = false;
    }
  }

  track<E extends AnalyticsEvent>(event: E, properties?: AnalyticsEventProperties[E]): void {
    if (!this.enabled || !this.loaded || !isAllowedAnalyticsEvent(event)) return;
    const safe = filterSafeProperties(
      validateEventProperties(event, (properties ?? {}) as SafeAnalyticsProperties),
    );
    window.gtag?.('event', event, safe);
    this.sendUmami(event, safe);
  }

  private sendUmami(event: AnalyticsEvent, properties: SafeAnalyticsProperties): void {
    if (!this.umamiWebsiteId) return;
    if (typeof window.umami?.track === 'function') {
      window.umami.track(event, properties);
      return;
    }
    this.pendingUmami.push({ event, properties });
  }

  private flushUmami(): void {
    const queued = this.pendingUmami;
    this.pendingUmami = [];
    for (const item of queued) this.sendUmami(item.event, item.properties);
  }

  private load(): void {
    if (this.loaded || typeof document === 'undefined') return;
    if (this.measurementId) this.loadGa();
    if (this.umamiWebsiteId && this.umamiScriptSrc) this.loadUmami();
    this.loaded = Boolean(this.measurementId || this.umamiWebsiteId);
  }

  private loadGa(): void {
    window.dataLayer = window.dataLayer ?? [];
    // GA4's gtag.js only replays queued commands that were pushed as the Arguments
    // object (Google's official snippet). Rest-parameter Arrays are ignored, so no
    // collect hits are ever sent.
    window.gtag = function gtag() {
      window.dataLayer?.push(arguments);
    };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', this.measurementId, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(this.measurementId)}`;
    script.dataset.teleprompterAnalytics = 'ga';
    document.head.append(script);
  }

  private loadUmami(): void {
    if (document.querySelector('script[data-teleprompter-analytics="umami"]')) return;
    const script = document.createElement('script');
    script.defer = true;
    script.src = this.umamiScriptSrc;
    script.dataset.websiteId = this.umamiWebsiteId;
    script.dataset.teleprompterAnalytics = 'umami';
    script.addEventListener('load', () => this.flushUmami());
    document.head.append(script);
  }
}

export const analytics = new Analytics(
  import.meta.env.PUBLIC_GA_MEASUREMENT_ID ?? '',
  'c5952a2b-b192-46fe-8a3d-04ad673ffd6d',
  'https://analytics.sabya.pm/script.js',
);

export function isPageType(value: string | undefined): value is PageType {
  return Boolean(value && (PAGE_TYPES as readonly string[]).includes(value));
}

export function isCtaLocation(value: string | undefined): value is CtaLocation {
  return Boolean(value && (CTA_LOCATIONS as readonly string[]).includes(value));
}

export function isContentCluster(value: string | undefined): value is ContentCluster {
  return Boolean(value && (CONTENT_CLUSTERS as readonly string[]).includes(value));
}

/** Bind conversion CTAs marked with data-analytics-cta across static pages. */
export function bindOpenTeleprompterCtas(): void {
  if (typeof document === 'undefined') return;
  document.querySelectorAll<HTMLElement>('[data-analytics-cta]').forEach((element) => {
    element.addEventListener('click', () => {
      const pageType = element.dataset.pageType;
      const location = element.dataset.analyticsCta;
      const cluster = element.dataset.contentCluster;
      if (!isPageType(pageType) || !isCtaLocation(location)) return;
      analytics.track('clicked_open_teleprompter', {
        page_type: pageType,
        cta_location: location,
        ...(isContentCluster(cluster) ? { content_cluster: cluster } : {}),
      });
    });
  });
}
