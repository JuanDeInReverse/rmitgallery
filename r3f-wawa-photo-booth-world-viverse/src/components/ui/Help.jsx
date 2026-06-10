import useWorld from "../../hooks/useWorld";
import { MenuPanel } from "./MenuPanel";

export function Help() {
  const helpOpen = useWorld((state) => state.menuPanelOpened) === "help";
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);

  return (
    <div className="z-10 fixed bottom-4 left-4 flex gap-4">
      <MenuPanel
        title={<>Welcome to the Gallery!</>}
        description="Discover what you can do here."
        visible={helpOpen}
        onClose={() => setMenuPanelOpened(null)}
      >
        <p className="p-4 leading-relaxed">
          This is an infinite gallery you can freely explore. Every room holds
          artworks uploaded by visitors from all over the world.
          <br />
          <br />
          Walk up to a frame to see its <b>details</b> (title, artist,
          technique...) and read the <b>post-its</b> people have left on it.
          <br />
          <br />
          Found an empty frame? Hit <b>Upload artwork</b> to hang your own image
          and fill in its info.
          <br />
          <br />
          Leave a message on any artwork using the <b>post-its</b> panel on the
          right.
          <br />
          <br />
          (Optional) You can still open the <b>photo booth</b> with the{" "}
          <b>B</b> button to take a fun selfie with your avatar.
        </p>
      </MenuPanel>
    </div>
  );
}
