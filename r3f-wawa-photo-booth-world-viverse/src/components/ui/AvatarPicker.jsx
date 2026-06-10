import { useViverseAvatarList, useViverseProfile } from "@react-three/viverse";
import useWorld from "../../hooks/useWorld";
import { SAMPLE_AVATAR_LIST } from "../../sampleData";
import { MenuPanel } from "./MenuPanel";

export function AvatarPicker() {
  const avatarList = useViverseAvatarList() || SAMPLE_AVATAR_LIST;

  const setAvatar = useWorld((state) => state.setAvatar);
  const avatar = useWorld((state) => state.avatar);
  const user = useViverseProfile();

  const avatarPickerOpened =
    useWorld((state) => state.menuPanelOpened) === "avatar";
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);

  return (
    <MenuPanel
      title="Avatar"
      description="Choose an avatar from your VIVERSE account."
      visible={avatarPickerOpened}
      onClose={() => setMenuPanelOpened(null)}
    >
      <div className="flex gap-4 p-4 flex-wrap">
        {avatarList?.map((avatarData, idx) => (
          <div
            key={avatarData.id}
            className={`cursor-pointer rounded-2xl bg-zinc-900/50 overflow-hidden border border-zinc-300/30 transition-all duration-300 ${
              avatar?.id === avatarData.id ||
              (!avatar && user?.activeAvatar?.id === avatarData.id)
                ? "ring-2 ring-white"
                : "opacity-80 hover:opacity-100 hover:scale-110"
            }`}
            onClick={() => setAvatar(avatarData)}
          >
            <img src={avatarData.headIconUrl} className="w-20 object-cover" />
          </div>
        ))}
      </div>
    </MenuPanel>
  );
}
