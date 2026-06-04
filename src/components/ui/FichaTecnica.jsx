import { twMerge } from "tailwind-merge";
import useWorld from "../../hooks/useWorld";

const Row = ({ label, value }) =>
  value ? (
    <div className="flex flex-col">
      <dt className="text-[10px] uppercase tracking-wide opacity-50">{label}</dt>
      <dd className="text-sm">{value}</dd>
    </div>
  ) : null;

export const FichaTecnica = () => {
  const mode = useWorld((state) => state.mode);
  const hoveredFrame = useWorld((state) => state.hoveredFrame);
  const gridPosition = useWorld((state) => state.gridPosition);
  const artworks = useWorld((state) => state.artworks);

  const key = `${gridPosition.x},${gridPosition.y}`;
  const art = hoveredFrame ? artworks[key]?.[hoveredFrame] : null;
  const visible = mode === "explore" && !!art;

  return (
    <div
      className={twMerge(
        "fixed left-4 top-1/2 -translate-y-1/2 w-72 max-w-[80vw] p-5 rounded-2xl text-white pointer-events-auto",
        "bg-gradient-to-br from-gray-500/50 to-gray-900/40 backdrop-blur-md outline outline-zinc-300/50",
        "transition-all duration-300",
        visible
          ? "opacity-100"
          : "opacity-0 pointer-events-none -translate-x-4 scale-95"
      )}
    >
      {art && (
        <>
          <h2 className="text-xl font-bold leading-tight">
            {art.title || "Untitled"}
          </h2>
          {art.artist && (
            <p className="text-sm opacity-80 mb-3">{art.artist}</p>
          )}
          <dl className="flex flex-col gap-2">
            <Row label="Technique" value={art.technique} />
            <Row label="Year" value={art.year} />
            <Row label="Dimensions" value={art.dimensions} />
          </dl>
          {art.ownerName && (
            <p className="mt-4 text-[11px] opacity-50">
              Uploaded by {art.ownerName}
            </p>
          )}
        </>
      )}
    </div>
  );
};
