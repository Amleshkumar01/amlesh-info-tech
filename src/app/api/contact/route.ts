import { NextResponse } from "next/server";
import tls from "node:tls";

// Simple in-memory rate limiting map
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const ALLOWED_SERVICES = new Set([
  "web_dev",
  "app_dev",
  "cybersecurity",
  "salesforce",
  "ai_ml",
  "other",
]);

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  service?: unknown;
  message?: unknown;
  website?: unknown;
};

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60000; // 1 minute
  const maxRequests = 5;  // 5 requests per minute limit

  const record = rateLimitMap.get(ip);
  if (!record) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return false;
  }

  if (now - record.lastReset > windowMs) {
    record.count = 1;
    record.lastReset = now;
    return false;
  }

  record.count += 1;
  return record.count > maxRequests;
}

function sanitizeInput(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

// Sends the inquiry to the business inbox via Zoho Mail SMTP (implicit TLS, port 465).
// Requires ZOHO_SMTP_PASS (a Zoho app password) in the environment; returns false
// when not configured so the API can answer honestly instead of faking success.
async function sendInquiryEmail(fields: {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}): Promise<boolean> {
  const user = process.env.ZOHO_SMTP_USER || "amlesh@amleshkumar.tech";
  const pass = process.env.ZOHO_SMTP_PASS || process.env.ZOHO_APP_PASSWORD;
  const to = process.env.CONTACT_TO_EMAIL || "amlesh@amleshkumar.tech";
  if (!pass) return false;

  const cleanHeader = (v: string) => v.replace(/[\r\n]+/g, " ").trim();
  const subject = `New inquiry from ${cleanHeader(fields.name)} - Amlesh Info Tech`;
  const bodyLines = [
    "New inquiry from the Amlesh Info Tech website",
    "",
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Phone: ${fields.phone || "Not provided"}`,
    `Service: ${fields.service}`,
    "",
    "Message:",
    fields.message,
  ];
  const data = [
    `From: Amlesh Info Tech <${user}>`,
    `To: ${to}`,
    `Reply-To: ${cleanHeader(fields.email)}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    ...bodyLines.map((l) => (l.startsWith(".") ? `.${l}` : l)),
  ].join("\r\n");

  return await new Promise<boolean>((resolve) => {
    const socket = tls.connect(465, "smtp.zoho.in", { servername: "smtp.zoho.in" });
    socket.setTimeout(15000);
    let buffer = "";
    const lineQueue: string[] = [];
    const waiters: Array<(line: string) => void> = [];
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      try { socket.end(); } catch { /* ignore */ }
      resolve(ok);
    };
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      let idx;
      while ((idx = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, idx).replace(/\r$/, "");
        buffer = buffer.slice(idx + 1);
        const waiter = waiters.shift();
        if (waiter) waiter(line); else lineQueue.push(line);
      }
    });
    socket.on("error", () => finish(false));
    socket.on("timeout", () => finish(false));

    const nextLine = (): Promise<string> =>
      new Promise((res) => {
        const queued = lineQueue.shift();
        if (queued !== undefined) res(queued); else waiters.push(res);
      });
    const readReply = async (): Promise<string> => {
      let reply = "";
      for (;;) {
        const line = await nextLine();
        reply += line + "\n";
        if (/^\d{3} /.test(line)) return reply;
      }
    };
    const command = async (cmd: string, expect: string) => {
      socket.write(cmd + "\r\n");
      const reply = await readReply();
      if (!reply.startsWith(expect)) throw new Error(`SMTP ${cmd.split(" ")[0]} failed: ${reply.trim()}`);
      return reply;
    };

    (async () => {
      try {
        const greeting = await readReply();
        if (!greeting.startsWith("220")) throw new Error("SMTP greeting failed");
        await command("EHLO amleshinfotech.amleshkumar.tech", "250");
        await command("AUTH LOGIN", "334");
        await command(Buffer.from(user).toString("base64"), "334");
        await command(Buffer.from(pass).toString("base64"), "235");
        await command(`MAIL FROM:<${user}>`, "250");
        await command(`RCPT TO:<${to}>`, "250");
        await command("DATA", "354");
        socket.write(data + "\r\n.\r\n");
        const sent = await readReply();
        if (!sent.startsWith("250")) throw new Error("SMTP DATA failed");
        try { await command("QUIT", "221"); } catch { /* ignore */ }
        finish(true);
      } catch (err) {
        console.error("Zoho SMTP send failed:", err instanceof Error ? err.message : err);
        finish(false);
      }
    })();
  });
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const requestOrigin = new URL(request.url).origin;

  if (origin && origin !== requestOrigin) {
    return false;
  }

  if (referer && !referer.startsWith(requestOrigin)) {
    return false;
  }

  return true;
}

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const candidate = forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || "127.0.0.1";

  return candidate;
}

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Forbidden request origin." }, { status: 403 });
    }

    // 1. IP-based Rate Limiting
    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = (await request.json()) as ContactPayload;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const service = typeof body.service === "string" ? body.service.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const website = typeof body.website === "string" ? body.website.trim() : "";

    if (website) {
      return NextResponse.json({ error: "Spam detected." }, { status: 400 });
    }

    // 2. Server-side validation
    if (!name || !email || !service || !message) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    if (name.length > 80 || email.length > 120 || phone.length > 25 || message.length > 2000) {
      return NextResponse.json({ error: "Input is too long." }, { status: 400 });
    }

    // Email validation
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Invalid email address format." },
        { status: 400 }
      );
    }

    if (!ALLOWED_SERVICES.has(service)) {
      return NextResponse.json({ error: "Invalid service selection." }, { status: 400 });
    }

    if (phone && !/^[+()\-\s\d]{7,25}$/.test(phone)) {
      return NextResponse.json({ error: "Invalid phone number." }, { status: 400 });
    }

    // 3. Input Sanitization to prevent XSS
    const sanitizedName = sanitizeInput(name);
    const sanitizedEmail = sanitizeInput(email);
    const sanitizedPhone = phone ? sanitizeInput(phone) : "";
    const sanitizedService = sanitizeInput(service);
    const sanitizedMessage = sanitizeInput(message);

    const sent = await sendInquiryEmail({ name, email, phone, service, message });
    if (!sent) {
      return NextResponse.json(
        {
          error:
            "We could not send your inquiry right now. Please email us directly at amlesh@amleshkumar.tech or WhatsApp +91 99059 29106.",
        },
        { status: 503 }
      );
    }

    // Success response
    return NextResponse.json(
      { success: true, message: "Inquiry submitted successfully!" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Contact Form API Error:", error);
    return NextResponse.json(
      { error: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}
