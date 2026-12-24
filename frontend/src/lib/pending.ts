// Carries what a visitor wrote on the public page through sign-up,
// so the chat can send it for them once they are in.
const KEY = 'careslot:pending-request';

export function savePendingRequest(text: string) {
  try {
    sessionStorage.setItem(KEY, text.slice(0, 500));
  } catch {
    // Private mode or blocked storage: the visitor just types it again
  }
}

export function takePendingRequest(): string | null {
  try {
    const text = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return text;
  } catch {
    return null;
  }
}
