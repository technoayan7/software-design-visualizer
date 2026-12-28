import { PARTS } from "../../../journey/ai";
import { GUIDE } from "../../../journey/aiGuide";
import { VIEW_INFO } from "../../../lib/pages";
import { aiAssistantUrl } from "../../../lib/site";
import { CATEGORY_META } from "../../../lib/theme";
import { PartsJourney } from "../PartsJourney";
import { aiShow } from "./show";

export default function AiAssistant() {
  return <PartsJourney parts={PARTS} showOf={aiShow} guide={GUIDE} below="The files and the theory" color={CATEGORY_META.agents.color} title={VIEW_INFO.aiAssistant.title} urlOf={aiAssistantUrl} />;
}
