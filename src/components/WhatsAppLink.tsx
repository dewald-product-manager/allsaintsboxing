import { MessageCircle } from "lucide-react";
import { site } from "@/data/site";

/** A WhatsApp chat link. Hidden until the academy's number is set in src/data/site.ts. */
export function WhatsAppLink({ text = "Hi, I'd like to know more about training at All Saints Boxing.", label = "Message us on WhatsApp", className = "btn btn-line" }: { text?: string; label?: string; className?: string }) {
  if (!site.whatsapp) return null;
  return (
    <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`} className={className} target="_blank" rel="noopener">
      <MessageCircle className="h-4 w-4" aria-hidden />
      {label}
    </a>
  );
}
