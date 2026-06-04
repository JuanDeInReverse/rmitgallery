import { useFrame, useThree } from "@react-three/fiber";
import { SimpleCharacter } from "@react-three/viverse";
import { Suspense, useEffect, useRef } from "react";
import useWorld from "../hooks/useWorld";

import { Vector3 } from "three";
import { InfiniteWorld } from "./InfiniteWorld";
import { PhotoBooth } from "./PhotoBooth";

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
      <PhotoBooth visible={mode === "photo"} />
    </>
  );
};
