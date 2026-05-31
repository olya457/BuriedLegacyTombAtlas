import React, {useCallback, useState} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import {AppButton, BodyText, Title} from '../components/Primitives';
import ScreenHeader from '../components/ScreenHeader';
import {matchRounds} from '../data/games';
import {getNumberValue} from '../storage/storage';
import {bottomScreenInset, compactGap, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

function ChallengeIntroScreen({navigation}: Props): React.JSX.Element {
  const [best, setBest] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getNumberValue('challengeBest').then(value => {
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
      <ScreenHeader title="Connection Challenge" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>🧩</Text>
        </View>
        <Title style={styles.title}>Match the Clues</Title>
        <BodyText style={styles.copy}>
          Five rounds of buried mysteries await. Each round presents three
          ancient clues and a set of discoveries. Match all inscriptions
          correctly to advance.
        </BodyText>
        <View style={styles.stats}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Rounds</Text>
            <Text style={styles.statValue}>5</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Best Score</Text>
            <Text style={styles.statValue}>
              {best}/{Math.min(5, matchRounds.length) * 3}
            </Text>
          </View>
        </View>
        <AppButton
          label="Begin Challenge"
          onPress={() => navigation.navigate('ChallengeGame')}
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
    paddingTop: theme.layout.isTiny ? 16 : 24,
    paddingBottom: bottomScreenInset + 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: compactGap,
  },
  iconBox: {
    width: theme.layout.isTiny ? 70 : 92,
    height: theme.layout.isTiny ? 70 : 92,
    borderRadius: theme.layout.isTiny ? 18 : 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.goldBright,
    shadowOpacity: 0.16,
    shadowRadius: 22,
  },
  icon: {
    fontSize: theme.layout.isTiny ? 26 : 34,
  },
  title: {
    textAlign: 'center',
    fontSize: theme.layout.isTiny ? 21 : 25,
    lineHeight: theme.layout.isTiny ? 26 : 31,
  },
  copy: {
    textAlign: 'center',
    maxWidth: 335,
  },
  stats: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    minHeight: theme.layout.isTiny ? 62 : 76,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panelDeep,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.layout.isTiny ? 4 : 7,
  },
  statLabel: {
    color: theme.colors.goldDark,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 9 : 10,
    letterSpacing: theme.layout.isTiny ? 0.8 : 1.2,
    textTransform: 'uppercase',
  },
  statValue: {
    color: theme.colors.goldBright,
    fontFamily: theme.fonts.title,
    fontSize: theme.layout.isTiny ? 21 : 25,
  },
  start: {
    width: '100%',
    marginTop: 4,
  },
});

export default ChallengeIntroScreen;
