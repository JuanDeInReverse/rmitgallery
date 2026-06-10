import { useFrame, useThree } from "@react-three/fiber";
import {
  SimpleCharacter,
  useViverseActiveAvatar,
  useViverseProfile,
} from "@react-three/viverse";
import { Suspense, useEffect, useRef } from "react";
import useWorld from "../hooks/useWorld";
import useMultiplayer from "../hooks/useMultiplayer";

import { Vector3 } from "three";
import { InfiniteWorld } from "./InfiniteWorld";
import { PhotoBooth } from "./PhotoBooth";
import { RemotePlayers } from "./RemotePlayers";

const LIGHT_OFFSET = new Vector3(2, 5, 2);
const dummyVec = new Vector3();

export const Experience = () => {
  const avatar = useWorld((state) => state.avatar);
  const computeCharacterCell = useWorld((state) => state.computeCharacterCell);
  const mode = useWorld((state) => state.mode);
  const characterPosition = useWorld((state) => state.characterPosition);
  const inputFocused = useWorld((state) => state.inputFocused);

  const characterRef = useRef();
  const directionalLight = useRef();
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    scene.add(directionalLight.current.target);
  }, [directionalLight, scene]);

  const gl = useThree((state) => state.gl);
  const setGl = useWorld((state) => state.setGl); // Hack to have access to gl in the zustand store

  useEffect(() => {
    setGl(gl);
  }, [gl, setGl]);

  // Connect to VIVERSE multiplayer once on mount.
  const connect = useMultiplayer((state) => state.connect);
  const broadcast = useMultiplayer((state) => state.broadcast);
  const setSelfVrmUrl = useMultiplayer((state) => state.setSelfVrmUrl);
  const setSelfName = useMultiplayer((state) => state.setSelfName);
  const commitProfile = useMultiplayer((state) => state.commitProfile);
  const lastBroadcast = useRef(0);
  useEffect(() => {
    connect();
  }, [connect]);

  // Broadcast our real avatar: the logged-in VIVERSE avatar in production,
  // falling back to the locally selected sample avatar (dev / anonymous).
  const activeAvatar = useViverseActiveAvatar();
  useEffect(() => {
    const url = activeAvatar?.vrmUrl || avatar?.vrmUrl;
    if (url) setSelfVrmUrl(url);
  }, [activeAvatar, avatar, setSelfVrmUrl]);

  // Use the logged-in VIVERSE display name; anonymous visitors stay "Guest-…".
  // Don't override a name the user typed themselves in the chat.
  const profile = useViverseProfile();
  useEffect(() => {
    const name = profile?.name;
    if (name && useMultiplayer.getState().selfName.startsWith("Guest-")) {
      setSelfName(name);
      commitProfile();
    }
  }, [profile, setSelfName, commitProfile]);

  useFrame(({ camera }) => {
    if (characterRef.current) {
      computeCharacterCell(characterRef.current.position);

      // Make the light camera follow the character to always get shadows
      directionalLight.current.target.position.set(
        characterRef.current.position.x,
        characterRef.current.position.y,
        characterRef.current.position.z
      );
      dummyVec.copy(directionalLight.current.target.position);
      dummyVec.add(LIGHT_OFFSET);
      directionalLight.current.position.copy(dummyVec);

      // Throttled presence broadcast (~10 Hz): position + yaw.
      const now = performance.now();
      if (now - lastBroadcast.current > 100) {
        lastBroadcast.current = now;
        const p = characterRef.current.position;
        const yaw = characterRef.current.rotation?.y ?? 0;
        broadcast(p.x, p.y, p.z, yaw);
      }
    }
  });

  return (
    <>
      <directionalLight
        intensity={5}
        position={[-10, 10, -10]}
        castShadow
        shadow-mapSize-width={128}
        shadow-mapSize-height={128}
        shadow-bias={-0.0001}
        ref={directionalLight}
      />
      <ambientLight intensity={1} />
      {mode === "explore" && (
        <Suspense>
          <SimpleCharacter
            ref={characterRef}
            position={characterPosition}
            movement={inputFocused ? { walk: false, run: false } : undefined}
            model={
              avatar
                ? {
                    type: "vrm",
                    url: avatar?.vrmUrl,
                    castShadow: true,
                    receiveShadow: true,
                  }
                : undefined
            }
          />
        </Suspense>
      )}
      <InfiniteWorld visible={mode === "explore"} />
      <RemotePlayers />
      <PhotoBooth visible={mode === "photo"} />
    </>
  );
};
