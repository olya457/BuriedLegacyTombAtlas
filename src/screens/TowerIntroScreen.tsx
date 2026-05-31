import React, {useCallback, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import ScreenHeader from '../components/ScreenHeader';
import {AppButton, BodyText, Title} from '../components/Primitives';
import {getJsonValue} from '../storage/storage';
import {bottomScreenInset, compactGap, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

type TowerBest = Record<string, number>;

function TowerIntroScreen({navigation}: Props): React.JSX.Element {
  const [stones, setStones] = useState(3);
  const [best, setBest] = useState<TowerBest>({});

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getJsonValue<TowerBest>('towerBest', {}).then(value => {
        if (active) {
          setBest(value);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <AppScaffold>
      <ScreenHeader title="Tower of Hanoi" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>🛕</Text>
        </View>
        <Title style={styles.title}>The Stacked Sanctuary</Title>
        <BodyText style={styles.copy}>
          Move the entire stack of sacred stones from the first pillar to the
          last. A larger stone may never rest upon a smaller one.
        </BodyText>
        <BodyText style={styles.copy}>
          Race against the clock and against your own best time.
        </BodyText>
        <Text style={styles.selectorLabel}>Number of Stones</Text>
        <View style={styles.selector}>
          {[3, 4, 5].map(value => (
            <Pressable
              key={value}
              onPress={() => setStones(value)}
              style={[styles.choice, stones === value && styles.choiceActive]}>
              <Text
                style={[
                  styles.choiceText,
                  stones === value && styles.choiceTextActive,
                ]}>
                {value}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.minimum}>Minimum moves: {Math.pow(2, stones) - 1}</Text>
        <View style={styles.bestBox}>
          <Text style={styles.bestLabel}>Best Time ({stones} Stones)</Text>
          <Text style={styles.bestValue}>
            {best[String(stones)] ? best[String(stones)].toFixed(2) : '—'}
          </Text>
        </View>
        <AppButton
          label="Enter the Sanctuary"
          onPress={() => navigation.navigate('TowerGame', {stones})}
          style={styles.start}
        />
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 14 : 22,
    paddingBottom: bottomScreenInset + 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: compactGap,
  },
  iconBox: {
    width: theme.layout.isTiny ? 70 : 96,
    height: theme.layout.isTiny ? 70 : 96,
    borderRadius: theme.layout.isTiny ? 18 : 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.goldBright,
    shadowOpacity: 0.18,
    shadowRadius: 22,
  },
  icon: {
    fontSize: theme.layout.isTiny ? 28 : 38,
  },
  title: {
    textAlign: 'center',
    fontSize: theme.layout.isTiny ? 21 : 26,
    lineHeight: theme.layout.isTiny ? 26 : 32,
  },
  copy: {
    textAlign: 'center',
    maxWidth: 330,
  },
  selectorLabel: {
    marginTop: theme.layout.isTiny ? 2 : 8,
    color: theme.colors.gold,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 9 : 10,
    letterSpacing: theme.layout.isTiny ? 1.4 : 2.4,
    textTransform: 'uppercase',
  },
  selector: {
    flexDirection: 'row',
    gap: 9,
    width: '100%',
  },
  choice: {
    flex: 1,
    minHeight: theme.layout.isTiny ? 42 : 50,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceActive: {
    backgroundColor: theme.colors.gold,
    borderColor: theme.colors.goldBright,
  },
  choiceText: {
    color: theme.colors.text,
    fontFamily: theme.fonts.title,
    fontSize: theme.layout.isTiny ? 17 : 20,
  },
  choiceTextActive: {
    color: '#080503',
    fontWeight: '900',
  },
  minimum: {
    color: theme.colors.goldSoft,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 10 : 11,
    letterSpacing: theme.layout.isTiny ? 0.5 : 1,
    textTransform: 'uppercase',
  },
  bestBox: {
    width: '100%',
    minHeight: theme.layout.isTiny ? 66 : 82,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panelDeep,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  bestLabel: {
    color: theme.colors.goldDark,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 9 : 10,
    letterSpacing: theme.layout.isTiny ? 0.8 : 1.2,
    textTransform: 'uppercase',
  },
  bestValue: {
    color: theme.colors.goldBright,
    fontFamily: theme.fonts.title,
    fontSize: theme.layout.isTiny ? 22 : 26,
  },
  start: {
    width: '100%',
  },
});

export default TowerIntroScreen;
