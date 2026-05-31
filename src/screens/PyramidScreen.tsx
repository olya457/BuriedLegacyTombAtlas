import React, {useCallback, useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import ScreenHeader from '../components/ScreenHeader';
import {BodyText} from '../components/Primitives';
import {pyramidRiddles} from '../data/games';
import {getJsonValue} from '../storage/storage';
import {bottomScreenInset, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

function PyramidScreen({navigation}: Props): React.JSX.Element {
  const [solved, setSolved] = useState<number[]>([]);
  const rows = useMemo(() => [1, 2, 3, 4, 5, 6], []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getJsonValue<number[]>('pyramidSolved', []).then(value => {
        if (active) {
          setSolved(value);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  let itemIndex = 0;

  return (
    <AppScaffold>
      <ScreenHeader title="Pyramid of Knowledge" />
      <View style={styles.progressRow}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {width: `${(solved.length / pyramidRiddles.length) * 100}%`},
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {solved.length}/{pyramidRiddles.length}
        </Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.pyramid}>
          {rows.map(count => (
            <View key={count} style={styles.row}>
              {Array.from({length: count}).map(() => {
                const riddle = pyramidRiddles[itemIndex++];
                const done = solved.includes(riddle.id);
                return (
                  <Pressable
                    key={riddle.id}
                    onPress={() => navigation.navigate('PyramidChamber', {riddle})}
                    style={[styles.stone, done && styles.stoneSolved]}>
                    <Text style={[styles.stoneText, done && styles.stoneTextSolved]}>
                      {done ? '✓' : riddle.id}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
        <BodyText style={styles.copy}>
          Tap a stone to face its riddle. Answer correctly to illuminate the
          pyramid.
        </BodyText>
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: screenHorizontal,
    paddingTop: 4,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(79, 50, 16, 0.8)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.goldBright,
  },
  progressText: {
    color: theme.colors.goldBright,
    fontFamily: theme.fonts.body,
    fontSize: 12,
    fontWeight: '800',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 18 : 28,
    paddingBottom: bottomScreenInset + 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.layout.isTiny ? 18 : 28,
  },
  pyramid: {
    alignItems: 'center',
    gap: theme.layout.isTiny ? 6 : 8,
  },
  row: {
    flexDirection: 'row',
    gap: theme.layout.isTiny ? 6 : 8,
  },
  stone: {
    width: theme.layout.isTiny ? 36 : theme.layout.isCompact ? 42 : 47,
    height: theme.layout.isTiny ? 36 : theme.layout.isCompact ? 42 : 47,
    borderRadius: theme.layout.isTiny ? 7 : 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panelDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stoneSolved: {
    borderColor: theme.colors.goldBright,
    backgroundColor: theme.colors.gold,
  },
  stoneText: {
    color: theme.colors.goldSoft,
    fontFamily: theme.fonts.title,
    fontSize: theme.layout.isTiny ? 14 : 16,
  },
  stoneTextSolved: {
    color: '#080503',
    fontWeight: '900',
  },
  copy: {
    maxWidth: 290,
    textAlign: 'center',
  },
});

export default PyramidScreen;
