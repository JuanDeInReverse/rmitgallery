import {
  useViverseAuth,
  useViverseLogin,
  useViverseProfile,
} from "@react-three/viverse";
import { useCallback, useEffect } from "react";
import { CgSpinner } from "react-icons/cg";
import { FaCameraRetro } from "react-icons/fa";
import { GiPointyHat } from "react-icons/gi";
import { IoIosExit } from "react-icons/io";
import { IoHelp } from "react-icons/io5";
import { MdEmojiPeople, MdOutlineInvertColors } from "react-icons/md";
import { PiRankingLight } from "react-icons/pi";
import { twMerge } from "tailwind-merge";
import useWorld from "../../hooks/useWorld";
import { IS_DEV } from "../../sampleData";
import { AvatarPicker } from "./AvatarPicker";
import { ChatPanel } from "./ChatPanel";
import { FichaTecnica } from "./FichaTecnica";
import { Help } from "./Help";
import { ItemPicker } from "./ItemPicker";
import { Leaderboard } from "./Leaderboard";
import { PosePicker } from "./PosePicker";
import { PostitsPanel } from "./PostitsPanel";
import { ThemePicker } from "./ThemePicker";
import { UploadArtwork } from "./UploadArtwork";

export const UI = () => {
  const authState = useViverseAuth();
  const setupGameDashboard = useWorld((state) => state.setupGameDashboard);
  useEffect(() => {
    if (authState && authState.access_token) {
      setupGameDashboard(authState.access_token);
    }
  }, [authState, setupGameDashboard]);

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      <Help />
      <PhotoFrame />
      <MenuButtons />
      <AvatarPicker />
      <Leaderboard />
      <FichaTecnica />
      <PostitsPanel />
      <UploadArtwork />
      <ChatPanel />
      <PosePicker />
      <ItemPicker />
      <ThemePicker />
    </div>
  );
};

const MenuButtons = () => {
  const avatar = useWorld((state) => state.avatar);
  const user = useViverseProfile() || {
    name: "Anonymous",
    activeAvatar: { headIconUrl: "https://picsum.photos/200" },
    anonymous: true,
  };
  const login = useViverseLogin();

  const mode = useWorld((state) => state.mode);
  const setMode = useWorld((state) => state.setMode);
  const saveScreenshotAndUpload = useWorld(
    (state) => state.saveScreenshotAndUpload
  );
  const exit = useCallback(() => {
    setMode("explore");
    setMenuPanelOpened(null);
  }, [setMode]);
  const takePicture = useCallback(() => {
    saveScreenshotAndUpload(user);
  }, [user]);
  const setMenuPanelOpened = useWorld((state) => state.setMenuPanelOpened);
  const uploading = useWorld((state) => state.uploading);

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 flex mb-4  flex-col gap-4 pointer-events-none ">
      {/* p-4 rounded-2xl bg-white/10 border border-white/30 backdrop-blur-lg */}
      {uploading ? (
        <CgSpinner className="text-xl animate-spin text-white" />
      ) : (
        <>
          <div className="flex items-center gap-4">
            {mode === "explore" && (
              <>
                {user.anonymous && (
                  <MenuButton
                    onClick={login}
                    className={"text-xs w-auto px-4 uppercase font-black"}
                  >
                    Login
                  </MenuButton>
                )}
              </>
            )}
            {(!user.anonymous || IS_DEV) && (
              <MenuButton
                onClick={() => setMenuPanelOpened("avatar")}
                shortcut={"C"}
              >
                <img
                  src={avatar?.headIconUrl || user.activeAvatar.headIconUrl}
                  className="w-full h-full rounded-2xl"
                />
              </MenuButton>
            )}
            {mode === "explore" && (
              <>
                <MenuButton
                  onClick={() => setMenuPanelOpened("leaderboard")}
                  shortcut={"L"}
                >
                  <PiRankingLight />
                </MenuButton>
                <MenuButton
                  onClick={() => setMenuPanelOpened("help")}
                  shortcut={"H"}
                >
                  <IoHelp />
                </MenuButton>
                <MenuButton onClick={() => setMode("photo")} shortcut={"B"}>
                  <FaCameraRetro />
                </MenuButton>
              </>
            )}
            {mode === "photo" && (
              <>
                <MenuButton
                  onClick={() => setMenuPanelOpened("pose")}
                  shortcut={"P"}
                >
                  <MdEmojiPeople />
                </MenuButton>
                <MenuButton
                  onClick={() => setMenuPanelOpened("item")}
                  shortcut={"I"}
                >
                  <GiPointyHat />
                </MenuButton>
                <MenuButton
                  onClick={() => setMenuPanelOpened("theme")}
                  shortcut={"F"}
                >
                  <MdOutlineInvertColors />
                </MenuButton>
                <MenuButton onClick={exit} shortcut={"Q"}>
                  <IoIosExit />
                </MenuButton>
              </>
            )}
          </div>
          {mode === "photo" && (
            <MenuButton
              onClick={takePicture}
              shortcut={"E"}
              className={
                "bg-white text-black flex items-center w-auto px-2 gap-2"
              }
            >
              <FaCameraRetro />
              <span className="text-xs uppercase font-bold">Take Photo</span>
            </MenuButton>
          )}
        </>
      )}
    </div>
  );
};

const PhotoFrame = () => {
  const mode = useWorld((state) => state.mode);

  return (
    <div
      className={twMerge(
        "w-full h-full absolute  inset-0 pointer-events-none transition-opacity duration-500",
        mode === "photo" ? "" : "opacity-0"
      )}
    >
      <svg className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <mask id="squareMask">
            <rect width="100%" height="100%" fill="white" />
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="black"
              style={{
                width: "min(100vw, 100vh)",
                height: "min(100vw, 100vh)",
                x: "calc((100vw - min(100vw, 100vh)) / 2)",
                y: "calc((100vh - min(100vw, 100vh)) / 2)",
              }}
            />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="black" mask="url(#squareMask)" />
      </svg>
    </div>
  );
};

const MenuButton = ({ children, className, onClick, shortcut }) => {
  useEffect(() => {
    if (!shortcut || !onClick) return;
    const handleKeyDown = (e) => {
      // Ignore shortcuts while typing in a text field (post-it / upload form).
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") {
        return;
      }
      if (e.key.toLowerCase() === shortcut.toLowerCase()) {
        onClick();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcut, onClick]);

  return (
    <button
      className={twMerge(
        "bg-gray-500/30 border border-white/30 backdrop-blur-lg text-white rounded-2xl pointer-events-auto cursor-pointer opacity-90 hover:opacity-100 hover:scale-110 transition-all duration-300 text-3xl w-14 h-14 flex items-center justify-center shadow-black/20 shadow-md relative",
        className
      )}
      onClick={onClick}
    >
      {children}
      {!!shortcut && (
        <span className="absolute -top-1.5 -right-1.5 text-xs font-bold bg-zinc-900 w-5 h-5 flex items-center justify-center border border-white/30 rounded-sm z-10 text-white">
          {shortcut}
        </span>
      )}
    </button>
  );
};
