import { SVG_DEFS } from "@/lib/illustrations";

export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: SVG_DEFS }} />
  );
}
