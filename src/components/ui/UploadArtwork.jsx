import { useViverseProfile } from "@react-three/viverse";
import { useEffect, useRef, useState } from "react";
import { CgSpinner } from "react-icons/cg";
import { FaPlus } from "react-icons/fa";
import { IoMdClose } from "react-icons/io";
import { twMerge } from "tailwind-merge";
import useWorld from "../../hooks/useWorld";
import { useInputGuard } from "../../hooks/useInputGuard";

const EMPTY = {
  title: "",
  artist: "",
  technique: "",
  year: "",
  dimensions: "",
  ownerName: "",
};

export const UploadArtwork = () => {
  const mode = useWorld((state) => state.mode);
  const hoveredFrame = useWorld((state) => state.hoveredFrame);
  const gridPosition = useWorld((state) => state.gridPosition);
  const artworks = useWorld((state) => state.artworks);
  const uploadArtwork = useWorld((state) => state.uploadArtwork);
  const uploading = useWorld((state) => state.uploading);
  const guard = useInputGuard();
  const profile = useViverseProfile();

  const key = `${gridPosition.x},${gridPosition.y}`;
  const art = hoveredFrame ? artworks[key]?.[hoveredFrame] : null;
  const canUpload = mode === "explore" && !!hoveredFrame && !art;

  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const fileInputRef = useRef();

  // Reset the form whenever the target frame changes or is no longer uploadable.
  useEffect(() => {
    setOpen(false);
    setFields(EMPTY);
    setFile(null);
  }, [key, hoveredFrame, art]);

  const set = (field) => (e) =>
    setFields((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!file || uploading) return;
    await uploadArtwork({
      ...fields,
      ownerName: fields.ownerName || profile?.name || "",
      file,
    });
    // On success realtime repopulates `artworks` and this panel auto-hides.
  };

  if (!canUpload) return null;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto bg-white text-black rounded-2xl px-5 py-3 flex items-center gap-2 text-sm uppercase font-bold cursor-pointer shadow-lg hover:scale-105 transition-transform"
      >
        <FaPlus /> Upload artwork
      </button>
    );
  }

  return (
    <div
      className={twMerge(
        "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 max-w-[90vw] max-h-[85dvh] flex flex-col rounded-2xl text-white pointer-events-auto",
        "bg-gradient-to-br from-gray-500/50 to-gray-900/40 backdrop-blur-md outline outline-zinc-300/50"
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-zinc-300/50">
        <h2 className="font-bold text-lg">Upload artwork</h2>
        <button
          onClick={() => setOpen(false)}
          className="text-2xl opacity-80 hover:opacity-100 cursor-pointer"
        >
          <IoMdClose />
        </button>
      </div>

      <form
        onSubmit={submit}
        className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scheme-light"
      >
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full aspect-video rounded-lg border-2 border-dashed border-white/40 flex items-center justify-center overflow-hidden cursor-pointer hover:border-white/70 transition-colors"
        >
          {file ? (
            <img
              src={URL.createObjectURL(file)}
              alt="preview"
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="opacity-60 text-sm">Choose an image</span>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <Field guard={guard} placeholder="Title" value={fields.title} onChange={set("title")} />
        <Field guard={guard} placeholder="Artist" value={fields.artist} onChange={set("artist")} />
        <Field guard={guard} placeholder="Technique" value={fields.technique} onChange={set("technique")} />
        <div className="flex gap-3">
          <Field guard={guard} placeholder="Year" value={fields.year} onChange={set("year")} />
          <Field guard={guard} placeholder="Dimensions" value={fields.dimensions} onChange={set("dimensions")} />
        </div>
        <Field
          guard={guard}
          placeholder="Your name (uploader)"
          value={fields.ownerName}
          onChange={set("ownerName")}
        />

        <button
          type="submit"
          disabled={!file || uploading}
          className="mt-1 bg-white text-black rounded-lg px-4 py-2 text-sm uppercase font-bold cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {uploading && <CgSpinner className="animate-spin" />}
          {uploading ? "Uploading..." : "Hang in the gallery"}
        </button>
      </form>
    </div>
  );
};

const Field = ({ guard, ...props }) => (
  <input
    {...guard}
    {...props}
    maxLength={200}
    className="w-full rounded-lg bg-white/90 text-black p-2 text-sm outline-none"
  />
);
