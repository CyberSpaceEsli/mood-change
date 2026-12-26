import { memo, useMemo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { during, wave } from './animation';
import {
  clouds,
  DIRECTION,
  JOURNEY_END,
  LAKE,
  lakeLeft,
  lakeWidth,
  looks,
  mountains,
  placeAt,
  plants,
  seasons,
  SPEED,
  terrainTile,
  TILE,
  tileIndexes,
  type Cloud,
  type LayerName,
  type Mountain,
  type MountainLayer,
  type Plant,
  type PlantKind,
  type Season,
} from './journey';
import { PlantDrawing, plantSize } from './Plants';

export const VIEW_STEP = 1; // seconds; how often the visible part of the landscape is updated
const AHEAD = 5; // seconds; everything is ready this long before it can be seen

export type Stage = {
  time: Animated.Value;
  ambient: Animated.Value;
  scale: number; // real points per unit
  width: number; // width of the screen in units
  step: number; // the position in the journey, in steps of VIEW_STEP
};

// ---------------------------------------------------------------- layers

/** The part of a layer (in units) that is on screen around the current step. */
function visibleRange(layer: LayerName, { width, step }: Stage) {
  const centers = [step * VIEW_STEP - 2, step * VIEW_STEP + AHEAD].map((time) => placeAt(layer, time));
  return { from: Math.min(...centers) - width / 2 - 10, to: Math.max(...centers) + width / 2 + 10 };
}

/** Moves its content at a constant speed; x = 0 is the centre of the screen at the start. */
function Layer({ name, stage, children }: { name: LayerName; stage: Stage; children: React.ReactNode }) {
  const { time, scale, width } = stage;
  const translateX = useMemo(
    () => during(time, [[0, 0], [JOURNEY_END, DIRECTION * SPEED[name] * JOURNEY_END * scale]]),
    [time, name, scale],
  );
  return (
    <Animated.View style={[styles.layer, { left: (width / 2) * scale, transform: [{ translateX }] }]}>{children}</Animated.View>
  );
}

// ---------------------------------------------------------------- seasons

/** Seconds after which a new season reaches each layer: it starts on the horizon and comes closer. */
const SEASON_DELAY = { ridge: 0, far: 1.2, mid: 2.4, hills: 3.6, ground: 4.8 };
/** The next season is prepared in groups, a second apart. All at once would make the animation stutter. */
const GROUPS = 9;

/** Every season slowly appears on top of the previous one. */
function useSeasonLayers({ time, step }: Stage, layer: keyof typeof SEASON_DELAY) {
  const delay = SEASON_DELAY[layer];
  const opacities = useMemo(() => seasons.map(({ from, to }, i) => during(time, i === 0 ? [[from, 0], [to, 1]] : [[from + delay, 0], [to + delay, 1]])), [time, delay]);
  const now = step * VIEW_STEP;
  return (group: number) =>
    seasons
      .map(({ name, from }, i) => ({ name, from: from + delay, until: (seasons[i + 1]?.to ?? Infinity) + delay, opacity: opacities[i] }))
      .filter(({ from, until }) => now + AHEAD + group >= from && now <= until + 1);
}

// ---------------------------------------------------------------- mountains

// The further away, the paler: as if there is more air in between.
const distantTones = {
  ridge: ['#E0ECE7', '#D8E6E0', '#CDDFD8', '#D9E7E1'],
  far: ['#D3E4DC', '#C4DAD0', '#B0CBBF', '#C1D7CD'],
};
const snowTones = ['#FFFFFF', '#FAFCFC', '#DCE8EC', '#EDF3F5'];
const mountainTones: Record<MountainLayer, Record<Season, string[]>> = {
  ridge: { autumn: ['#D9DFDB', '#D0D8D4', '#C4CFCB', '#D0D9D5'], winter: snowTones, spring: distantTones.ridge, summer: distantTones.ridge },
  far: { autumn: ['#CDD6CD', '#C0CCC2', '#AEBDB4', '#BFCBC2'], winter: snowTones, spring: distantTones.far, summer: distantTones.far },
  mid: {
    autumn: ['#E6DDBC', '#DACFA9', '#C6BA92', '#D8CDA9'],
    winter: snowTones,
    spring: ['#D5EFD3', '#C6E7C7', '#B0DAB8', '#C6E6C9'],
    summer: ['#C0E3C4', '#AFD9B7', '#98CAA6', '#B2D9B8'],
  },
};

const MountainDrawing = memo(function MountainDrawing({ mountain, season, scale }: { mountain: Mountain; season: Season; scale: number }) {
  const { width: w, height: h, x, base, layer } = mountain;
  const c = w / 2;
  const path = `M0 ${h}C${w * 0.26} ${h * 0.5} ${c - w * 0.1} 0 ${c} 0C${c + w * 0.1} 0 ${w * 0.74} ${h * 0.5} ${w} ${h}Z`;
  const shades = mountainTones[layer][season];
  return (
    <View style={[styles.layer, { left: (x - c) * scale, top: (base - h) * scale }]}>
      <Svg width={w * scale} height={h * scale} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id="side" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={shades[0]} />
            <Stop offset="0.46" stopColor={shades[1]} />
            <Stop offset="0.6" stopColor={shades[2]} />
            <Stop offset="1" stopColor={shades[3]} />
          </LinearGradient>
          <LinearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.35" stopColor="#F4F9F6" stopOpacity={0} />
            <Stop offset="1" stopColor="#F4F9F6" stopOpacity={0.85} />
          </LinearGradient>
        </Defs>
        <Path d={path} fill="url(#side)" />
        <Path d={path} fill="url(#mist)" />
      </Svg>
    </View>
  );
});

export function Mountains({ layer, stage }: { layer: MountainLayer; stage: Stage }) {
  const { from, to } = visibleRange(layer, stage);
  const layersFor = useSeasonLayers(stage, layer);
  return (
    <Layer name={layer} stage={stage}>
      {mountains[layer]
        .filter(({ x, width }) => x + width / 2 > from && x - width / 2 < to)
        // flat list: in nested lists everything is built again (a visible flash) when the first one leaves the screen
        .flatMap((mountain) =>
          layersFor(mountain.group).map(({ name, opacity }) => (
            <Animated.View key={mountain.key + name} style={[styles.layer, { opacity }]}>
              <MountainDrawing mountain={mountain} season={name} scale={stage.scale} />
            </Animated.View>
          )),
        )}
    </Layer>
  );
}

// ---------------------------------------------------------------- terrain

const landColors: Record<'hills' | 'ground', Record<Season, [top: string, bottom: string]>> = {
  hills: { autumn: ['#EFE6C8', '#E0D3A8'], winter: ['#FCFDFD', '#EEF4F4'], spring: ['#EAF6E0', '#CDEBCB'], summer: ['#DDF0D0', '#B9DFBA'] },
  ground: { autumn: ['#DDD0A0', '#AFA978'], winter: ['#FBFDFD', '#D6E4E5'], spring: ['#D3EFC4', '#9ED6A0'], summer: ['#BFE3B0', '#83C193'] },
};

const TerrainTile = memo(function TerrainTile({ layer, index, season, scale }: { layer: 'hills' | 'ground'; index: number; season: Season; scale: number }) {
  const { left, top, height, path } = useMemo(() => terrainTile(layer, index), [layer, index]);
  const width = TILE + 4; // the tiles overlap a little, so there is no line between them
  const [light, dark] = landColors[layer][season];
  return (
    <View style={[styles.layer, { left: left * scale, top: top * scale }]}>
      <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="land" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2={height * 0.75}>
            <Stop offset="0" stopColor={light} />
            <Stop offset="1" stopColor={dark} />
          </LinearGradient>
        </Defs>
        <Path d={path} fill="url(#land)" />
      </Svg>
    </View>
  );
});

function Terrain({ layer, stage }: { layer: 'hills' | 'ground'; stage: Stage }) {
  const { from, to } = visibleRange(layer, stage);
  return useSeasonLayers(stage, layer)(layer === 'hills' ? 2 : 4).map(({ name, opacity }) => (
    <Animated.View key={name} style={[styles.layer, { opacity }]}>
      {tileIndexes(from, to).map((index) => (
        <TerrainTile key={index} layer={layer} index={index} season={name} scale={stage.scale} />
      ))}
    </Animated.View>
  ));
}

const Lake = memo(function Lake({ scale, time, ambient }: { scale: number; time: Animated.Value; ambient: Animated.Value }) {
  const ice = useMemo(() => during(time, [[118, 1], [134, 0]]), [time]);
  const shimmer = useMemo(() => {
    const value = wave(Animated.modulo(ambient, 8), 8);
    return {
      opacity: value.interpolate({ inputRange: [-1, 1], outputRange: [0.45, 1] }),
      transform: [{ translateX: value.interpolate({ inputRange: [-1, 1], outputRange: [-5, 5] }) }],
    };
  }, [ambient]);
  const size = { width: lakeWidth * scale, height: LAKE.height * scale, viewBox: `0 0 ${lakeWidth} ${LAKE.height}` };
  return (
    <View style={[styles.layer, { left: lakeLeft * scale, top: LAKE.waterY * scale }]}>
      <Svg {...size}>
        <Defs>
          <LinearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#E4F1EF" />
            <Stop offset="1" stopColor="#A5CFCC" />
          </LinearGradient>
        </Defs>
        <Rect width={lakeWidth} height={LAKE.height} fill="url(#water)" />
      </Svg>
      <Animated.View style={[styles.layer, shimmer]}>
        <Svg {...size}>
          {[60, 110, 150, 185, 225, 260, 300, 335, 380, 430].map((x, i) => (
            <Rect key={x} x={x} y={8 + ((i * 17) % 52)} width={26 + ((i * 13) % 34)} height={2.4} rx={1.2} fill="#FFFFFF" opacity={0.75} />
          ))}
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.layer, { opacity: ice }]}>
        <Svg {...size}>
          <Defs>
            <LinearGradient id="ice" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#F7FBFC" />
              <Stop offset="1" stopColor="#D3E6EC" />
            </LinearGradient>
          </Defs>
          <Rect width={lakeWidth} height={LAKE.height} fill="url(#ice)" />
          <Path d="M90 20L140 34L175 30M140 34L160 56M270 16L320 30L372 24M320 30L306 52" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
    </View>
  );
});

