export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter((c): c is string => Boolean(c) && typeof c === "string").join(" ");
}

export function getWhatsAppNumber(fallback = ""): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || fallback;
  return raw.replace(/[^\d]/g, "");
}

export function buildWhatsAppUrl(phone: string, message = ""): string {
  const digits = phone.replace(/[^\d]/g, "");
  const trimmed = message.trim();
  return trimmed
    ? `https://wa.me/${digits}?text=${encodeURIComponent(trimmed)}`
    : `https://wa.me/${digits}`;
}
