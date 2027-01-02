export interface Person {
  handle: string;
  name: string;
  initials: string;
  arabic?: string;
}

const people: Person[] = [
  { handle: "amira", name: "Amira Haddad", initials: "AH", arabic: "أميرة حداد" },
  { handle: "jonas", name: "Jonas Weber", initials: "JW" },
  { handle: "mei", name: "Mei Tanaka", initials: "MT" },
  { handle: "diego", name: "Diego Morales", initials: "DM" },
  { handle: "nia", name: "Nia Okoro", initials: "NO" },
  { handle: "ravi", name: "Ravi Nair", initials: "RN" },
  { handle: "sofia", name: "Sofia Lindgren", initials: "SL", arabic: "صوفيا لندغرين" },
  { handle: "omar", name: "Omar Benali", initials: "OB", arabic: "عمر بن علي" },
  { handle: "clara", name: "Clara Dubois", initials: "CD" },
  { handle: "petra", name: "Petra Novak", initials: "PN" },
  { handle: "samuel", name: "Samuel Adeyemi", initials: "SA" },
  { handle: "hana", name: "Hana Kim", initials: "HK" },
];

export const cast: Record<string, Person> = Object.fromEntries(people.map((person) => [person.handle, person]));

export const names: Record<string, string> = {
  "Evil Rabbit": "mei",
  "Max Leiter": "jonas",
  "Pedro Duarte": "diego",
  "Colm Tuite": "jonas",
  "Eddie Lake": "jonas",
  "Jamik Tashpulatov": "nia",
  "Emily Whalen": "mei",
  "Maya Johnson": "amira",
  "Carlos Rodriguez": "diego",
  "Raj Patel": "ravi",
  "Leila Ahmadi": "amira",
  "Thomas Wilson": "samuel",
  "Sophia Martinez": "sofia",
  "Alex Thompson": "omar",
  "Nina Patel": "nia",
  "Maria Garcia": "petra",
  "James Wilson": "samuel",
  "Priya Singh": "ravi",
  "Sarah Johnson": "clara",
  "Michael Chen": "mei",
  "Lisa Wong": "hana",
  "Daniel Park": "hana",
  "Emma Davis": "sofia",
  "Sarah Chen": "mei",
  "Marcus Rodriguez": "diego",
  "Marc Rodriguez": "diego",
  "Priya Patel": "ravi",
  "David Kim": "hana",
  "Emily Watson": "clara",
  "John Doe": "jonas",
  "Jordan Lee": "hana",
  "Sofia Davis": "sofia",
  "William Smith": "jonas",
  "Alice Smith": "amira",
  "Bob Johnson": "omar",
  "Emily Davis": "clara",
  "Michael Wilson": "samuel",
  "Sarah Brown": "petra",
  "David Lee": "ravi",
  "Olivia Wilson": "sofia",
  "James Martin": "diego",
  "Sophia White": "mei",
  "Elena Rostova": "petra",
  "Marcus Chen": "jonas",
  "Sarah Jenkins": "clara",
  "David O'Connor": "diego",
  "Amara Osei": "nia",
  "Tomás Herrera": "ravi",
  "Ingrid Solberg": "sofia",
  "James Whitfield": "samuel",
  "Julian Vance": "omar",
  "Marcus Trent": "jonas",
  "Sarah Lin": "hana",
  "Noah Bennett": "samuel",
  "Claire Duval": "clara",
  "Tommy Rhodes": "diego",
  "Amara Iqbal": "amira",
  "Henry Vale": "ravi",
  "Mina Okafor": "hana",
  "Emma Ross": "mei",
  "Ruth Okafor": "petra",
  "Ornella Binni": "petra",
  "Tom Byrom": "samuel",
  "Vladimir Malyavko": "hana",
  "Vladimir Malyav": "hana",
};

export const handles: Record<string, string> = {
  shadcn: "amira",
  maxleiter: "jonas",
  evilrabbit: "mei",
  pranathip: "diego",
  jorgezreik: "nia",
  shuding: "sofia",
  rauchg: "ravi",
  peduarte: "diego",
};

const initials: Record<string, string> = { CN: "AH", LR: "JW", ER: "MT", PP: "DM", JZ: "NO" };

