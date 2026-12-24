import {
  BOOKING_WINDOW_DAYS,
  type BookingDraftData,
  type ChatMessage,
  type OpeningHours,
  type Service,
  type Slot,
} from '@careslot/shared';
import { extractBooking, type Extraction } from '../../ai/booking-extractor';
import type { LlmProvider } from '../../ai/llm-provider';
import {
  addDays,
  clinicNow,
  dayLabel,
  daysBetween,
  describeHours,
  formatClock,
  formatTimeLabel,
  nextOpenDays,
  weekdayOf,
} from '../../lib/clinic-time';
import { logger } from '../../lib/logger';
import type { SessionClaims } from '../../lib/session';
import { insertAiInteraction, type AiInteractionStatus } from '../ai-log/ai-interaction.repository';
import { listAppointments } from '../appointments/appointment.repository';
import { findBusinessById } from '../businesses/business.repository';
import { listOpeningHours, listServices } from '../catalog/catalog.repository';
import { getAvailability } from '../catalog/catalog.service';
import type { Assistant, AssistantReply } from './assistant';

const HISTORY_TURNS = 20;
const MAX_SLOT_CHOICES = 6;
const MIN_CONFIDENCE = 0.5;
const UNCLEAR_TURNS_BEFORE_FORM = 2;

const PERIODS = {
  morning: (h: number) => h < 12,
  afternoon: (h: number) => h >= 12 && h < 17,
  evening: (h: number) => h >= 17,
} as const;

interface Context {
  claims: SessionClaims;
  clinicName: string;
  timezone: string;
  today: string;
  services: Service[];
  hours: OpeningHours[];
}

const KEYWORDS: [RegExp, string][] = [
  [/dent|teeth|tooth|clean|scal/i, 'dental cleaning'],
  [/eye|vision|sight|nazar/i, 'eye exam'],
  [/check ?-?up|general|physical/i, 'general checkup'],
  [/vaccin|shot|jab|flu|injection|teeka/i, 'vaccination'],
  [/consult|doctor|advice|talk/i, 'consultation'],
];

// The model is told to use exact names, but we never trust that blindly
export function matchService(name: string, services: Service[]): Service | undefined {
  const wanted = name.trim().toLowerCase();
  const exact = services.find((s) => s.name.toLowerCase() === wanted);
  if (exact) return exact;
  const partial = services.find(
    (s) => s.name.toLowerCase().includes(wanted) || wanted.includes(s.name.toLowerCase()),
  );
  if (partial) return partial;
  const keyword = KEYWORDS.find(([re]) => re.test(wanted))?.[1];
  return keyword ? services.find((s) => s.name.toLowerCase() === keyword) : undefined;
}

function hourOf(slot: Slot, timezone: string) {
  return Number(clinicNow(timezone, new Date(slot.startsAt)).time.slice(0, 2));
}

function serviceSuggestions(services: Service[]) {
  return services.map((s) => s.name).slice(0, 5);
}

function daySuggestions(ctx: Context, after?: string) {
  return nextOpenDays(ctx.hours, ctx.timezone, 4, after).map((d) => {
    const label = dayLabel(d, ctx.today);
    return label.charAt(0).toUpperCase() + label.slice(1);
  });
}

function fallback(draft: BookingDraftData, content: string): AssistantReply {
  return { content, metadata: { fallback: true, draft }, draft: { ...draft, unclearTurns: 0 } };
}

function publicDraft(draft: BookingDraftData): BookingDraftData {
  const { unclearTurns: _ignored, ...rest } = draft;
  return rest;
}

const WEEKDAY_WORDS: [RegExp, number][] = [
  [/\bsun(day)?\b/i, 0],
  [/\bmon(day)?\b/i, 1],
  [/\btue(s|sday)?\b/i, 2],
  [/\bwed(nesday)?\b/i, 3],
  [/\bthu(rs|rsday)?\b/i, 4],
  [/\bfri(day)?\b/i, 5],
  [/\bsat(urday)?\b/i, 6],
];

