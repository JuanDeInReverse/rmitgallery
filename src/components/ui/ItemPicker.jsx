import { GiPointyHat } from "react-icons/gi";
import { LiaTimesSolid } from "react-icons/lia";
import useWorld, { items } from "../../hooks/useWorld";
import { MenuPanel } from "./MenuPanel";

export function ItemPicker() {
  const itemPickerOpened =
    useWorld((state) => state.menuPanelOpened) === "item";
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);
  const currentItem = useWorld((state) => state.item);
  const setItem = useWorld((state) => state.setItem);

  return (
    <div className="z-10 fixed bottom-4 left-4 flex gap-4">
      <MenuPanel
        title={
          <>
            <GiPointyHat />
            Item Picker
          </>
        }
        description="Choose an item you want to wear in your photo."
        visible={itemPickerOpened}
        onClose={() => setMenuPanelOpened(null)}
      >
        <div className="grid grid-cols-3 gap-4 p-4">
          <div
            className={`cursor-pointer rounded-2xl bg-gray-500/50 overflow-hidden border border-zinc-300/30 transition-all duration-300 p-2 flex flex-col items-start gap-2 ${
              !currentItem
                ? "ring-2 ring-white"
                : "opacity-80 hover:opacity-100"
            }`}
            onClick={() => setItem(null)}
          >
            <div className="w-full aspect-square object-cover rounded-2xl items-center justify-center flex bg-zinc-800">
              <LiaTimesSolid className="text-3xl" />
            </div>
            <p className="font-semibold">None</p>
          </div>
          {items?.map((item, idx) => (
            <div
              key={idx}
              className={`cursor-pointer rounded-2xl bg-gray-500/50 overflow-hidden border border-zinc-300/30 transition-all duration-300 p-2 flex flex-col items-start gap-2 ${
                currentItem?.model === item.model
                  ? "ring-2 ring-white"
                  : "opacity-80 hover:opacity-100"
              }`}
              onClick={() => setItem(item)}
            >
              <img
                src={item.thumbnail}
                className="w-full aspect-square object-cover  rounded-2xl"
              />
              <div className="flex flex-col">
                <p className="font-semibold">{item.name}</p>
                <a
                  className="opacity-60 hover:underline text-sm"
                  target="_blank"
                  href={item.attributionLink}
                >
                  {item.attribution}
                </a>
              </div>
            </div>
          ))}
        </div>
      </MenuPanel>
    </div>
  );
}
