import { Screen as SharedScreen, Shot } from "../../shared/media";
import { crops, screens, type CropName, type ScreenName } from "./screens";

/** A screen of this group by name. */
export function Screen({ name, alt }: { name: ScreenName; alt: string }) {
  return <SharedScreen {...screens[name]} alt={alt} />;
}

export function Crop({ name, alt }: { name: CropName; alt: string }) {
  return <Shot src={crops[name][0]} dark={crops[name][1]} alt={alt} />;
}
