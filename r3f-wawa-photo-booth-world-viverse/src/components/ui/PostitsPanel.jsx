import { useViverseProfile } from "@react-three/viverse";
import { useEffect, useState } from "react";
import { CgSpinner } from "react-icons/cg";
import { twMerge } from "tailwind-merge";
import useWorld from "../../hooks/useWorld";
import { useInputGuard } from "../../hooks/useInputGuard";

const COLORS = ["#ffd166", "#06d6a0", "#ef476f", "#118ab2", "#f78c6b", "#c0c0ff"];

export const PostitsPanel = () => {
  const mode = useWorld((state) => state.mode);
  const hoveredFrame = useWorld((state) => state.hoveredFrame);
  const gridPosition = useWorld((state) => state.gridPosition);
  const artworks = useWorld((state) => state.artworks);
  const postits = useWorld((state) => state.postits);
  const addPostit = useWorld((state) => state.addPostit);
  const guard = useInputGuard();

  const profile = useViverseProfile();

  const key = `${gridPosition.x},${gridPosition.y}`;
  const art = hoveredFrame ? artworks[key]?.[hoveredFrame] : null;
  const notes = hoveredFrame ? postits[key]?.[hoveredFrame] || [] : [];
  const visible = mode === "explore" && !!art;

  const [message, setMessage] = useState("");
  const [author, setAuthor] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (profile?.name && !author) {
      setAuthor(profile.name);
    }
  }, [profile, author]);

  const submit = async (e) => {
    e.preventDefault();
    if (!message.trim() || sending) return;
    setSending(true);
    await addPostit({ message, author, color });
    setMessage("");
    setSending(false);
  };

  return (
    <div
      className={twMerge(
        "fixed right-4 top-1/2 -translate-y-1/2 w-80 max-w-[85vw] max-h-[80dvh] flex flex-col rounded-2xl text-white pointer-events-auto",
        "bg-gradient-to-br from-gray-500/50 to-gray-900/40 backdrop-blur-md outline outline-zinc-300/50",
        "transition-all duration-300",
        visible
          ? "opacity-100"
          : "opacity-0 pointer-events-none translate-x-4 scale-95"
      )}
    >
      <div className="p-4 border-b border-zinc-300/50">
        <h2 className="font-bold text-lg">Post-its</h2>
        <p className="opacity-60 text-xs">Leave a message about this artwork</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 scheme-light">
        {notes.length === 0 && (
          <p className="opacity-50 text-sm text-center py-6">
            No messages yet. Be the first!
          </p>
        )}
        {notes.map((n) => (
          <div
            key={n.id}
            className="rounded-lg p-3 text-black shadow-md"
            style={{ backgroundColor: n.color || "#ffd166" }}
          >
            <p className="text-sm whitespace-pre-wrap break-words">
              {n.message}
            </p>
            {n.author && (
              <p className="text-[11px] mt-1 opacity-70">— {n.author}</p>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={submit}
        className="p-4 border-t border-zinc-300/50 flex flex-col gap-2"
      >
        <textarea
          {...guard}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={500}
          rows={2}
          placeholder="Write your message..."
          className="w-full rounded-lg bg-white/90 text-black p-2 text-sm resize-none outline-none"
        />
        <input
          {...guard}
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          maxLength={100}
          placeholder="Your name (optional)"
          className="w-full rounded-lg bg-white/90 text-black p-2 text-sm outline-none"
        />
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={twMerge(
                  "w-6 h-6 rounded-full border-2 cursor-pointer transition-transform",
                  color === c
                    ? "border-white scale-110"
                    : "border-transparent opacity-70"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <button
            type="submit"
            disabled={!message.trim() || sending}
            className="bg-white text-black rounded-lg px-4 py-1.5 text-xs uppercase font-bold cursor-pointer disabled:opacity-40 flex items-center gap-2"
          >
            {sending && <CgSpinner className="animate-spin" />}
            Send
          </button>
        </div>
      </form>
    </div>
  );
};
