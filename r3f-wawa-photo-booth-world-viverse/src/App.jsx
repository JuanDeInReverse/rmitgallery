import { Canvas } from "@react-three/fiber";
import { Viverse } from "@react-three/viverse";
import { Experience } from "./components/Experience";
import { UI } from "./components/ui/UI";
import useWorld from "./hooks/useWorld";

// VIVERSE login only works inside the VIVERSE iframe (it needs window.parent).
// On a standalone page (localhost dev, or hosting outside VIVERSE) passing a
// real clientId makes <Viverse> block on an SSO that never completes → blank
// screen. So only hand it the App ID when we're actually embedded in VIVERSE.
const inViverseIframe = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true; // cross-origin iframe access throws → we are embedded
  }
})();

const viverseClientId = inViverseIframe
  ? import.meta.env.VITE_VIVERSE_APP_ID || undefined
  : undefined;

function App() {
  return (
    <>
      <Viverse clientId={viverseClientId}>
        <UI />
        <Canvas
          shadows
          camera={{ position: [3, 3, 3], fov: 40 }}
          gl={{
            preserveDrawingBuffer: true,
          }}
          flat
        >
          <color attach="background" args={["#151118"]} />
          <DynamicFog />
          <Experience />
          {/* <EffectComposer>
            <Bloom luminanceThreshold={1} intensity={1.5} mipmapBlur />
          </EffectComposer> */}
        </Canvas>
      </Viverse>
    </>
  );
}

const DynamicFog = () => {
  const mode = useWorld((state) => state.mode);
  if (mode !== "explore") {
    return null;
  }
  return <fog attach={"fog"} color="#151118" near={16} far={22} />;
};

export default App;
