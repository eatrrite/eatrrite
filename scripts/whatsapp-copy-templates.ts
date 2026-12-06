// Copies the site's WhatsApp templates from one Meta Messaging account to another, exactly as
// approved. Used at go-live, because templates do not move between accounts (docs/meta_whatsapp_flow.md).
// Usage: bun run whatsapp:templates <from account id>                    (lists them, changes nothing)
//        bun run whatsapp:templates <from account id> <to account id>    (creates them on the second)
import { MESSAGES, WHATSAPP_GRAPH_VERSION, WHATSAPP_LANGUAGE } from "../constants/messages";

type Template = { name: string; status: string; language: string; category: string; components: unknown[] };

const TIMEOUT_MS = 20_000;
const SITE_NAMES: string[] = Object.values(MESSAGES).map((message) => message.whatsappTemplate);
const token = process.env.WHATSAPP_TOKEN;

// One call to Meta: GET without a body, POST with one. Throws Meta's own error text.
async function callMeta(path: string, body?: object) {
  const response = await fetch(`https://graph.facebook.com/${WHATSAPP_GRAPH_VERSION}/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.error_user_msg ?? data.error?.message ?? `HTTP ${response.status}`);
  return data;
}

async function siteTemplates(account: string): Promise<Template[]> {
  const fields = "name,status,language,category,components";
  const { data } = await callMeta(`${account}/message_templates?fields=${fields}&limit=100`);
  return (data as Template[]).filter((t) => SITE_NAMES.includes(t.name) && t.language === WHATSAPP_LANGUAGE);
}

// A template that fails (for example, it already exists) does not stop the others.
async function createTemplate(account: string, { name, language, category, components }: Template) {
  try {
    const created = await callMeta(`${account}/message_templates`, { name, language, category, components });
    console.log(`created ${name}: ${created.status}`);
  } catch (error) {
    console.error(`failed ${name}: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}

async function main() {
  const [from, to] = process.argv.slice(2);
  if (!token) throw new Error("WHATSAPP_TOKEN is missing in .env.local.");
  if (!from) throw new Error("Usage: bun run whatsapp:templates <from account id> [to account id]");

  const templates = await siteTemplates(from);
  for (const t of templates) console.log(`found ${t.name}: ${t.status}, ${t.category}`);
  if (templates.length !== SITE_NAMES.length) {
    throw new Error(`Expected ${SITE_NAMES.length} templates, found ${templates.length}. Nothing created.`);
  }
  if (!to) return console.log("List only. Add the target account id to create them there.");
  for (const template of templates) await createTemplate(to, template);
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