// If the patient names exactly one weekday and the model's date falls on another one,
// trust the patient: move to the next date with that weekday.
export function checkWeekday(date: string | null, message: string | undefined, today: string) {
  if (!date || !message) return date;
  const named = WEEKDAY_WORDS.filter(([re]) => re.test(message)).map(([, day]) => day);
  if (named.length !== 1 || weekdayOf(date) === named[0]) return date;
  let fixed = addDays(today, 1);
  while (weekdayOf(fixed) !== named[0]) fixed = addDays(fixed, 1);
  return fixed;
}

// A tap on a time chip sends its label, for example "10:30 AM".
// When it matches a time we just offered, there is nothing for the AI to work out.
function quickPick(history: ChatMessage[], ctx: Context): string | undefined {
  const last = history[history.length - 1];
  const offered = [...history].reverse().find((m) => m.role === 'assistant')?.metadata.slots;
  if (!last || last.role !== 'user' || !offered) return undefined;
  const text = last.content.trim().toLowerCase();
  return offered.find((s) => formatTimeLabel(s.startsAt, ctx.timezone).toLowerCase() === text)
    ?.time;
}

async function bookingFlow(
  ctx: Context,
  draft: BookingDraftData,
  x: Pick<Extraction, 'service' | 'date' | 'time' | 'time_of_day' | 'notes'>,
): Promise<AssistantReply> {
  const next: BookingDraftData = { ...draft, unclearTurns: 0 };
  let unknownService: string | undefined;

  if (x.service) {
    const service = matchService(x.service, ctx.services);
    if (service && service.id !== next.serviceId) {
      next.serviceId = service.id;
      next.serviceName = service.name;
      delete next.startsAt;
    }
    if (!service) unknownService = x.service;
  }
  if (x.date && x.date !== next.date) {
    next.date = x.date;
    delete next.time;
    delete next.startsAt;
  }
  if (x.time) {
    next.time = x.time;
    delete next.startsAt;
  }
  if (x.notes) next.notes = x.notes;

  const service = ctx.services.find((s) => s.id === next.serviceId);
  if (!service) {
    return {
      content: unknownService
        ? `Sorry, we don't offer "${unknownService}". Which of these do you need?`
        : 'Sure! Which service would you like to book?',
      metadata: { suggestions: serviceSuggestions(ctx.services) },
      draft: next,
    };
  }

  if (!next.date) {
    return {
      content: `${service.name}, got it. Which day suits you?`,
      metadata: { suggestions: daySuggestions(ctx) },
      draft: next,
    };
  }

  const ahead = daysBetween(ctx.today, next.date);
  if (ahead < 0 || ahead > BOOKING_WINDOW_DAYS) {
    const reason =
      ahead < 0
        ? 'That date has already passed.'
        : `I can book up to ${BOOKING_WINDOW_DAYS} days ahead.`;
    delete next.date;
    delete next.time;
    return {
      content: `${reason} Which day would you like?`,
      metadata: { suggestions: daySuggestions(ctx) },
      draft: next,
    };
  }

  if (!ctx.hours.some((h) => h.weekday === weekdayOf(next.date!))) {
    const closedDay = dayLabel(next.date, ctx.today);
    const after = next.date;
    delete next.date;
    delete next.time;
    return {
      content: `We're closed on ${closedDay}. These days are open:`,
      metadata: { suggestions: daySuggestions(ctx, after) },
      draft: next,
    };
  }

  const { slots } = await getAvailability(ctx.claims, { serviceId: service.id, date: next.date });
  const day = dayLabel(next.date, ctx.today);

  if (slots.length === 0) {
    const after = next.date;
    delete next.date;
    delete next.time;
    return {
      content: `There are no free times left for ${service.name} ${day === 'today' || day === 'tomorrow' ? day : `on ${day}`}. Would another day work?`,
      metadata: { suggestions: daySuggestions(ctx, after) },
      draft: next,
    };
  }

  const on = day === 'today' || day === 'tomorrow' ? day : `on ${day}`;

  if (next.time) {
    const exact = slots.find((s) => s.time === next.time);
    if (exact) {
      next.startsAt = exact.startsAt;
      const confirmed = { ...next, time: exact.time };
      return {
        content: `${service.name} ${on} at ${formatTimeLabel(exact.startsAt, ctx.timezone)}. Shall I book it? Tap Confirm below.`,
        metadata: { confirm: true, draft: publicDraft(confirmed) },
        draft: confirmed,
      };
    }
    const wanted = Number(next.time.slice(0, 2)) * 60 + Number(next.time.slice(3));
    const nearest = [...slots]
      .sort((a, b) => {
        const mins = (s: Slot) => Number(s.time.slice(0, 2)) * 60 + Number(s.time.slice(3));
        return Math.abs(mins(a) - wanted) - Math.abs(mins(b) - wanted);
      })
      .slice(0, 4)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    const askedFor = formatClock(next.time);
    delete next.time;
    return {
      content: `${askedFor} isn't free ${on}. The closest free times are:`,
      metadata: { slots: nearest },
      draft: next,
    };
  }

  const period = x.time_of_day;
  const inPeriod = period ? slots.filter((s) => PERIODS[period](hourOf(s, ctx.timezone))) : slots;
  const choices = (inPeriod.length > 0 ? inPeriod : slots).slice(0, MAX_SLOT_CHOICES);
  const lead =
    period && inPeriod.length === 0
      ? `Nothing is free in the ${period} ${on}, but these times are open:`
      : `Here are free times for ${service.name} ${on}${period ? ` in the ${period}` : ''}. Pick one:`;
  return { content: lead, metadata: { slots: choices }, draft: next };
}

