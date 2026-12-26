import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { PlantKind } from './journey';

import { colors } from '@/constants/theme';

const TREE = { width: 92, height: 118 };
const PINE = { width: 64, height: 124 };
const BUSH = { width: 72, height: 40 };
const GRASS = { width: 46, height: 38 };
const FLOWERS = { width: 50, height: 44 };

/** Size of each drawing in units; the plant stands on the middle of the bottom edge. */
export const plantSize: Record<PlantKind, { width: number; height: number }> = {
  autumnTree: TREE,
  goldenTree: TREE,
  bareTree: TREE,
  blossomTree: TREE,
  tree: TREE,
  pine: PINE,
  snowPine: PINE,
  autumnBush: BUSH,
  snowBush: BUSH,
  bush: BUSH,
  dryGrass: GRASS,
  snowGrass: GRASS,
  springGrass: GRASS,
  grass: GRASS,
  springFlowers: FLOWERS,
  flowers: FLOWERS,
  reeds: { width: 40, height: 66 },
  frontDryGrass: GRASS,
  frontSpringGrass: GRASS,
  frontGrass: GRASS,
  frontSpringFlowers: FLOWERS,
  frontFlowers: FLOWERS,
};

/** Light from the left, like the mountains in the rest of the app. */
function Shade({ id, light, dark }: { id: string; light: string; dark: string }) {
  return (
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0.6">
      <Stop offset="0" stopColor={light} />
      <Stop offset="1" stopColor={dark} />
    </LinearGradient>
  );
}

function Pine({ snow }: { snow?: boolean }) {
  return (
    <>
      <Defs>
        <Shade id="pine" light={snow ? '#B9D6CB' : '#A3D0B5'} dark={snow ? '#86B0A3' : '#6DA88D'} />
      </Defs>
      <Rect x={29} y={102} width={6} height={22} rx={3} fill="#A98F72" />
      <Path d="M32 46C42 64 52 84 62 100Q64 107 56 107H8Q0 107 2 100C12 84 22 64 32 46Z" fill="url(#pine)" />
      <Path d="M32 24C40 42 49 58 56 71Q58 77 51 77H13Q6 77 8 71C15 58 24 42 32 24Z" fill="url(#pine)" />
      <Path d="M29 4Q32 -1 35 4C40 18 45 30 50 41Q52 47 46 47H18Q12 47 14 41C19 30 24 18 29 4Z" fill="url(#pine)" />
      {snow && (
        <G fill={colors.white}>
          <Path d="M29 4Q32 -1 35 4L43 25Q37 21 33 26Q28 20 21 25Z" />
          <Path d="M20 47H46L52 63Q45 57 39 62Q32 56 25 62Q19 57 12 63Z" opacity={0.92} />
          <Path d="M15 77H50L58 93Q50 86 43 92Q32 85 23 92Q14 86 6 93Z" opacity={0.85} />
        </G>
      )}
    </>
  );
}

const trunk = (
  <>
    <Path d="M43 118C44 100 44 88 43 70H50C49 88 49 100 51 118Z" fill="#B39A7C" />
    <Path d="M46 92Q56 84 62 72" stroke="#B39A7C" strokeWidth={3} strokeLinecap="round" fill="none" />
  </>
);

function Tree({ light, dark, blossom }: { light: string; dark: string; blossom?: boolean }) {
  return (
    <>
      <Defs>
        <Shade id="crown" light={light} dark={dark} />
      </Defs>
      {trunk}
      <Circle cx={26} cy={58} r={23} fill="url(#crown)" />
      <Circle cx={66} cy={60} r={22} fill="url(#crown)" />
      <Circle cx={46} cy={34} r={31} fill="url(#crown)" />
      <Ellipse cx={36} cy={24} rx={12} ry={8} fill={colors.white} opacity={0.22} />
      {blossom &&
        [[22, 50], [34, 40], [52, 22], [62, 36], [46, 48], [70, 58], [28, 66], [58, 66], [40, 14]].map(([x, y]) => (
          <Circle key={x} cx={x} cy={y} r={2.6} fill={colors.white} opacity={0.85} />
        ))}
    </>
  );
}

const branches = 'M46 74Q44 50 47 14M46 66Q34 54 22 34M34 51Q24 50 14 52M47 54Q58 44 68 22M58 41Q68 40 78 46M46 40Q38 30 36 18M47 34Q54 26 55 14M62 72Q70 64 78 62';

/** A tree in winter: only branches, with a bit of snow on top of them. */
function BareTree() {
  return (
    <>
      {trunk}
      <Path d={branches} stroke="#B39A7C" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d={branches} transform="translate(-0.8 -1.8)" stroke={colors.white} strokeWidth={1.8} strokeLinecap="round" fill="none" />
    </>
  );
}

