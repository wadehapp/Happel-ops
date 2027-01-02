export function isBounceNotice(input: {
  category?: string | null;
  from?: string | null;
  subject?: string | null;
  summary?: string | null;
}): boolean {
  if (String(input.category ?? "").trim().toLowerCase() === "bounce") return true;
  const from = String(input.from ?? "").toLowerCase();
  const text = `${input.subject ?? ""} ${input.summary ?? ""}`.toLowerCase();
  if (from.includes("mailer-daemon") || from.includes("mail-daemon") || from.includes("postmaster@")) return true;
  return /delivery status notification|undeliverable|delivery failed|returned mail|mail delivery failed|failure notice|mailbox unavailable/.test(
    text,
  );
}