async function upcomingSummary(ctx: Context): Promise<AssistantReply> {
  const items = await listAppointments(
    { businessId: ctx.claims.businessId, userId: ctx.claims.userId },
    { scope: 'upcoming', limit: 3 },
  );
  if (items.length === 0) {
    return {
      content: "You don't have any upcoming appointments. Would you like to book one?",
      metadata: { suggestions: serviceSuggestions(ctx.services).slice(0, 3) },
    };
  }
  const lines = items.map((a) => {
    const local = clinicNow(ctx.timezone, new Date(a.startsAt));
    return `• ${a.service.name}, ${dayLabel(local.date, ctx.today)} at ${formatTimeLabel(a.startsAt, ctx.timezone)}`;
  });
  return {
    content: `Your upcoming appointments:\n${lines.join('\n')}\n\nTo move or cancel one, use the Reschedule or Cancel buttons on your appointments page.`,
  };
}

async function logCall(
  ctx: Context,
  sessionId: string,
  entry: {
    provider: string;
    model: string;
    status: AiInteractionStatus;
    latencyMs: number;
    promptTokens?: number;
    completionTokens?: number;
    response?: unknown;
    error?: string;
    lastMessage?: string;
  },
) {
  logger.info(
    {
      provider: entry.provider,
      model: entry.model,
      status: entry.status,
      latencyMs: entry.latencyMs,
    },
    'ai call',
  );
  try {
    await insertAiInteraction({
      businessId: ctx.claims.businessId,
      sessionId,
      provider: entry.provider,
      model: entry.model,
      status: entry.status,
      latencyMs: entry.latencyMs,
      promptTokens: entry.promptTokens,
      completionTokens: entry.completionTokens,
      request: entry.lastMessage ? { lastMessage: entry.lastMessage.slice(0, 500) } : undefined,
      response: entry.response,
      error: entry.error,
    });
  } catch (err) {
    logger.warn({ err }, 'could not save ai interaction');
  }
}

