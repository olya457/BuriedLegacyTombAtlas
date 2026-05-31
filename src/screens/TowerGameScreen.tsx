import React, {useEffect, useMemo, useState} from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import {AppButton, BodyText} from '../components/Primitives';
import {getJsonValue, setJsonValue} from '../storage/storage';
import {bottomScreenInset, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'TowerGame'>;
type Piles = number[][];
type TowerBest = Record<string, number>;

function buildPiles(stones: number): Piles {
  return [Array.from({length: stones}, (_, index) => stones - index), [], []];
}

function TowerGameScreen({navigation, route}: Props): React.JSX.Element {
  const {stones} = route.params;
  const {width, height} = useWindowDimensions();
  const [piles, setPiles] = useState<Piles>(() => buildPiles(stones));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const [pause, setPause] = useState(false);
  const labels = useMemo(() => ['Origin', 'Middle', 'Sanctum'], []);
  const pileWidth = Math.max(78, (width - screenHorizontal * 2 - 26) / 3);
  const discStep = Math.max(10, Math.min(19, (pileWidth - 36) / stones));
  const discHeight = height < 650 ? 14 : 18;
  const discsHeight = Math.max(110, Math.min(190, height * 0.28));

  useEffect(() => {
    if (!running || pause) {
      return;
    }
    const id = setInterval(() => setElapsed(value => value + 0.1), 100);
    return () => clearInterval(id);
  }, [running, pause]);

  const reset = () => {
    setPiles(buildPiles(stones));
    setMoves(0);
    setElapsed(0);
    setSelected(null);
    setRunning(true);
  };

  const finish = async (nextMoves: number, nextTime: number) => {
    setRunning(false);
    const best = await getJsonValue<TowerBest>('towerBest', {});
    const previous = best[String(stones)];
    const isRecord = !previous || nextTime < previous;
    if (isRecord) {
      await setJsonValue<TowerBest>('towerBest', {
        ...best,
        [String(stones)]: nextTime,
      });
    }
    navigation.replace('TowerResult', {
      stones,
      moves: nextMoves,
      time: nextTime,
      isRecord,
    });
  };

  const tapPile = (pileIndex: number) => {
    if (pause) {
      return;
    }
    const pile = piles[pileIndex];
    if (selected === null) {
      if (pile.length) {
        setSelected(pileIndex);
      }
      return;
    }
    if (selected === pileIndex) {
      setSelected(null);
      return;
    }

    const from = piles[selected];
    const moving = from[from.length - 1];
    const target = pile[pile.length - 1];
    if (!moving || (target && moving > target)) {
      setSelected(null);
      return;
    }

    const next = piles.map(items => [...items]) as Piles;
    next[selected].pop();
    next[pileIndex].push(moving);
    const nextMoves = moves + 1;
    const nextTime = Number(elapsed.toFixed(2));
    setPiles(next);
    setMoves(nextMoves);
    setSelected(null);

    if (next[2].length === stones) {
      finish(nextMoves, nextTime);
    }
  };

  return (
    <AppScaffold>
      <View style={styles.top}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Moves</Text>
          <Text style={styles.metricValue}>
            {moves}/{Math.pow(2, stones) - 1}
          </Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Time</Text>
          <Text style={styles.metricValue}>{elapsed.toFixed(2)}</Text>
        </View>
        <View style={styles.topActions}>
          <AppButton
            label="Reset"
            icon="↻"
            variant="ghost"
            onPress={reset}
            style={styles.smallButton}
            textStyle={styles.smallText}
          />
          <AppButton
            label="Pause"
            icon="⏸"
            variant="ghost"
            onPress={() => setPause(true)}
            style={styles.smallButton}
            textStyle={styles.smallText}
          />
        </View>
      </View>
      <View style={styles.board}>
        <BodyText style={styles.tip}>
          Tap a pillar to lift its top stone, then tap a destination.
        </BodyText>
        <View style={styles.piles}>
          {piles.map((pile, pileIndex) => (
            <Pressable
              key={labels[pileIndex]}
              onPress={() => tapPile(pileIndex)}
              style={styles.pileHit}>
              <View
                style={[
                  styles.rod,
                  selected === pileIndex && styles.rodSelected,
                ]}
              />
              <View style={[styles.discs, {height: discsHeight}]}>
                {pile.map(stone => (
                  <View
                    key={stone}
                    style={[
                      styles.disc,
                      {
                        width: Math.min(pileWidth - 8, 34 + stone * discStep),
                        height: discHeight,
                        borderRadius: discHeight / 2,
                        backgroundColor: discColor(stone),
                      },
                    ]}
                  />
                ))}
              </View>
              <View style={styles.base} />
              <Text style={styles.pileLabel}>{labels[pileIndex]}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Modal visible={pause} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.pauseCard}>
            <Text style={styles.pauseTitle}>Paused</Text>
            <BodyText style={styles.pauseCopy}>The sanctuary waits.</BodyText>
            <AppButton label="Resume" onPress={() => setPause(false)} />
            <AppButton
              label="Back to Intro"
              variant="ghost"
              onPress={() => navigation.navigate('MainTabs', {tab: 'tower'})}
            />
          </View>
        </View>
      </Modal>
    </AppScaffold>
  );
}

function discColor(stone: number): string {
  const colors = ['#e0a62b', '#c78321', '#9f512d', '#a62f31', '#5b3421'];
  return colors[(stone - 1) % colors.length];
}

const styles = StyleSheet.create({
  top: {
    minHeight: theme.layout.isTiny ? 58 : 68,
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 6 : 8,
    backgroundColor: theme.colors.panel,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(111, 71, 20, 0.55)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.isTiny ? 9 : 14,
  },
  metric: {
    minWidth: theme.layout.isTiny ? 42 : 48,
  },
  metricLabel: {
    color: theme.colors.goldDark,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 8 : 10,
    letterSpacing: theme.layout.isTiny ? 0.5 : 1.1,
    textTransform: 'uppercase',
  },
  metricValue: {
    color: theme.colors.text,
    fontFamily: theme.fonts.title,
    fontSize: theme.layout.isTiny ? 15 : 18,
  },
  topActions: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.layout.isTiny ? 5 : 8,
  },
  smallButton: {
    minHeight: theme.layout.isTiny ? 27 : 30,
    paddingHorizontal: theme.layout.isTiny ? 7 : 10,
  },
  smallText: {
    fontSize: theme.layout.isTiny ? 8 : 9,
  },
  board: {
    flex: 1,
    paddingHorizontal: screenHorizontal,
    paddingBottom: bottomScreenInset,
  },
  tip: {
    textAlign: 'center',
    marginTop: theme.layout.isTiny ? 14 : 24,
    minHeight: theme.layout.isTiny ? 18 : 24,
  },
  piles: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: theme.layout.isTiny ? 5 : 8,
  },
  pileHit: {
    flex: 1,
    height: theme.layout.isTiny ? '78%' : '82%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  rod: {
    position: 'absolute',
    bottom: theme.layout.isTiny ? 34 : 40,
    width: theme.layout.isTiny ? 6 : 8,
    height: theme.layout.isTiny ? '78%' : '82%',
    borderRadius: 4,
    backgroundColor: '#78501d',
  },
  rodSelected: {
    backgroundColor: theme.colors.goldBright,
  },
  discs: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexDirection: 'column-reverse',
  },
  disc: {
    borderWidth: 1,
    borderColor: 'rgba(244, 223, 189, 0.18)',
    marginTop: theme.layout.isTiny ? 3 : 4,
  },
  base: {
    width: '100%',
    height: theme.layout.isTiny ? 12 : 14,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panel,
  },
  pileLabel: {
    marginTop: theme.layout.isTiny ? 6 : 8,
    color: theme.colors.goldSoft,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 8 : 10,
    letterSpacing: theme.layout.isTiny ? 0.4 : 1,
    textTransform: 'uppercase',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 4, 3, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: screenHorizontal,
  },
  pauseCard: {
    width: '100%',
    maxWidth: 330,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panel,
    padding: theme.layout.isTiny ? 15 : 18,
    gap: theme.layout.isTiny ? 9 : 12,
  },
  pauseTitle: {
    color: theme.colors.gold,
    fontFamily: theme.fonts.title,
    fontSize: theme.layout.isTiny ? 18 : 22,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  pauseCopy: {
    textAlign: 'center',
  },
});

export default TowerGameScreen;
