import { CgSpinner } from "react-icons/cg";
import { PiRankingLight } from "react-icons/pi";
import useWorld from "../../hooks/useWorld";
import { SAMPLE_LEADERBOARD } from "../../sampleData";
import { MenuPanel } from "./MenuPanel";

export const Leaderboard = () => {
  const leaderboard =
    useWorld((state) => state.leaderboard) || SAMPLE_LEADERBOARD;

  const leaderboardOpened =
    useWorld((state) => state.menuPanelOpened) === "leaderboard";
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);

  return (
    <MenuPanel
      title={
        <>
          <PiRankingLight /> Leaderboard
        </>
      }
      description={"Every picture you take gives you points!"}
      onClose={() => setMenuPanelOpened(null)}
      visible={leaderboardOpened}
    >
      <>
        {!leaderboard?.ranking.length && (
          <CgSpinner className="animate-spin m-auto text-4xl text-white/50" />
        )}
        {leaderboard?.ranking?.map((entry) => (
          <div
            key={entry.rank}
            className="flex flex-1 justify-between gap-2 p-4 border-b border-zinc-300/10"
          >
            <div className="flex gap-2 items-center">
              <span className="opacity-80 text-sm font-black">{`#${
                entry.rank + 1
              }`}</span>
              <span className="text-lg">{entry.name}</span>
            </div>
            <div className="flex-shrink-0 font-black">{entry.value}</div>
          </div>
        ))}
      </>
    </MenuPanel>
  );
};
