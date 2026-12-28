import nodemailer from "nodemailer";
const inbox = "taarunkarthik@gmail.com";
const attempts = new Map();
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const send = (code, error) =>
    res.status(code).json(error ? { error } : { ok: true });
  if (req.method !== "POST") return send(405, "POST required");
  if (
    !/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "") ||
    req.headers["sec-fetch-site"] === "cross-site"
  )
    return send(403, "Invalid request");
  const { from, subject, message, website } = req.body || {};
  if (
    website ||
    ![from, subject, message].every((x) => typeof x === "string" && x.trim()) ||
    from.length > 254 ||
    subject.length > 150 ||
    message.length > 5000 ||
    /[\r\n\x00]/.test(subject) ||
    !/^[-a-z0-9._+%]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(from)
  )
    return send(400, "Check the email, subject and message.");
  const pass = process.env.PORTFOLIO_GMAIL_APP_PASSWORD;
  if (!pass) return send(503, "Direct sending is not configured yet.");
  const ip =
      req.headers["x-vercel-forwarded-for"] ||
      req.socket?.remoteAddress ||
      "unknown",
    now = Date.now();
  for (const [k, v] of attempts) if (v.until <= now) attempts.delete(k);
  const limit = attempts.get(ip) || { count: 0, until: now + 600000 };
  attempts.set(ip, limit);
  if (++limit.count > 4)
    return send(429, "Please wait ten minutes before sending more mail.");
  try {
    const smtp = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: inbox, pass: pass.replace(/\s/g, "") },
      connectionTimeout: 7000,
      greetingTimeout: 7000,
      socketTimeout: 12000,
    });
    await smtp.sendMail({
      from: { name: "Portfolio mail", address: inbox },
      to: inbox,
      replyTo: from,
      subject: "[Portfolio] " + subject.trim(),
      text:
        "Visitor reply address (unverified): " + from + "\n\n" + message.trim(),
    });
    return send(200);
  } catch {
    return send(502, "The mail server could not confirm delivery.");
  }
}
