export type ErrorCode =
  | 'BAD_REQUEST'
  | 'VALIDATION_FAILED'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_TAKEN'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'INVALID_SERVICE'
  | 'SLOT_IN_PAST'
  | 'SLOT_TOO_FAR'
  | 'OUTSIDE_HOURS'
  | 'SLOT_TAKEN'
  | 'NOT_CANCELLABLE'
  | 'RATE_LIMITED'
  | 'AI_UNAVAILABLE'
  | 'INTERNAL';

export interface ApiErrorBody {
  error: {
    code: ErrorCode | string;
    message: string;
    details?: unknown;
  };
}

export type FieldErrors = Record<string, string[]>;
