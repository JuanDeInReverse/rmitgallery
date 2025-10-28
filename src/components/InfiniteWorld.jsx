import { Text } from "@react-three/drei";
import { BvhPhysicsBody } from "@react-three/viverse";
import useWorld, {
  GRID_CELL_SIZE,
  HALF_GRID_CELL_SIZE,
} from "../hooks/useWorld";

import { FrameColliders } from "./FrameColliders";
import { Room } from "./Room";
export const InfiniteWorld = ({ ...props }) => {
  const gridPosition = useWorld((state) => state.gridPosition);
  const gridSize = useWorld((state) => state.gridSize);
  return (
    <group
      {...props}
      position-x={(-gridSize.x / 2) * GRID_CELL_SIZE + HALF_GRID_CELL_SIZE} // Center the grid
      position-y={-0.5}
      position-z={(-gridSize.y / 2) * GRID_CELL_SIZE + HALF_GRID_CELL_SIZE} // Center the grid
    >
      {Array.from({ length: gridSize.x }, (_, i) => i).map((x) =>
        Array.from({ length: gridSize.y }, (_, j) => j).map((y) => {
          const roomX = x + gridPosition.x - Math.floor(gridSize.x / 2);
          const roomY = y + gridPosition.y - Math.floor(gridSize.y / 2);
          return (
            <group
              key={`${x}-${y}`}
              position={[
                x * GRID_CELL_SIZE + gridPosition.x * GRID_CELL_SIZE,
                0,
                y * GRID_CELL_SIZE + gridPosition.y * GRID_CELL_SIZE,
              ]}
            >
              {gridPosition.x === roomX && gridPosition.y === roomY && (
                <>
                  <FrameColliders />
                  {/* <rectAreaLight
                    intensity={18}
                    position={[0, 5, 0]}
                    rotation-x={-Math.PI / 2}
                    width={3}
                    height={3}
                  /> */}
                  {/* <pointLight intensity={8} position={[5.5, 2, 5.5]} />
                  <pointLight intensity={8} position={[-5.5, 2, 5.5]} />
                  <pointLight intensity={8} position={[5.5, 2, -5.5]} />
                  <pointLight intensity={8} position={[-5.5, 2, -5.5]} /> */}
                </>
              )}
              <BvhPhysicsBody kinematic>
                <Room x={roomX} y={roomY} />
                {/* <Gltf src="/models/room.glb" /> */}
                {/* <PrototypeBox scale={[GRID_CELL_SIZE, 1, GRID_CELL_SIZE]} /> */}
                {/* <mesh rotation-x={-Math.PI * 0.5} position={[0, 0.501, 0]}>
                <planeGeometry args={[GRID_CELL_SIZE, GRID_CELL_SIZE]} />
                <meshStandardMaterial
                  color={new Color(x / gridSize.x, 0.5, y / gridSize.y)}
                  side={2}
                  transparent
                  opacity={0.5}
                />
              </mesh> */}
              </BvhPhysicsBody>
              <Text
                fontSize={1}
                position-y={0.01}
                rotation-x={-Math.PI / 2}
                fontWeight={"bold"}
                textAlign="center"
                lineHeight={1}
                receiveShadow
              >
                ROOM{"\n"}[{roomX}, {roomY}]
                <meshStandardMaterial color="white" />
              </Text>
            </group>
          );
        })
      )}
    </group>
  );
};
