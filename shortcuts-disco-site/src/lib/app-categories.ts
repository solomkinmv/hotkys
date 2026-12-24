export interface AppCategory {
  slug: string;
  /** Short label for chips and group headings. */
  name: string;
  /** Page heading, such as "Design app keyboard shortcuts". */
  heading: string;
  description: string;
}

/** Catalog groups, in the order they appear on the site. */
export const APP_CATEGORIES: AppCategory[] = [
  {
    slug: "design",
    name: "Design",
    heading: "Design app keyboard shortcuts",
    description:
      "Shortcuts for interface design, prototyping, and whiteboard tools.",
  },
  {
    slug: "photo-video",
    name: "Photo & video",
    heading: "Photo, video & graphics keyboard shortcuts",
    description:
      "Shortcuts for photo editing, illustration, layout, and motion graphics.",
  },
  {
    slug: "development",
    name: "Development",
    heading: "Developer tool keyboard shortcuts",
    description:
      "Shortcuts for code editors, IDEs, terminals, and the tools around them.",
  },
  {
    slug: "ai",
    name: "AI tools",
    heading: "AI tool keyboard shortcuts",
    description: "Shortcuts for AI assistants and coding agents.",
  },
  {
    slug: "notes-writing",
    name: "Notes & writing",
    heading: "Note-taking & writing app keyboard shortcuts",
    description:
      "Shortcuts for notes, documents, mind maps, and Markdown editors.",
  },
  {
    slug: "tasks-planning",
    name: "Tasks & planning",
    heading: "Task manager & calendar keyboard shortcuts",
    description: "Shortcuts for to-do lists, project trackers, and calendars.",
  },
  {
    slug: "communication",
    name: "Email & chat",
    heading: "Email, chat & meeting app keyboard shortcuts",
    description:
      "Shortcuts for inboxes, team chat, messengers, and video calls.",
  },
  {
    slug: "browsers",
    name: "Browsers",
    heading: "Web browser keyboard shortcuts",
    description: "Shortcuts for tabs, windows, bookmarks, and developer tools.",
  },
  {
    slug: "system-utilities",
    name: "System & utilities",
    heading: "System & utility keyboard shortcuts",
    description:
      "Shortcuts for your operating system and the everyday apps around it.",
  },
];

/** Category slug by app slug. An app that isn't listed shows under "More apps". */
export const appCategories: Record<string, string> = {
  "adobe-xd": "design",
  figjam: "design",
  figma: "design",
  framer: "design",
  freeform: "design",
  miro: "design",
  principle: "design",
  "proto-io": "design",
  sip: "design",
  sketch: "design",
  spline: "design",
  zeplin: "design",

  "adobe-after-effects": "photo-video",
  "adobe-illustrator": "photo-video",
  "adobe-indesign": "photo-video",
  "adobe-lightroom": "photo-video",
  "adobe-photoshop": "photo-video",
  "affinity-photo": "photo-video",
  "pixelmator-pro": "photo-video",

  "android-studio": "development",
  atom: "development",
  "github-desktop": "development",
  "helix-editor": "development",
  "intellij-idea": "development",
  "intellij-idea-eap": "development",
  iterm2: "development",
  kitty: "development",
  postman: "development",
  "sqlpro-studio": "development",
  "sublime-text-windows": "development",
  transmit: "development",
  "visual-studio-code": "development",
  xcode: "development",

  claude: "ai",
  "claude-code": "ai",
  "claude-code-desktop": "ai",
  codex: "ai",
  herdr: "ai",

  "apple-notes": "notes-writing",
  "ia-writer": "notes-writing",
  mindnode: "notes-writing",
  notion: "notes-writing",
  obsidian: "notes-writing",
  typora: "notes-writing",

  "apple-calendar": "tasks-planning",
  "google-calendar": "tasks-planning",
  linear: "tasks-planning",
  omnifocus3: "tasks-planning",
  omnifocus4: "tasks-planning",
  things: "tasks-planning",
  todoist: "tasks-planning",

  discord: "communication",
  fastmail: "communication",
  gmail: "communication",
  "microsoft-outlook": "communication",
  "microsoft-teams": "communication",
  signal: "communication",
  slack: "communication",
  spark: "communication",
  telegram: "communication",
  "zendesk-support": "communication",
  zoom: "communication",

  firefox: "browsers",
  "google-chrome": "browsers",
  safari: "browsers",

  "1password": "system-utilities",
  "apple-finder": "system-utilities",
  macos: "system-utilities",
  numbers: "system-utilities",
  spotify: "system-utilities",
};

export function getAppCategory(appSlug: string): AppCategory | undefined {
  return APP_CATEGORIES.find(({ slug }) => slug === appCategories[appSlug]);
}

/** Apps under their category, in category order, with unlisted apps last. */
export function groupAppsByCategory<T extends { slug: string }>(
  apps: T[],
): { category: AppCategory | null; apps: T[] }[] {
  return [...APP_CATEGORIES, null]
    .map((category) => ({
      category,
      apps: apps.filter(
        (app) => (getAppCategory(app.slug) ?? null) === category,
      ),
    }))
    .filter((group) => group.apps.length > 0);
}

/** Up to `limit` other apps from the same category, nearest in the list first. */
export function getRelatedApps<T extends { slug: string }>(
  apps: T[],
  appSlug: string,
  limit = 6,
): T[] {
  const category = getAppCategory(appSlug);
  if (!category) return [];
  const siblings = apps.filter((app) => getAppCategory(app.slug) === category);
  const index = siblings.findIndex((app) => app.slug === appSlug);
  // Start after the app and wrap around, so every app gets linked from others.
  return [...siblings.slice(index + 1), ...siblings.slice(0, index)].slice(
    0,
    limit,
  );
}
