import { Canvas } from "@react-three/fiber";
import { Viverse } from "@react-three/viverse";
import { Experience } from "./components/Experience";
import { UI } from "./components/ui/UI";
import useWorld from "./hooks/useWorld";

function App() {
  return (
    <>
      <Viverse clientId={import.meta.env.VITE_VIVERSE_APP_ID || undefined}>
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
