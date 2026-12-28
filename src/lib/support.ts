import { SITE_NAME } from "./site";

/**
 * How readers can support the site. Everything here is public: it's on the page and in the repository.
 * A way that is `null` is not shown, so fill in what you have.
 */
export const SUPPORT: { upi: UpiAccount | null; sponsors: string | null; coffee: string | null } = {
  /** Such as `{ id: "name@bank", name: "Name on the account" }`. Take an id without your phone number in it. */
  upi: { id: "ahmad.ayan.1@superyes", name: "Ayan Ahmad" },
  /** For cards from any country. Your GitHub name, once GitHub has accepted you: github.com/sponsors/name. */
  sponsors: null,
  /** Also for cards from any country. The last part of your Buy Me a Coffee address: "name" for buymeacoffee.com/name. */
  coffee: null,
};

/** People who sent a star and asked to be named here. The newest comes first. */
export const SUPPORTERS: string[] = [];

export interface UpiAccount {
  id: string;
  name: string;
}

export const coffeeUrl = (name: string) => `https://buymeacoffee.com/${name}`;
export const sponsorsUrl = (name: string) => `https://github.com/sponsors/${name}`;

/** Ways to pay by card, best one first: GitHub takes nothing from a tip. */
export const CARD_WAYS = [
  ...(SUPPORT.sponsors ? [{ name: "GitHub Sponsors", url: sponsorsUrl(SUPPORT.sponsors) }] : []),
  ...(SUPPORT.coffee ? [{ name: "Buy Me a Coffee", url: coffeeUrl(SUPPORT.coffee) }] : []),
];

export const canSupport = SUPPORT.upi !== null || CARD_WAYS.length > 0;

/** Opens a UPI app with the payment filled in. Without an amount, the reader types one. The note stays empty for them to write. */
export const upiUrl = ({ id, name }: UpiAccount, rupees?: number) => `upi://pay?pa=${id}&pn=${encodeURIComponent(name)}&cu=INR${rupees ? `&am=${rupees}.00` : ""}`;

export const AUTHOR = "Ayan Ahmad";

/** The page's own words. The build writes them into its HTML too. */
export const ABOUT = [
  `I'm a software engineer, and I build ${SITE_NAME} in my free time.`,
  "I wanted one place where you can see how software works: not only read about it, but play it, break it, and watch what happens. In the easiest words I can find, so that anyone can follow, and good enough to get you ready for an interview.",
  "Every lesson is free, with no account and no ads. The code is open source.",
];

export const PERKS = [
  { title: "A star with your name", text: "Write your name in the payment note, and I'll put it in the sky below. Without a note, your tip stays private." },
  { title: "A say in the next lesson", text: "Add the topic you want to the note. I build the ones people ask for most first." },
  { title: "A big thank you", text: "There is nothing to unlock: every lesson stays free for everyone, with or without a tip." },
];
