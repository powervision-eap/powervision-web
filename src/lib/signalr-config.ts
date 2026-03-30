export function getSignalRUrl(): string {
  const url = process.env.NEXT_PUBLIC_SIGNALR_URL;

  if (!url && process.env.NODE_ENV === 'production') {
    console.warn('NEXT_PUBLIC_SIGNALR_URL is not set. Real-time features will not work.');
    return '';
  }

  return url || 'http://localhost:3000/api/signalr';
}
