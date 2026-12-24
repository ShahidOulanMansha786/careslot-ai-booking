import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from './api';

// Puts server field errors next to the matching inputs. Returns the message for anything left over.
export function applyServerErrors<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): string | null {
  if (!(err instanceof ApiError)) return 'Something went wrong. Please try again.';
  let placed = false;
  for (const field of fields) {
    const message = err.fieldErrors[field]?.[0];
    if (message) {
      setError(field, { message }, { shouldFocus: !placed });
      placed = true;
    }
  }
  return placed ? null : err.message;
}
