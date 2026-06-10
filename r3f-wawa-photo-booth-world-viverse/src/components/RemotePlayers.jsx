import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { SimpleCharacter } from "@react-three/viverse";
import { Suspense, useEffect, useRef, useState } from "react";
import { Euler, Quaternion, Vector3 } from "three";
import useMultiplayer, {
  chatBubbles,
  remoteMeta,
  remoteTargets,
} from "../hooks/useMultiplayer";

const BUBBLE_MS = 6000;

// Renders one avatar per remote player. Position/facing/animation are all
// derived on the receiver from the incoming position stream:
//  - position: interpolate the group toward the networked target
//  - facing:   rotate the group toward the movement direction
//  - walk/idle: crossfade the SimpleCharacter actions based on speed
// (The SimpleCharacter controller stays idle on its own since a remote puppet
//  has no input; we drive the looks ourselves.)

const NEG_Z = new Vector3(0, 0, -1);
const _before = new Vector3();
const _dir = new Vector3();
const _q = new Quaternion();
const _e = new Euler();

const MOVE_SPEED_THRESHOLD = 0.25; // m/s above which we consider the player walking

const colorFor = (id) => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
  return `hsl(${h}, 70%, 55%)`;
};

export const RemotePlayers = () => {
  const visibleIds = useMultiplayer((s) => s.visibleIds);
  return (
    <>
      {visibleIds.map((id) => (
        <RemotePlayer key={id} id={id} />
      ))}
    </>
  );
};

const RemotePlayer = ({ id }) => {
  const groupRef = useRef();
  const charRef = useRef();
  const yawRef = useRef(0);
  const meta = remoteMeta.get(id);
  const vrmUrl = meta?.vrmUrl;

  // Recent chat message floats over the avatar for a few seconds.
  const [bubble, setBubble] = useState(null);
  useEffect(() => {
    const iv = setInterval(() => {
      const b = chatBubbles.get(id);
      setBubble(b && performance.now() - b.at < BUBBLE_MS ? b.text : null);
    }, 300);
    return () => clearInterval(iv);
  }, [id]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    const t = remoteTargets.get(id);
    if (!g || !t) return;

    // Interpolate position toward the networked target.
    const k = Math.min(1, delta * 10);
    _before.copy(g.position);
    g.position.x += (t.x - g.position.x) * k;
    g.position.y += (t.y - g.position.y) * k;
    g.position.z += (t.z - g.position.z) * k;

    // Derive speed + heading from how much we actually moved this frame.
    const dx = g.position.x - _before.x;
    const dz = g.position.z - _before.z;
    const speed = Math.hypot(dx, dz) / Math.max(delta, 1e-4);
    const moving = speed > MOVE_SPEED_THRESHOLD;

    if (moving) {
      // VRM faces -Z; match the controller's convention.
      _q.setFromUnitVectors(NEG_Z, _dir.set(dx, 0, dz).normalize());
      _e.setFromQuaternion(_q, "YXZ");
      yawRef.current = _e.y;
    }
    // Smoothly rotate the group toward the heading.
    let dyaw = yawRef.current - g.rotation.y;
    dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
    g.rotation.y += dyaw * k;

    // Crossfade walk/idle on the avatar's animation actions.
    const actions = charRef.current?.actions;
    if (actions?.walk && actions?.idle) {
      if (!actions.walk.isRunning()) actions.walk.play();
      if (!actions.idle.isRunning()) actions.idle.play();
      actions.walk.enabled = true;
      actions.idle.enabled = true;
      actions.walk.setEffectiveWeight(moving ? 1 : 0);
      actions.idle.setEffectiveWeight(moving ? 0 : 1);
    }
  });

  return (
    <group ref={groupRef}>
      {vrmUrl ? (
        <Suspense fallback={<Capsule id={id} />}>
          <SimpleCharacter
            ref={charRef}
            useViverseAvatar={false}
            model={{ type: "vrm", url: vrmUrl }}
            physics={false}
            cameraBehavior={false}
            input={[]}
          />
        </Suspense>
      ) : (
        <Capsule id={id} />
      )}
      <Billboard position={[0, 1.95, 0]}>
        <Text
          fontSize={0.14}
          color="white"
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.01}
          outlineColor="black"
        >
          {meta?.name && meta.name !== "Guest" ? meta.name : id.slice(0, 6)}
        </Text>
        {bubble && (
          <Text
            position={[0, 0.22, 0]}
            fontSize={0.13}
            color="white"
            anchorX="center"
            anchorY="bottom"
            maxWidth={2}
            textAlign="center"
            outlineWidth={0.012}
            outlineColor="black"
          >
            {bubble}
          </Text>
        )}
      </Billboard>
    </group>
  );
};

const Capsule = ({ id }) => (
  <mesh position={[0, 0.9, 0]} castShadow>
    <capsuleGeometry args={[0.3, 1.0, 4, 8]} />
    <meshStandardMaterial color={colorFor(id)} />
  </mesh>
);
