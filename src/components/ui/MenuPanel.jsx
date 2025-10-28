import { IoMdClose } from "react-icons/io";
import { twMerge } from "tailwind-merge";
import useWorld from "../../hooks/useWorld";

export const MenuPanel = ({
  children,
  title,
  description,
  visible,
  onClose,
  className,
}) => {
  const mode = useWorld((state) => state.mode);
  return (
    <div
      className={twMerge(
        "fixed -translate-x-1/2 left-1/2 w-full max-w-2xl max-h-[80dvh] right-0 bg-gradient-to-br from-gray-500/50 to-gray-900/40 backdrop-blur-md pointer-events-auto  transition-all duration-300 flex flex-col text-white rounded-2xl outline  outline-zinc-300/50",
        visible ? "opacity-100" : "opacity-0 pointer-events-none scale-80",
        mode === "photo" ? "bottom-40" : "bottom-24",
        className
      )}
    >
      <div className="flex select-none items-center justify-between p-4 border-b border-zinc-300/50">
        <div>
          <h2 className="font-bold text-center text-2xl flex items-center gap-2 ">
            {title}
          </h2>
          <p className="opacity-60">{description}</p>
        </div>
        <button
          onClick={onClose}
          className="text-3xl opacity-80 hover:opacity-100 cursor-pointer transition-all hover:scale-110"
        >
          <IoMdClose />
        </button>
      </div>
      <div className={`flex-1 flex-col overflow-y-auto scheme-light`}>
        {children}
      </div>
    </div>
  );
};
