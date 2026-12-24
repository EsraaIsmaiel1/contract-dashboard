import { handleSchedule } from '@vercel/schedules';
import { notifyEndingSoon } from '@/lib/endingSoon';

// Private on Vercel: vercel.json gives this route a schedule trigger, so it has no public URL.
export const POST = handleSchedule(async () => {
  const sent = await notifyEndingSoon();
  console.log(`ending-soon: ${sent} notification(s)`);
});
