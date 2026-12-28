import { PARTS } from "../../../journey/production";
import { GUIDE } from "../../../journey/productionGuide";
import { VIEW_INFO } from "../../../lib/pages";
import { productionUrl } from "../../../lib/site";
import { CATEGORY_META } from "../../../lib/theme";
import { PartsJourney } from "../PartsJourney";
import { productionShow } from "./show";

export default function Production() {
  return <PartsJourney parts={PARTS} showOf={productionShow} guide={GUIDE} below="The files and the theory" color={CATEGORY_META.orchestration.color} title={VIEW_INFO.production.title} urlOf={productionUrl} />;
}