// ---------------------------------------------------------------- plants

const BREEZES = [4, 5, 6, 4, 5]; // seconds per slow sway
const GUSTS = [1.5, 2, 1.5, 2, 1.2]; // seconds per fast sway in the storm
const swayAngle: Partial<Record<PlantKind, number>> = {
  dryGrass: 5, snowGrass: 4, springGrass: 5, grass: 5, springFlowers: 4.5, flowers: 4.5, reeds: 4,
  autumnTree: 1.2, goldenTree: 1.2, bareTree: 1, blossomTree: 1.2, tree: 1.2, pine: 1, snowPine: 0.7, autumnBush: 0.8,
  frontDryGrass: 4, frontSpringGrass: 4, frontGrass: 4, frontSpringFlowers: 3.5, frontFlowers: 3.5,
};

/** The drawings a plant goes through; seasons in which it looks the same are taken together. */
function plantStages(species: Plant['species']) {
  const stages: { kind: PlantKind; first: number; last: number }[] = [];
  looks[species].forEach((kind, i) => {
    const previous = stages[stages.length - 1];
    if (previous?.kind === kind) previous.last = i;
    else stages.push({ kind, first: i, last: i });
  });
  return stages.reverse(); // the old one is drawn on top, so it fades away and shows the new one
}

const VARIANT_DELAY = [-5, 0, 5]; // seconds; not every plant changes at the same moment

