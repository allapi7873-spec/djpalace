export async function sendOneSignalNotification({ heading, message, url, data = {} }) {
  const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
  const apiKey = process.env.ONESIGNAL_REST_API_KEY;

  if (!appId || !apiKey) {
    console.log('[OneSignal] Keys not configured yet. Skipping push notification.');
    return { success: false, reason: 'unconfigured' };
  }

  try {
    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${apiKey}`,
      },
      body: JSON.stringify({
        app_id: appId,
        included_segments: ['All'],
        headings: { en: heading },
        contents: { en: message },
        url: url || process.env.NEXT_PUBLIC_SITE_URL || 'https://djpalace.vercel.app',
        data,
      }),
    });

    const result = await response.json();
    return { success: true, result };
  } catch (error) {
    console.error('[OneSignal Error]:', error);
    return { success: false, error: error.message };
  }
}
