import { useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { useInputGuard } from "../../hooks/useInputGuard";
import useMultiplayer from "../../hooks/useMultiplayer";

export const ChatPanel = () => {
  const status = useMultiplayer((s) => s.status);
  const messages = useMultiplayer((s) => s.messages);
  const sendChat = useMultiplayer((s) => s.sendChat);
  const selfId = useMultiplayer((s) => s.selfId);
  const selfName = useMultiplayer((s) => s.selfName);
  const setSelfName = useMultiplayer((s) => s.setSelfName);
  const commitProfile = useMultiplayer((s) => s.commitProfile);
  const guard = useInputGuard();

  const [text, setText] = useState("");
  const [open, setOpen] = useState(true);
  const logRef = useRef();

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, open]);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendChat(text);
    setText("");
  };

  // Only show once multiplayer is live.
  if (status !== "connected") return null;

  return (
    <div className="fixed bottom-4 left-4 w-80 max-w-[80vw] pointer-events-auto z-20">
      <div className="flex items-center justify-between mb-1">
        <button
          onClick={() => setOpen((o) => !o)}
          className="text-xs uppercase font-bold text-white/80 hover:text-white bg-black/30 backdrop-blur rounded-lg px-2 py-1 cursor-pointer"
        >
          💬 Chat {open ? "▾" : "▸"}
        </button>
      </div>

      {open && (
        <div className="rounded-2xl bg-gradient-to-br from-gray-500/40 to-gray-900/50 backdrop-blur-md outline outline-zinc-300/40 text-white flex flex-col overflow-hidden">
          <div
            ref={logRef}
            className="h-44 overflow-y-auto p-3 flex flex-col gap-1 text-sm scheme-light"
          >
            {messages.length === 0 && (
              <p className="opacity-50 text-xs text-center my-auto">
                Say hi to other visitors 👋
              </p>
            )}
            {messages.map((m, i) => (
              <p key={i} className="break-words leading-snug">
                <span
                  className={twMerge(
                    "font-bold",
                    m.id === selfId ? "text-emerald-300" : "text-sky-300"
                  )}
                >
                  {m.name}:
                </span>{" "}
                <span className="opacity-95">{m.text}</span>
              </p>
            ))}
          </div>

          <form
            onSubmit={submit}
            className="border-t border-zinc-300/30 p-2 flex flex-col gap-2"
          >
            <input
              {...guard}
              onBlur={(e) => {
                guard.onBlur(e);
                commitProfile(); // publish chosen name to others' avatar tags
              }}
              value={selfName}
              onChange={(e) => setSelfName(e.target.value)}
              maxLength={24}
              placeholder="Your name"
              className="w-full rounded-lg bg-white/15 px-2 py-1 text-xs outline-none placeholder:text-white/40"
            />
            <div className="flex gap-2">
              <input
                {...guard}
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={300}
                placeholder="Type a message..."
                className="flex-1 rounded-lg bg-white/90 text-black px-2 py-1.5 text-sm outline-none"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="bg-white text-black rounded-lg px-3 text-xs uppercase font-bold cursor-pointer disabled:opacity-40"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
