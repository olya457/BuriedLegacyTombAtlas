import React, {useMemo, useState} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import {AppButton, BodyText, Eyebrow} from '../components/Primitives';
import {matchRounds} from '../data/games';
import {bottomScreenInset, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ChallengeGame'>;
type Assignments = Record<string, string>;

const roundLimit = 5;

function ChallengeGameScreen({navigation}: Props): React.JSX.Element {
  const rounds = useMemo(() => matchRounds.slice(0, roundLimit), []);
  const [roundIndex, setRoundIndex] = useState(0);
  const [assignments, setAssignments] = useState<Assignments>({});
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [pause, setPause] = useState(false);
  const round = rounds[roundIndex];
  const total = rounds.length * 3;
  const placedCount = Object.keys(assignments).length;

  const assignOption = (statementId: string) => {
    if (revealed || !selectedOption) {
      return;
    }
    setAssignments(value => ({...value, [statementId]: selectedOption}));
    setSelectedOption(null);
  };

  const clearAssignment = (statementId: string) => {
    if (revealed) {
      return;
    }
    setAssignments(value => {
      const next = {...value};
      delete next[statementId];
      return next;
    });
  };

  const confirm = () => {
    if (placedCount < 3) {
      return;
    }
    const correct = round.statements.reduce(
      (count, statement) =>
        assignments[statement.id] === statement.correctOptionId ? count + 1 : count,
      0,
    );
    setScore(value => value + correct);
    setRevealed(true);
  };

  const next = () => {
    if (roundIndex === rounds.length - 1) {
      const finalScore = score;
      navigation.replace('ChallengeResult', {score: finalScore, total});
      return;
    }
    setRoundIndex(value => value + 1);
    setAssignments({});
    setSelectedOption(null);
    setRevealed(false);
  };

  const visibleOptions = round.options.filter(
    option => !Object.values(assignments).includes(option.id),
  );

  return (
    <AppScaffold>
      <View style={styles.top}>
        <View>
          <Text style={styles.topLabel}>
            Round {roundIndex + 1} / {rounds.length}
          </Text>
          <View style={styles.progress}>
            <View
              style={[
                styles.progressFill,
                {width: `${((roundIndex + 1) / rounds.length) * 100}%`},
              ]}
            />
          </View>
        </View>
        <View style={styles.topRight}>
          <Text style={styles.score}>Score {score}</Text>
          <AppButton
            label="Pause"
            icon="⏸"
            variant="ghost"
            onPress={() => setPause(true)}
            style={styles.pauseButton}
            textStyle={styles.pauseText}
          />
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Eyebrow>Ancient Clues</Eyebrow>
        {round.statements.map(statement => {
          const answerId = assignments[statement.id];
          const answer = round.options.find(option => option.id === answerId);
          const correct = answerId === statement.correctOptionId;
          return (
            <Pressable
              key={statement.id}
              onPress={() =>
                answerId
                  ? clearAssignment(statement.id)
                  : assignOption(statement.id)
              }
              style={[
                styles.clueCard,
                answerId && styles.clueFilled,
                revealed && correct && styles.clueCorrect,
                revealed && answerId && !correct && styles.clueWrong,
              ]}>
              <View style={styles.clueRow}>
                <Text style={styles.clueIcon}>⭐</Text>
                <BodyText style={styles.clueText}>{statement.text}</BodyText>
              </View>
              <View style={styles.dropZone}>
                <Text
                  style={[
                    styles.dropText,
                    answer && styles.dropTextFilled,
                    revealed && correct && styles.correctText,
                    revealed && answerId && !correct && styles.wrongText,
                  ]}>
                  {answer?.label ?? 'Drop discovery'}
                </Text>
              </View>
            </Pressable>
          );
        })}
        {!revealed ? (
          <>
            <Eyebrow>Discoveries · Drag or Tap</Eyebrow>
            <View style={styles.options}>
              {visibleOptions.map(option => (
                <Pressable
                  key={option.id}
                  onPress={() => setSelectedOption(option.id)}
                  style={[
                    styles.option,
                    selectedOption === option.id && styles.optionSelected,
                  ]}>
                  <Text style={styles.optionText}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
      <View style={styles.footer}>
        <AppButton
          label={
            revealed
              ? 'Next'
              : placedCount === 3
              ? 'Confirm Matches'
              : 'Place All 3 Discoveries'
          }
          onPress={revealed ? next : confirm}
          disabled={!revealed && placedCount < 3}
        />
      </View>
      <Modal visible={pause} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.pauseCard}>
            <Text style={styles.pauseTitle}>Paused</Text>
            <BodyText style={styles.pauseCopy}>
              The expedition rests. Your progress is preserved.
            </BodyText>
            <AppButton label="Resume Challenge" onPress={() => setPause(false)} />
            <AppButton
              label="Abandon & Exit"
              variant="ghost"
              onPress={() => navigation.navigate('MainTabs', {tab: 'challenge'})}
            />
          </View>
        </View>
      </Modal>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  top: {
    minHeight: theme.layout.isTiny ? 58 : 68,
    backgroundColor: theme.colors.panel,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(111, 71, 20, 0.55)',
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 6 : 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.layout.isTiny ? 10 : 16,
  },
  topLabel: {
    color: theme.colors.goldBright,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 10 : 11,
    fontWeight: '800',
    letterSpacing: theme.layout.isTiny ? 0.7 : 1.1,
    textTransform: 'uppercase',
  },
  progress: {
    width: theme.layout.isTiny ? 132 : 170,
    height: 4,
    marginTop: theme.layout.isTiny ? 7 : 10,
    borderRadius: 2,
    backgroundColor: 'rgba(79, 50, 16, 0.8)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.goldBright,
  },
  topRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  score: {
    color: theme.colors.goldSoft,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 10 : 11,
    textTransform: 'uppercase',
  },
  pauseButton: {
    minHeight: theme.layout.isTiny ? 26 : 28,
    paddingHorizontal: theme.layout.isTiny ? 8 : 10,
  },
  pauseText: {
    fontSize: 8,
  },
  content: {
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 12 : 18,
    paddingBottom: bottomScreenInset + (theme.layout.isTiny ? 70 : 84),
    gap: theme.layout.isTiny ? 8 : 10,
  },
  clueCard: {
    borderRadius: 9,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panelDeep,
    padding: theme.layout.isTiny ? 8 : 10,
    gap: theme.layout.isTiny ? 7 : 9,
  },
  clueFilled: {
    backgroundColor: theme.colors.panel,
  },
  clueCorrect: {
    borderColor: theme.colors.teal,
    backgroundColor: theme.colors.tealDeep,
  },
  clueWrong: {
    borderColor: theme.colors.red,
    backgroundColor: theme.colors.redDeep,
  },
  clueRow: {
    flexDirection: 'row',
    gap: theme.layout.isTiny ? 7 : 9,
  },
  clueIcon: {
    fontSize: theme.layout.isTiny ? 13 : 15,
  },
  clueText: {
    flex: 1,
    fontSize: theme.layout.isTiny ? 11 : 12,
    lineHeight: theme.layout.isTiny ? 16 : 18,
    color: theme.colors.text,
  },
  dropZone: {
    minHeight: theme.layout.isTiny ? 30 : 34,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(111, 71, 20, 0.45)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.layout.isTiny ? 8 : 10,
  },
  dropText: {
    color: 'rgba(184, 143, 83, 0.36)',
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 9 : 11,
    fontWeight: '800',
    letterSpacing: theme.layout.isTiny ? 0.5 : 0.9,
    textTransform: 'uppercase',
  },
  dropTextFilled: {
    color: theme.colors.goldBright,
  },
  correctText: {
    color: theme.colors.teal,
  },
  wrongText: {
    color: theme.colors.red,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.layout.isTiny ? 6 : 8,
  },
  option: {
    minHeight: theme.layout.isTiny ? 32 : 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panel,
    paddingHorizontal: theme.layout.isTiny ? 9 : 12,
    justifyContent: 'center',
  },
  optionSelected: {
    borderColor: theme.colors.goldBright,
    backgroundColor: 'rgba(211, 148, 36, 0.28)',
  },
  optionText: {
    color: theme.colors.gold,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 9 : 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 9 : 12,
    paddingBottom: bottomScreenInset,
    backgroundColor: theme.colors.panel,
    borderTopWidth: 1,
    borderTopColor: 'rgba(111, 71, 20, 0.55)',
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

export default ChallengeGameScreen;
