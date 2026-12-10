// Guest personalisation shared by the invitation (App) and the link generator (Admin).
//
// Link format: {origin}/{display name, URL-encoded}
//   e.g. /Mr.%20Sanjaya   /Sanjaya%20and%20Family   /Mr.%20%26%20Mrs.%20Perera
// The display name lives in the path so the invitation can show it exactly as generated.

export const COUPLE = {
  bride: 'Pramoda',
  groom: 'Kesara',
} as const;

export const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;
export type Prefix = (typeof PREFIXES)[number];

/** Combine prefix + name. "Dear" is a greeting style, so it adds nothing to the name itself. */
export const buildDisplayName = (prefix: Prefix, name: string) => {
  // A typed "Dear Kamal" would otherwise become "Dear Dear Kamal" in the greeting.
  const clean = name.trim().replace(/\s+/g, ' ').replace(/^dear\s+/i, '');
  if (!clean) return '';
  switch (prefix) {
    case 'Family':
      return `${clean} and Family`;
    case 'Dear':
      return clean;
    default:
      return `${prefix} ${clean}`;
  }
};

/** The message already opens with "Dear", so never prepend it twice. */
export const buildGreeting = (displayName: string) =>
  `Dear ${displayName.replace(/^dear\s+/i, '')} ❤️`;

export const buildGuestLink = (origin: string, displayName: string) =>
  `${origin.replace(/\/+$/, '')}/${encodeURIComponent(displayName)}`;

export const buildInvitationMessage = (displayName: string, link: string) =>
  `${buildGreeting(displayName)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${COUPLE.groom} & ${COUPLE.bride}`;

const RESERVED_PATHS = new Set(['admin', 'index.html']);

/** Read the guest display name from the current URL path, or null for the generic invitation. */
export const readGuestFromPath = (pathname: string): string | null => {
  const raw = pathname.replace(/^\/+|\/+$/g, '');
  if (!raw || raw.includes('/')) return null;
  let name: string;
  try {
    name = decodeURIComponent(raw);
  } catch {
    return null;
  }
  name = name.replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!name || RESERVED_PATHS.has(name.toLowerCase())) return null;
  return name;
};
