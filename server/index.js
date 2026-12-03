const express = require("express");
const cors = require("cors");
const fs = require("fs/promises");
const path = require("path");
const nodemailer = require("nodemailer");

// Load server/.env if it exists (it is git-ignored and holds the Gmail app password)
try {
  process.loadEnvFile(path.join(__dirname, ".env"));
} catch (err) {
  if (err.code !== "ENOENT") throw err;
}

const app = express();
const PORT = process.env.PORT || 5000;
const MESSAGES_FILE = path.join(__dirname, "data", "messages.json");

const { GMAIL_USER } = process.env;
// Google shows app passwords with spaces; Gmail wants them without
const GMAIL_APP_PASSWORD = (process.env.GMAIL_APP_PASSWORD || "").split(" ").join("");
const CONTACT_TO = process.env.CONTACT_TO || GMAIL_USER;

const mailer =
  GMAIL_USER && GMAIL_APP_PASSWORD
    ? nodemailer.createTransport({
        service: "gmail",
        auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 20000,
      })
    : null;

app.use(cors());
app.use(express.json({ limit: "20kb" }));

async function readMessages() {
  try {
    return JSON.parse(await fs.readFile(MESSAGES_FILE, "utf8"));
  } catch {
    return [];
  }
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

// Contact form: validates input, saves a backup to data/messages.json, then emails it
app.post("/api/contact", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const subject = String(req.body?.subject || "").replace(/\p{Cc}/gu, " ").trim();
  const message = String(req.body?.message || "").trim();

  // Hidden field that only bots fill in: pretend it worked, send nothing
  if (req.body?.website) return res.status(201).json({ ok: true });

  if (!name || !email || !message) {
    return res.status(400).json({ error: "Please fill in all fields." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (name.length > 100 || email.length > 200 || subject.length > 150 || message.length > 5000) {
    return res.status(400).json({ error: "Message is too long." });
  }

  try {
    const messages = await readMessages();
    messages.push({ name, email, subject, message, receivedAt: new Date().toISOString() });
    await fs.mkdir(path.dirname(MESSAGES_FILE), { recursive: true });
    await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2));
    console.log(`New message from ${name}`);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Could not save your message. Please try again." });
  }

  const emailError = "Could not send your message. Please email me directly instead.";
  if (!mailer) {
    console.error("Email not sent: set GMAIL_USER and GMAIL_APP_PASSWORD in server/.env");
    return res.status(503).json({ error: emailError });
  }
  try {
    await mailer.sendMail({
      from: { name: "Portfolio contact form", address: GMAIL_USER },
      to: CONTACT_TO,
      replyTo: { name, address: email },
      subject: subject ? `Portfolio: ${subject}` : `Portfolio message from ${name}`,
      text: `Name: ${name}
Email: ${email}
Subject: ${subject}

${message}`,
    });
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error("Email not sent:", err.message);
    res.status(502).json({ error: emailError });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
