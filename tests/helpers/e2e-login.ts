import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";

const mailpit = () => process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";

type MailpitSearch = { messages: { ID: string }[] };
type MailpitMessage = { HTML: string; Text: string };

async function latestMagicLink(email: string): Promise<string> {
  for (let attempt = 0; attempt < 30; attempt++) {
    const search = (await (
      await fetch(`${mailpit()}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`)
    ).json()) as MailpitSearch;
    const id = search.messages?.[0]?.ID;
    if (id) {
      const message = (await (await fetch(`${mailpit()}/api/v1/message/${id}`)).json()) as MailpitMessage;
      const href = message.HTML.match(/href="([^"]*verify[^"]*)"/)?.[1];
      if (href) return href.replaceAll("&amp;", "&");
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Email de login não chegou para ${email}`);
}

export function newTestEmail(): string {
  return `e2e-${randomUUID()}@example.com`;
}

export async function loginViaMagicLink(page: Page, email = newTestEmail(), next?: string): Promise<string> {
  await page.goto(next ? `/entrar?next=${encodeURIComponent(next)}` : "/entrar");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: /^(Receber link de acesso|Get sign-in link)$/ }).click();
  await expect(page.getByText(new RegExp(`(Enviamos um link para|We sent a link to) ${email.replace(/[.+]/g, "\\$&")}`))).toBeVisible();
  await page.goto(await latestMagicLink(email));
  return email;
}
