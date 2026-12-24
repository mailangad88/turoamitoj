// Owner alerts and guest emails. Every channel is optional and turns on when its env vars are set.
// - Email via Resend: RESEND_API_KEY, BOOKING_FROM_EMAIL, BOOKING_NOTIFY_EMAIL
// - Phone push via ntfy (free app for iPhone and Android): NTFY_TOPIC, optional NTFY_SERVER
//   The push holds no guest details, only the car and dates, because ntfy topics are not private.

type Email = { to: string; subject: string; text: string; replyTo?: string };

export async function sendEmail(e: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.BOOKING_FROM_EMAIL;
  if (!key || !from) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: e.to, reply_to: e.replyTo, subject: e.subject, text: e.text }),
    });
    if (!res.ok) console.error("Resend failed", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("Resend failed", err);
    return false;
  }
}

export async function emailOwner(subject: string, text: string, replyTo?: string) {
  const to = process.env.BOOKING_NOTIFY_EMAIL;
  return to ? sendEmail({ to, subject, text, replyTo }) : false;
}

export async function pushOwner(title: string, message: string, clickUrl?: string): Promise<boolean> {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return false;
  const server = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/$/, "");
  try {
    const res = await fetch(`${server}/${encodeURIComponent(topic)}`, {
      method: "POST",
      headers: { Title: title, Priority: "high", Tags: "red_car", ...(clickUrl ? { Click: clickUrl } : {}) },
      body: message,
    });
    if (!res.ok) console.error("ntfy failed", res.status);
    return res.ok;
  } catch (err) {
    console.error("ntfy failed", err);
    return false;
  }
}
