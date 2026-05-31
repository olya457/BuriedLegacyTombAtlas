import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import ScreenHeader from '../components/ScreenHeader';
import {
  AppButton,
  BodyText,
  Eyebrow,
  Separator,
  TextField,
} from '../components/Primitives';
import {getJsonValue, setJsonValue} from '../storage/storage';
import {bottomScreenInset, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'PyramidChamber'>;
type Attempt = {text: string; correct: boolean};
type AttemptMap = Record<string, Attempt[]>;

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9а-яіїєґ -]/gi, '')
    .trim();

function PyramidChamberScreen({navigation, route}: Props): React.JSX.Element {
  const {riddle} = route.params;
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState<number[]>([]);
  const [attemptMap, setAttemptMap] = useState<AttemptMap>({});
  const attempts = attemptMap[String(riddle.id)] ?? [];
  const isSolved = solved.includes(riddle.id);

  useEffect(() => {
    getJsonValue<number[]>('pyramidSolved', []).then(setSolved);
    getJsonValue<AttemptMap>('pyramidAttempts', {}).then(setAttemptMap);
  }, [riddle.id]);

  const submit = async () => {
    const correct = normalize(answer) === normalize(riddle.answer);
    const nextAttempts: AttemptMap = {
      ...attemptMap,
      [String(riddle.id)]: [{text: answer.trim(), correct}, ...attempts].slice(0, 4),
    };
    const nextSolved = correct
      ? Array.from(new Set([...solved, riddle.id]))
      : solved;

    setAttemptMap(nextAttempts);
    setSolved(nextSolved);
    setAnswer('');
    await setJsonValue('pyramidAttempts', nextAttempts);
    await setJsonValue('pyramidSolved', nextSolved);
  };

  return (
    <AppScaffold withKeyboard>
      <ScreenHeader
        title={`Chamber ${riddle.id}`}
        subtitle="Answer to fill this stone"
        back={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={[styles.stone, isSolved && styles.stoneSolved]}>
          <Text style={[styles.stoneIcon, isSolved && styles.stoneIconSolved]}>
            {isSolved ? '✓' : '🔒'}
          </Text>
        </View>
        <View style={styles.questionCard}>
          <Eyebrow>Riddle of the Chamber</Eyebrow>
          <Text
            maxFontSizeMultiplier={1.12}
            style={styles.question}>
            {riddle.question}
          </Text>
          {showHint ? <BodyText style={styles.hint}>{riddle.hint}</BodyText> : null}
        </View>
        {!isSolved ? (
          <View style={styles.answerRow}>
            <TextField
              value={answer}
              onChangeText={setAnswer}
              placeholder="Enter your answer..."
              style={styles.input}
              autoCapitalize="words"
            />
            <View style={styles.buttons}>
              <AppButton
                label="Hint"
                variant="ghost"
                onPress={() => setShowHint(true)}
                style={styles.hintButton}
              />
              <AppButton
                label="Inscribe Answer"
                onPress={submit}
                disabled={!answer.trim()}
                style={styles.submit}
              />
            </View>
          </View>
        ) : null}
        <Separator />
        <Eyebrow>Previous Attempts</Eyebrow>
        <View style={styles.attempts}>
          {attempts.length ? (
            attempts.map((attempt, index) => (
              <View
                key={`${attempt.text}-${index}`}
                style={[
                  styles.attempt,
                  attempt.correct && styles.attemptCorrect,
                ]}>
                <Text style={styles.attemptIcon}>{attempt.correct ? '✓' : '×'}</Text>
                <Text numberOfLines={2} style={styles.attemptText}>
                  {attempt.text}
                </Text>
                <Text style={styles.attemptStatus}>
                  {attempt.correct ? 'Correct' : 'Missed'}
                </Text>
              </View>
            ))
          ) : (
            <BodyText>No attempts carved yet.</BodyText>
          )}
        </View>
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 12 : 18,
    paddingBottom: bottomScreenInset + 18,
    gap: theme.layout.isTiny ? 10 : 14,
  },
  stone: {
    width: theme.layout.isTiny ? 52 : 64,
    height: theme.layout.isTiny ? 52 : 64,
    borderRadius: theme.layout.isTiny ? 10 : 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panel,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  stoneSolved: {
    backgroundColor: theme.colors.gold,
    borderColor: theme.colors.goldBright,
  },
  stoneIcon: {
    fontSize: theme.layout.isTiny ? 20 : 25,
  },
  stoneIconSolved: {
    color: '#070403',
  },
  questionCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panelDeep,
    padding: theme.layout.isTiny ? 12 : 16,
    gap: theme.layout.isTiny ? 9 : 12,
  },
  question: {
    color: theme.colors.text,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 16 : 18,
    lineHeight: theme.layout.isTiny ? 24 : 28,
  },
  hint: {
    color: theme.colors.goldBright,
  },
  answerRow: {
    gap: theme.layout.isTiny ? 9 : 12,
  },
  input: {
    minHeight: theme.layout.isTiny ? 44 : 52,
  },
  buttons: {
    flexDirection: 'row',
    gap: theme.layout.isTiny ? 7 : 10,
  },
  hintButton: {
    width: theme.layout.isTiny ? 66 : 76,
  },
  submit: {
    flex: 1,
  },
  attempts: {
    gap: 8,
  },
  attempt: {
    minHeight: theme.layout.isTiny ? 38 : 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(111, 71, 20, 0.7)',
    backgroundColor: theme.colors.panelDeep,
    paddingHorizontal: theme.layout.isTiny ? 9 : 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.isTiny ? 7 : 10,
  },
  attemptCorrect: {
    borderColor: theme.colors.teal,
    backgroundColor: theme.colors.tealDeep,
  },
  attemptIcon: {
    color: theme.colors.gold,
    fontSize: theme.layout.isTiny ? 15 : 18,
  },
  attemptText: {
    flex: 1,
    color: '#d2ad73',
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 12 : 14,
  },
  attemptStatus: {
    color: theme.colors.goldSoft,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 8 : 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});

export default PyramidChamberScreen;
