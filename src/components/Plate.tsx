import { plate as getPlate, type Framing } from "../plates";

const base = import.meta.env.BASE_URL;

/**
 * A public-domain plate on its mount. Charts can be framed as a zoomed
 * detail; engravings are shown whole. The caption always carries the credit.
 */
export function Plate({
  framing,
  variant,
  caption = true,
  eager = false,
}: {
  framing: Framing;
  variant: "hero" | "tile" | "lesson" | "thumb" | "credit";
  caption?: boolean;
  eager?: boolean;
}) {
  const p = getPlate(framing.id);
  const zoom = framing.zoom ?? 1;
  const isDetail = zoom > 1 || !!framing.focus;
  return (
    <figure className={`plate plate-${variant}`} data-kind={p.kind} data-detail={isDetail || undefined}>
      <div className="plate-mount">
        <img
          src={`${base}${p.src}`}
          alt={p.caption}
          width={p.width}
          height={p.height}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          style={
            isDetail
              ? {
                  objectFit: "cover",
                  objectPosition: framing.focus ?? "50% 50%",
                  transform: zoom > 1 ? `scale(${zoom})` : undefined,
                  transformOrigin: framing.focus ?? "50% 50%",
                }
              : undefined
          }
        />
      </div>
      {caption && (
        <figcaption>
          <span className="plate-caption">
            {p.caption}
            {isDetail ? " (detail)" : ""}
          </span>
          <span className="plate-credit">
            {p.artist}, {p.date}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
