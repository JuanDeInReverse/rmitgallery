import { Gltf, useGLTF, useTexture } from "@react-three/drei";
import { Suspense, useMemo } from "react";
import useWorld from "../hooks/useWorld";

export const Room = ({ x, y, ...props }) => {
  const { nodes, materials } = useGLTF("models/room_pictures.glb");

  const artworks = useWorld((state) => state.artworks);

  const framePhotos = useMemo(() => {
    const key = `${x},${y}`;
    return artworks[key] || {};
  }, [artworks, x, y]);

  // useEffect(() => {
  //   scene.traverse((child) => {
  //     if (child.isMesh && child.geometry.attributes.uv2) {
  //       console.log("child.name", child.name, child.geometry.attributes);
  //     }
  //   });
  // }, [scene]);

  return (
    <group {...props} dispose={null}>
      <Gltf src="models/room.glb" receiveShadow />
      <mesh
        geometry={nodes.Picture_02.geometry}
        material={nodes.Picture_02.material}
        position={[0, 2.676, 0]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          <PhotoMaterial url={framePhotos["02"]?.imageUrl} />
        </Suspense>
      </mesh>
      <mesh
        geometry={nodes.Picture_01.geometry}
        material={nodes.Picture_01.material}
        position={[0, 2.676, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          <PhotoMaterial url={framePhotos["01"]?.imageUrl} />
        </Suspense>
      </mesh>
      <mesh
        geometry={nodes.Picture_03.geometry}
        material={nodes.Picture_03.material}
        position={[0, 2.676, 0]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          <PhotoMaterial url={framePhotos["03"]?.imageUrl} />
        </Suspense>
      </mesh>
      <mesh
        geometry={nodes.Picture_04.geometry}
        material={nodes.Picture_04.material}
        position={[0, 2.676, 0]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          <PhotoMaterial url={framePhotos["04"]?.imageUrl} />
        </Suspense>
      </mesh>
      <mesh
        geometry={nodes.Picture_05.geometry}
        material={nodes.Picture_05.material}
        position={[0, 2.676, 0]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          <PhotoMaterial url={framePhotos["05"]?.imageUrl} />
        </Suspense>
      </mesh>
      <mesh
        geometry={nodes.Picture_06.geometry}
        material={nodes.Picture_06.material}
        position={[0, 2.676, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          <PhotoMaterial url={framePhotos["06"]?.imageUrl} />
        </Suspense>
      </mesh>
      <mesh
        geometry={nodes.Picture_07.geometry}
        material={nodes.Picture_07.material}
        position={[0, 2.676, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          <PhotoMaterial url={framePhotos["07"]?.imageUrl} />
        </Suspense>
      </mesh>
      <mesh
        geometry={nodes.Picture_08.geometry}
        material={nodes.Picture_08.material}
        position={[0, 2.676, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <Suspense fallback={<PhotoMaterialLoading />}>
          <PhotoMaterial url={framePhotos["08"]?.imageUrl} />
        </Suspense>
      </mesh>
    </group>
  );
};

const PhotoMaterialLoading = () => {
  const texture = useTexture("/images/loading.webp");
  return <meshStandardMaterial color="white" map={texture} />;
};

const PhotoMaterial = ({ url }) => {
  const texture = useTexture(url || "/images/empty.webp");

  return <meshStandardMaterial map={texture} color={"white"} />;
};

useGLTF.preload("/models/room.glb");
useGLTF.preload("/models/room_pictures.glb");
useTexture.preload("/images/empty.webp");
useTexture.preload("/images/loading.webp");