/** When a plant drawing appears and disappears: the next one is there before the old one goes. */
function plantTimes(first: number, last: number, variant: number) {
  const delay = VARIANT_DELAY[variant % VARIANT_DELAY.length];
  const halfway = ({ from, to }: { from: number; to: number }) => (from + to) / 2 + delay;
  const next = seasons[last + 1];
  return {
    from: seasons[first].from + delay,
    full: first === 0 ? seasons[0].to + delay : halfway(seasons[first]),
    fade: next ? halfway(next) : JOURNEY_END + 1,
    gone: next ? next.to + delay : JOURNEY_END + 2,
  };
}

type PlantViewProps = {
  kind: PlantKind;
  x: number;
  y: number;
  size: number;
  scale: number;
  sway: Animated.AnimatedAddition;
  opacity: Animated.AnimatedInterpolation<number> | null;
};

/**
 * One drawing of a plant. Its animated style stays the same while it is on screen: a new one first shows the
 * value that JavaScript knows (from the start of the song), which can be visible as a flash.
 */
const PlantView = memo(function PlantView({ kind, x, y, size, scale, sway, opacity }: PlantViewProps) {
  const width = plantSize[kind].width * size;
  const height = plantSize[kind].height * size;
  const style = useMemo(() => {
    const angle = swayAngle[kind] ?? 0;
    const rotate = sway.interpolate({ inputRange: [-5, 5], outputRange: [`${-angle * 5}deg`, `${angle * 5}deg`] });
    return { opacity: opacity ?? 1, transformOrigin: '50% 100%', transform: angle ? [{ rotate }] : [] };
  }, [kind, sway, opacity]);
  return (
    <Animated.View style={[styles.layer, { left: (x - width / 2) * scale, top: (y - height) * scale }, style]}>
      <PlantDrawing kind={kind} scale={size * scale} />
    </Animated.View>
  );
});

