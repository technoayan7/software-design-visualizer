import { aiAssistantUrl, foodOrderUrl, productionUrl, zoomUrl } from "../../lib/site";
import type { PictureCardProps } from "../layout/PictureCard";
import { ZoomPicture } from "../zoom/ZoomPicture";
import { JourneyPicture } from "./JourneyPicture";

const foodOrder = () => import("./foodOrderShow").then((m) => m.foodOrderShow(false));
const production = () => import("./production/show").then((m) => m.wholeShow());
const aiAssistant = () => import("./ai/show").then((m) => m.wholeAiShow());

/** The journeys, easiest first. */
export const JOURNEY_CARDS = {
  foodOrder: {
    title: "What happens when you order food",
    text: "One tap on your phone, and seven parts start to work. Follow the light to the kitchen and back. Then switch the kitchen off.",
    href: foodOrderUrl(),
    picture: <JourneyPicture load={foodOrder} />,
    bleed: true,
  },
  aiAssistant: {
    title: "How an AI assistant works",
    text: "Mia asks a shop's AI for a new lamp. See how it reads, looks things up, asks a person and gets tested. Then try to trick it.",
    href: aiAssistantUrl(),
    picture: <JourneyPicture load={aiAssistant} />,
    bleed: true,
  },
  production: {
    title: "How real software runs",
    text: "Change one line of code, and follow it until a customer sees it. Nine short parts, with the real files to take with you.",
    href: productionUrl(),
    picture: <JourneyPicture load={production} />,
    bleed: true,
  },
  zoom: {
    title: "Fly inside a payment system",
    text: "Start with the whole system. Go into one box, and then into its code. See where each idea is really used.",
    href: zoomUrl(),
    picture: <ZoomPicture />,
  },
} satisfies Record<string, PictureCardProps>;