function Bush({ light, dark, snow }: { light: string; dark: string; snow?: boolean }) {
  return (
    <>
      <Defs>
        <Shade id="bush" light={light} dark={dark} />
      </Defs>
      {/* in the snow only a smooth, white mound is left of the bush */}
      <Path d={snow ? 'M0 40C8 38 14 17 34 16C52 15 60 37 72 40Z' : 'M4 40Q-2 22 14 20Q18 4 34 8Q50 -2 56 16Q74 18 68 40Z'} fill="url(#bush)" />
    </>
  );
}

// tapered blades: wide at the bottom, pointed at the top
const backBlades = 'M21 38Q18 18 8 8Q21 17 25 38ZM21 38Q27 18 40 12Q29 21 25 38Z';
const frontBlades = 'M21 38Q19 14 18 1Q24 14 25 38ZM21 38Q24 16 33 4Q28 18 25 38ZM20 38Q14 27 3 24Q17 25 24 38ZM22 38Q30 26 44 26Q32 29 26 38Z';

function Grass({ back, front }: { back: string; front: string }) {
  return (
    <>
      <Path d={backBlades} fill={back} />
      <Path d={frontBlades} fill={front} />
    </>
  );
}

function Flowers({ stem, petals }: { stem: string; petals: [string, string, string] }) {
  return (
    <>
      <Path d="M25 44Q22 28 12 17M25 44Q26 24 27 8M25 44Q30 30 40 20M25 44Q18 36 7 33M25 44Q34 36 45 35" stroke={stem} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Circle cx={12} cy={15} r={5} fill={petals[0]} />
      <Circle cx={27} cy={7} r={5.5} fill={petals[1]} />
      <Circle cx={27} cy={7} r={2.2} fill={colors.yellow} />
      <Circle cx={40} cy={18} r={4.6} fill={petals[2]} />
    </>
  );
}

function Reeds() {
  return (
    <>
      <Path d="M20 66Q18 36 12 12M20 66Q21 34 23 6M20 66Q25 42 32 22M20 66Q12 48 4 40M20 66Q30 50 37 46" stroke="#7DB79B" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Path d="M12 20L10.5 8M23 15L23.6 3M31.5 25L34.5 15" stroke="#B79B78" strokeWidth={5} strokeLinecap="round" />
    </>
  );
}

const springPetals: [string, string, string] = ['#F3BFC9', colors.white, '#CDBFE6'];
const summerPetals: [string, string, string] = [colors.yellow, colors.white, '#F2A98E'];

const drawings: Record<PlantKind, React.ReactNode> = {
  autumnTree: <Tree light="#F6C98F" dark="#D48A58" />,
  goldenTree: <Tree light="#FBE3A6" dark="#DFAF55" />,
  bareTree: <BareTree />,
  blossomTree: <Tree light="#FFF0F0" dark="#EFBBC4" blossom />,
  tree: <Tree light="#C3E8B8" dark="#74B98C" />,
  pine: <Pine />,
  snowPine: <Pine snow />,
  autumnBush: <Bush light="#EFC48C" dark="#C98F5C" />,
  snowBush: <Bush light="#FFFFFF" dark="#CFE0DE" snow />,
  bush: <Bush light="#C2E5C6" dark="#83BF9C" />,
  dryGrass: <Grass back="#D8C98B" front="#C2A763" />,
  snowGrass: <Grass back="#E6EEEC" front="#C9CDB8" />,
  springGrass: <Grass back="#B5E0AE" front="#92CE97" />,
  grass: <Grass back="#8CC59B" front="#6BB187" />,
  springFlowers: <Flowers stem="#92CE97" petals={springPetals} />,
  flowers: <Flowers stem="#6BB187" petals={summerPetals} />,
  reeds: <Reeds />,
  // closest to the viewer: the strongest colours
  frontDryGrass: <Grass back="#BCA05C" front="#94784A" />,
  frontSpringGrass: <Grass back="#8FCB8C" front="#62B07C" />,
  frontGrass: <Grass back="#66AA8A" front="#458C74" />,
  frontSpringFlowers: <Flowers stem="#62B07C" petals={springPetals} />,
  frontFlowers: <Flowers stem="#458C74" petals={summerPetals} />,
};

/** Room under the plant for its soft shadow on the ground. */
export const SHADOW = 6;
const hasShadow = (kind: PlantKind) => /pine|tree|bush/i.test(kind);

export const PlantDrawing = memo(function PlantDrawing({ kind, scale }: { kind: PlantKind; scale: number }) {
  const { width, height } = plantSize[kind];
  return (
    <Svg width={width * scale} height={(height + SHADOW) * scale} viewBox={`0 0 ${width} ${height + SHADOW}`}>
      {hasShadow(kind) && <Ellipse cx={width / 2} cy={height - 1} rx={width * 0.46} ry={SHADOW} fill={colors.forest} opacity={0.14} />}
      {drawings[kind]}
    </Svg>
  );
});