function Plants({ layer, stage }: { layer: 'hills' | 'ground' | 'front'; stage: Stage }) {
  const { time, ambient, scale, step } = stage;

  const sway = useMemo(() => {
    // the storm bends the plants in the direction of the wind and shakes them, then it becomes a breeze
    const wind = during(time, [[0, 1.6], [34, 1.5], [60, 0.7], [80, 0.4], [112, 0.4], [140, 1], [200, 0.8]]);
    const gust = during(time, [[0, 0.7], [30, 0.6], [54, 0]]);
    const lean = during(time, [[0, DIRECTION * 2.2], [30, DIRECTION * 1.8], [58, 0]]);
    return BREEZES.map((period, i) => {
      const breeze = Animated.multiply(wave(Animated.modulo(ambient, period), period, i / BREEZES.length), wind);
      const shake = Animated.multiply(wave(Animated.modulo(ambient, GUSTS[i]), GUSTS[i], i / 3), gust);
      return Animated.add(Animated.add(breeze, shake), lean);
    });
  }, [time, ambient]);

  // one shared opacity for all plants that change at the same moment
  const opacities = useMemo(
    () =>
      seasons.map((_, first) =>
        seasons.map((__, last) =>
          VARIANT_DELAY.map((___, variant) => {
            if (last < first) return null;
            const { from, full, fade, gone } = plantTimes(first, last, variant);
            return during(time, [[from, 0], [full, 1], [fade, 1], [gone, 0]]);
          }),
        ),
      ),
    [time],
  );

  const { from, to } = visibleRange(layer, stage);
  const now = step * VIEW_STEP;
  return plants[layer]
    .filter(({ x }) => x > from - 80 && x < to + 80)
    // flat list, for the same reason as the mountains
    .flatMap(({ key, species, x, y, scale: size, variant }) =>
      plantStages(species).map(({ kind, first, last }) => {
        const times = plantTimes(first, last, variant);
        if (now + AHEAD + (variant % GROUPS) < times.from || now > times.gone + 1) return null;
        return (
          <PlantView
            key={key + kind + first}
            kind={kind}
            x={x}
            y={y}
            size={size}
            scale={scale}
            sway={sway[variant % sway.length]}
            opacity={opacities[first][last][variant % VARIANT_DELAY.length]}
          />
        );
      }),
    );
}

// ---------------------------------------------------------------- clouds

const cloudTones = { storm: ['#DCE3E3', '#9DB0B2'], white: ['#FFFFFF', '#E1EAE7'] };

const CloudDrawing = memo(function CloudDrawing({ cloud, tone, scale }: { cloud: Cloud; tone: 'storm' | 'white'; scale: number }) {
  const { x, y, width } = cloud;
  const [light, dark] = cloudTones[tone];
  return (
    <View style={[styles.layer, { left: (x - width / 2) * scale, top: y * scale }]}>
      <Svg width={width * scale} height={width * 0.56 * scale} viewBox="0 0 160 90">
        <Defs>
          <LinearGradient id="cloud" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="90">
            <Stop offset="0.1" stopColor={light} />
            <Stop offset="1" stopColor={dark} />
          </LinearGradient>
        </Defs>
        <Path d="M26 88A24 24 0 0 1 24 40A33 33 0 0 1 80 19A29 29 0 0 1 130 40A24 24 0 0 1 134 88Z" fill="url(#cloud)" />
      </Svg>
    </View>
  );
});

export function Clouds({ layer, stage }: { layer: 'cloudFar' | 'cloud'; stage: Stage }) {
  const { time, scale } = stage;
  const { from, to } = visibleRange(layer, stage);
  const clearing = useMemo(() => during(time, [[34, 0], [68, 1]]), [time]); // the storm clouds turn white
  return (
    <Layer name={layer} stage={stage}>
      {clouds[layer]
        .filter(({ x, width }) => x + width / 2 > from && x - width / 2 < to)
        .map((cloud) => (
          <View key={cloud.key} style={styles.layer}>
            {cloud.storm && <CloudDrawing cloud={cloud} tone="storm" scale={scale} />}
            <Animated.View style={cloud.storm && { opacity: clearing }}>
              <CloudDrawing cloud={cloud} tone="white" scale={scale} />
            </Animated.View>
          </View>
        ))}
    </Layer>
  );
}

// ---------------------------------------------------------------- the scenery, from back to front

export function HillsLayer({ stage }: { stage: Stage }) {
  return (
    <Layer name="hills" stage={stage}>
      <Plants layer="hills" stage={stage} />
      <Terrain layer="hills" stage={stage} />
    </Layer>
  );
}

export function GroundLayer({ stage }: { stage: Stage }) {
  const { from, to } = visibleRange('ground', stage);
  const lakeVisible = lakeLeft < to && lakeLeft + lakeWidth > from;
  return (
    <Layer name="ground" stage={stage}>
      {lakeVisible && <Lake scale={stage.scale} time={stage.time} ambient={stage.ambient} />}
      <Terrain layer="ground" stage={stage} />
      <Plants layer="ground" stage={stage} />
    </Layer>
  );
}

export function FrontLayer({ stage }: { stage: Stage }) {
  return (
    <Layer name="front" stage={stage}>
      <Plants layer="front" stage={stage} />
    </Layer>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
  },
});