export function createBookingAssistant(provider: LlmProvider | null): Assistant {
  return async ({ claims, session, history }) => {
    const [business, services, hours] = await Promise.all([
      findBusinessById(claims.businessId),
      listServices(claims.businessId),
      listOpeningHours(claims.businessId),
    ]);
    const timezone = business?.timezone ?? 'UTC';
    const now = clinicNow(timezone);
    const ctx: Context = {
      claims,
      clinicName: business?.name ?? 'the clinic',
      timezone,
      today: now.date,
      services,
      hours,
    };
    const draft = session.bookingDraft ?? {};

    const picked = quickPick(history, ctx);
    if (picked) {
      return bookingFlow(ctx, draft, {
        service: null,
        date: null,
        time: picked,
        time_of_day: null,
        notes: null,
      });
    }

    if (!provider) {
      return fallback(
        draft,
        'The smart assistant is offline right now. You can book with the form instead.',
      );
    }

    const turns = history
      .filter((m): m is ChatMessage & { role: 'user' | 'assistant' } => m.role !== 'system')
      .slice(-HISTORY_TURNS)
      .map((m) => ({ role: m.role, content: m.content }));
    const lastMessage = [...turns].reverse().find((t) => t.role === 'user')?.content;

    const result = await extractBooking(provider, {
      clinicName: ctx.clinicName,
      timezone,
      today: now.date,
      weekday: now.weekday,
      nowTime: now.time,
      services: services.map((s) => ({ name: s.name, durationMin: s.durationMin })),
      openingHours: describeHours(hours),
      draft,
      history: turns,
    });

    if (!result.ok) {
      await logCall(ctx, session.id, {
        provider: provider.name,
        model: provider.model,
        status: result.reason === 'invalid_output' ? 'invalid_output' : 'error',
        latencyMs: result.latencyMs,
        error: result.error,
        lastMessage,
      });
      return fallback(
        publicDraft(draft),
        "Sorry, I couldn't process that just now. You can finish with the form. I've filled in what I know.",
      );
    }

    const x = { ...result.data, date: checkWeekday(result.data.date, lastMessage, now.date) };
    const lowConfidence = x.confidence < MIN_CONFIDENCE;
    await logCall(ctx, session.id, {
      provider: provider.name,
      model: provider.model,
      status: lowConfidence ? 'low_confidence' : 'ok',
      latencyMs: result.latencyMs,
      promptTokens: result.promptTokens,
      completionTokens: result.completionTokens,
      response: x,
      lastMessage,
    });

    if (lowConfidence) {
      const unclear = (draft.unclearTurns ?? 0) + 1;
      if (unclear >= UNCLEAR_TURNS_BEFORE_FORM) {
        return fallback(
          publicDraft(draft),
          "I'm not sure I understood. Let's use the form instead. I've filled in what I know.",
        );
      }
      return {
        content: "Sorry, I didn't quite get that. Which service would you like, and on which day?",
        metadata: { suggestions: serviceSuggestions(services).slice(0, 3) },
        draft: { ...draft, unclearTurns: unclear },
      };
    }

    const hasDetails = Boolean(x.service || x.date || x.time);
    switch (x.intent) {
      case 'book':
        return bookingFlow(ctx, draft, x);
      case 'question':
      case 'greeting':
        if (hasDetails) return bookingFlow(ctx, draft, x);
        return {
          content: x.reply || 'How can I help with your appointment?',
          draft: { ...draft, unclearTurns: 0 },
        };
      case 'list':
      case 'cancel':
      case 'reschedule':
        return { ...(await upcomingSummary(ctx)), draft: { ...draft, unclearTurns: 0 } };
      default:
        return {
          content: `I can help you book, move or cancel appointments at ${ctx.clinicName}. What would you like to book?`,
          metadata: { suggestions: serviceSuggestions(services).slice(0, 3) },
          draft: { ...draft, unclearTurns: 0 },
        };
    }
  };
}
