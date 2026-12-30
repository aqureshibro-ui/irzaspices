import { SocialIcon } from "@/components/ui/social-icon";
import { HAS_WHATSAPP, SOCIAL, WHATSAPP_NUMBER } from "@/lib/site";

const PATHS = {
  instagram:
    "M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 1.8c-3.1 0-3.5 0-4.8.1-1.1.1-1.5.2-1.8.3-.5.2-.8.4-1.1.7-.3.3-.5.6-.7 1.1-.1.3-.3.8-.3 1.8-.1 1.3-.1 1.7-.1 4.8s0 3.5.1 4.8c.1 1.1.2 1.5.3 1.8.2.5.4.8.7 1.1.3.3.6.5 1.1.7.3.1.8.3 1.8.3 1.3.1 1.7.1 4.8.1s3.5 0 4.8-.1c1.1-.1 1.5-.2 1.8-.3.5-.2.8-.4 1.1-.7.3-.3.5-.6.7-1.1.1-.3.3-.8.3-1.8.1-1.3.1-1.7.1-4.8s0-3.5-.1-4.8c-.1-1.1-.2-1.5-.3-1.8-.2-.5-.4-.8-.7-1.1-.3-.3-.6-.5-1.1-.7-.3-.1-.8-.3-1.8-.3-1.3-.1-1.7-.1-4.8-.1Zm0 3.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Zm0 1.8a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Zm5.1-2a1.2 1.2 0 1 1 0 2.3 1.2 1.2 0 0 1 0-2.3Z",
  facebook:
    "M13.5 21v-7.5h2.5l.5-3h-3V8.6c0-.9.3-1.6 1.7-1.6h1.4V4.3c-.7-.1-1.6-.2-2.5-.2-2.5 0-4.1 1.5-4.1 4.3v2.4H7.5v3h3V21h3Z",
  whatsapp:
    "M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A9.9 9.9 0 1 0 12 2Zm5.5 14c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.5-.6a11 11 0 0 1-4.2-4.2c-.3-.6-.5-1.1-.6-1.5-.2-.7-.2-1.2-.1-1.7 0-.5.6-1.6 1.2-1.8.2-.1.4-.1.6-.1h.4c.1 0 .3 0 .5.4l.7 1.6c.1.1.1.3 0 .5l-.3.5-.3.3c-.1.1-.2.2-.1.5.3.6.8 1.2 1.3 1.7.6.5 1.1.9 1.7 1.2.2.1.4.1.5-.1l.6-.7c.1-.2.3-.2.5-.1l1.6.8c.2.1.4.2.4.3v.5Z",
} as const;

/**
 * Renders only the channels that are actually configured. An empty Instagram
 * link is worse than no link — the audit flagged the generic social homepages.
 */
export function SocialLinks() {
  return (
    <div className="mt-6 flex gap-2.5">
      {SOCIAL.instagram ? (
        <SocialIcon label="Instagram" href={SOCIAL.instagram} d={PATHS.instagram} />
      ) : null}
      {SOCIAL.facebook ? (
        <SocialIcon label="Facebook" href={SOCIAL.facebook} d={PATHS.facebook} />
      ) : null}
      {HAS_WHATSAPP ? (
        <SocialIcon
          label="WhatsApp"
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          d={PATHS.whatsapp}
        />
      ) : null}
    </div>
  );
}
