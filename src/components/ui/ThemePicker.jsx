import { MdOutlineInvertColors } from "react-icons/md";
import useWorld, { themes } from "../../hooks/useWorld";
import { MenuPanel } from "./MenuPanel";

export function ThemePicker() {
  const themePickerOpened =
    useWorld((state) => state.menuPanelOpened) === "theme";
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);
  const currentTheme = useWorld((state) => state.theme);
  const setTheme = useWorld((state) => state.setTheme);

  return (
    <div className="z-10 fixed bottom-4 left-4 flex gap-4">
      <MenuPanel
        title={
          <>
            <MdOutlineInvertColors />
            Theme Picker
          </>
        }
        description="Choose the perfect background theme for your photo."
        visible={themePickerOpened}
        onClose={() => setMenuPanelOpened(null)}
      >
        <div className="flex flex-col gap-4 p-4">
          {themes?.map((theme, idx) => (
            <div
              key={idx}
              className={`cursor-pointer rounded-2xl bg-gray-500/50 overflow-hidden border border-zinc-300/30 transition-all duration-300 p-2 flex items-center gap-2 ${
                currentTheme.name === theme.name
                  ? "ring-2 ring-white"
                  : "opacity-80 hover:opacity-100"
              }`}
              onClick={() => setTheme(theme)}
            >
              <div
                className={"w-16 h-16 rounded-2xl"}
                style={{
                  backgroundImage: `linear-gradient(to top, ${theme.from}, ${theme.to})`,
                }}
              />
              <div className="flex flex-col">
                <p className="font-semibold">{theme.name}</p>
              </div>
            </div>
          ))}
        </div>
      </MenuPanel>
    </div>
  );
}
