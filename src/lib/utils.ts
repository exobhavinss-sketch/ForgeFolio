export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter((c): c is string => Boolean(c) && typeof c === "string").join(" ");
}

export function getWhatsAppNumber(fallback = ""): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || fallback;
  return raw.replace(/[^\d]/g, "");
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message.trim())}`;
}