const drawing = (view: string, back: string, front: string, path: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${view}' width='${view.replace(" ", "0' height='")}0'%3E%3Cpath fill='%23${back}' d='M0 0h${view.replace(" ", "v")}H0z'/%3E%3Cpath fill='%23${front}' d='${path}'/%3E%3C/svg%3E`;

const pictures: [string | RegExp, string][] = [
  ["https://avatar.vercel.sh/shadcn1", drawing("16 9", "a1a1aa", "52525b", "M0 7l4-3 4 3 5-5 3 3v4H0z")],
  ["https://avatar.vercel.sh/${song.title}", drawing("8 8", "a1a1aa", "52525b", "M0 8 8 0v8z")],
  ["https://avatar.vercel.sh/Project", "/covers/midnight.svg"],
  ["https://avatar.vercel.sh/Document", "/covers/paper.svg"],
  ["https://avatar.vercel.sh/File", "/covers/digital.svg"],
  [/https:\/\/images\.unsplash\.com\/photo-1650804068570[^"]*/g, drawing("8 8", "fde68a", "d97706", "M0 8 8 0v8z")],
  [/https:\/\/images\.unsplash\.com\/photo-1610280777472[^"]*/g, drawing("8 8", "c7d2fe", "4338ca", "M4 1l3 6H1z")],
  [/https:\/\/images\.unsplash\.com\/photo-1602146057681[^"]*/g, drawing("8 8", "99f6e4", "0f766e", "M2 2h4v4H2z")],
  [/https:\/\/images\.unsplash\.com\/photo-1465869185982[^"]*/g, drawing("30 40", "fed7aa", "c2410c", "M0 30l10-9 8 6 12-12v25H0z")],
  [/https:\/\/images\.unsplash\.com\/photo-1548516173[^"]*/g, drawing("30 40", "bfdbfe", "1d4ed8", "M15 8l11 22H4z")],
  [/https:\/\/images\.unsplash\.com\/photo-1494337480532[^"]*/g, drawing("30 40", "d9f99d", "4d7c0f", "M5 12h20v16H5z")],
  [/https:\/\/images\.unsplash\.com\/photo-1604076850742[^"]*/g, "/covers/dunes.svg"],
  [/https:\/\/images\.unsplash\.com\/photo-1534088568595[^"]*/g, "/covers/midnight.svg"],
  [/https:\/\/images\.unsplash\.com\/photo-1629968417841[^"]*/g, "/covers/type.svg"],
  [/https:\/\/images\.unsplash\.com\/photo-1637325258040[^"]*/g, "/covers/paper.svg"],
  ["Photo by mymind on Unsplash", "Dunes at sunset"],
  [/,?\n\s*credit: "[^"]* on Unsplash"/g, ""],
];

const texts: [string | RegExp, string][] = [
  ["Evil Corp.", "Acme Labs"],
  ["shadcn-ui/ui", "eDonec/statosphere-ui"],
  [/name: "shadcn",(\s*)email: "m@example\.com"/g, 'name: "Amira Haddad",$1email: "amira@example.com"'],
  [/((?:font-semibold|truncate font-medium|leading-none font-medium)">)shadcn</g, "$1Amira Haddad<"],
  ["m@shadcn.com", "amira@example.com"],
  ["m@gmail.com", "amira@work.example.com"],
  ["example@gmail.com", "amira@example.com"],
  ["john@doe.com", "jonas@example.com"],
  ["john@example.com", "jonas@example.com"],
  ["artist@studio.inc", "diego@example.com"],
  ["julianduryea_music", "diego_music"],
  ["@company.com", "@company.example.com"],
  ["https://yoursite.com", "https://yoursite.example.com"],
  ["https://app.co/", "https://app.example.com/"],
  ["Netflix Subscription", "Streaming Subscription"],
  ["Uber Technologies", "Taxi Ride"],
  ["Whole Foods Market", "Corner Market"],
  ["Blue Bottle Coffee", "Harbor Coffee"],
  ["STRIPE_SECRET", "PAYMENT_SECRET"],
  ["Stripe Payout", "Client Payout"],
  ["ChatGPT", "the assistant"],
  ["interview-sofia-coppola-clip1", "interview-clip1"],
  ["Director Sofia Coppola", "A Film Director"],
  ["Photo by ${artwork.artist}", "Art by ${artwork.artist}"],
  [/Photo by(\{" "\}\s*<span class(?:Name)?="font-semibold)/g, "Art by$1"],
  ['"Next.js"', '"Northstar"'],
  ['"SvelteKit"', '"Sailcloth"'],
  ['"Nuxt.js"', '"Nutshell"'],
  ['"Remix"', '"Riverbed"'],
  ['"Astro"', '"Almanac"'],
  ['value="pedro"', 'value="diego"'],
  ['value="colm"', 'value="jonas"'],
  ['"pedro"', '"diego"'],
  [/\bpedro:/g, "diego:"],
  [/\bcolm:/g, "jonas:"],
  [/\bt\.pedro\b/g, "t.diego"],
  [/\bt\.colm\b/g, "t.jonas"],
  ["alex@example.com", "petra@example.com"],
  ["sam@example.com", "samuel@example.com"],
  ['"sarah"', '"mei"'],
  ['"marcus"', '"diego"'],
  ['"emily"', '"clara"'],
  ['"david"', '"hana"'],
  [/label: "React",(\s*)value: "react"/g, 'label: "Rosewood",$1value: "rosewood"'],
  [/label: "Vue",(\s*)value: "vue"/g, 'label: "Vista",$1value: "vista"'],
  [/label: "Angular",(\s*)value: "angular"/g, 'label: "Anchor",$1value: "anchor"'],
  [/label: "Svelte",(\s*)value: "svelte"/g, 'label: "Sailcloth",$1value: "sailcloth"'],
  [/label: "Solid",(\s*)value: "solid"/g, 'label: "Slate",$1value: "slate"'],
  [/label: "Preact",(\s*)value: "preact"/g, 'label: "Pebble",$1value: "pebble"'],
  ['value: "next.js"', 'value: "northstar"'],
  [/(first-name[^>]*placeholder=)"Jordan"/g, '$1"Hana"'],
  [/(last-name[^>]*placeholder=)"Lee"/g, '$1"Kim"'],
];

const rightToLeft: [RegExp, string][] = [
  [/Diego Morales/g, "Omar Benali"],
  [/Jonas Weber|Mei Tanaka/g, "Amira Haddad"],
  [/(?<=[vV]alue="@?|")diego(?=")/g, "omar"],
  [/\bdiego:/g, "omar:"],
  [/\bt\.diego\b/g, "t.omar"],
  [/(?<=[vV]alue=")jonas(?=")/g, "amira"],
  [/\bjonas:/g, "amira:"],
  [/\bt\.jonas\b/g, "t.amira"],
];

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const mail = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "");
const replace = (text: string, [from, to]: [string | RegExp, string]) =>
  typeof from === "string" ? text.replaceAll(from, () => to) : text.replace(from, to);

const tokens = new RegExp(`(?<=["'@>\\s/])@?(${Object.keys(handles).join("|")})(?=["'<]|\\.png|\\n)`, "gi");

export function recast(source: string, file = ""): string {
  let text = [...pictures, ...texts].reduce(replace, source);
  for (const [name, handle] of Object.entries(names)) {
    const { name: ours } = cast[handle]!;
    const [first, last] = name.toLowerCase().split(" ") as [string, string];
    text = text
      .replace(new RegExp(`\\b(?:${mail(name)}|${escaped(`${first}.${last}`)})@(?:example|acme)\\.com`, "g"), `${handle}@example.com`)
      .replace(new RegExp(`${escaped(name)}(?!\\w)`, "g"), ours);
  }
  text = text
    .replace(new RegExp(`\\b(${Object.keys(handles).join("|")})@(?:vercel|example)\\.com`, "g"), (_, handle: string) => `${handles[handle]}@example.com`)
    .replace(/https:\/\/github\.com\/(\w+)\.png/g, (whole, handle: string) => (handles[handle] ? `/avatars/${handles[handle]}.svg` : whole))
    .replace(/https:\/\/github\.com\/(\$\{\w+\})\.png/g, "/avatars/$1.svg")
    .replaceAll("/avatars/shadcn.jpg", "/avatars/amira.svg")
    .replaceAll("/avatars/03.png", "/avatars/amira.svg")
    .replace(/(alt=")shadcn"/gi, '$1Amira Haddad"')
    .replace(tokens, (whole, handle: string) => (whole.startsWith("@") ? "@" : "") + handles[handle.toLowerCase()]!)
    .replace(/(\/avatars\/(\w+)\.svg"[^<]*<AvatarFallback[^>]*>\s*)[A-Z]{2}(?=\s*<)/g, (_, before: string, handle: string) => before + cast[handle]!.initials)
    .replace(/(>\s*)(CN|LR|ER|PP|JZ)(?=\s*<)/g, (_, before: string, letters: string) => before + initials[letters]);
  if (!/-rtl\b/.test(file)) return text;
  for (const [from, to] of rightToLeft) text = text.replace(from, to);
  const arabic = text.indexOf("\n  ar: {");
  const tail = people.reduce((rest, { name, arabic: own }) => (own ? rest.replaceAll(name, own) : rest), text.slice(arabic));
  return arabic < 0 ? text : text.slice(0, arabic) + tail;
}
