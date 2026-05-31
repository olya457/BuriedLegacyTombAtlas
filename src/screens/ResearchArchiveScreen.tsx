import React, {useCallback, useState} from 'react';
import {Pressable, ScrollView, Share, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import {AppButton, Badge, BodyText, Eyebrow, Title} from '../components/Primitives';
import ScreenHeader from '../components/ScreenHeader';
import {baseArticles} from '../data/articles';
import type {Article, PersonalNote} from '../data/types';
import {getPersonalNotes} from '../storage/storage';
import {bottomScreenInset, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

const noteToArticle = (note: PersonalNote): Article => ({
  id: note.id,
  title: note.title,
  tag: 'Personal Note',
  volume: 'Saved Discovery',
  tone: 'gold',
  preview: note.preview,
  body: [note.body],
  personal: true,
});

function ResearchArchiveScreen({navigation}: Props): React.JSX.Element {
  const [notes, setNotes] = useState<PersonalNote[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getPersonalNotes().then(value => {
        if (active) {
          setNotes(value);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const articles = [...notes.map(noteToArticle), ...baseArticles];
  const personalCount = notes.length;

  const share = (article: Article) => {
    Share.share({message: `${article.title}\n${article.preview}`});
  };

  return (
    <AppScaffold>
      <ScreenHeader
        title="Research Archive"
        subtitle={`${articles.length} articles · ${personalCount} personal notes`}
        action={() => navigation.navigate('NoteEditor')}
        actionLabel="New"
        actionIcon="+"
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {articles.map(article => (
          <View key={article.id} style={styles.card}>
            <Pressable
              onPress={() => navigation.navigate('ArticleDetail', {article})}
              style={styles.readArea}>
              <Badge label={article.tag} tone={article.tone} />
              <Title
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.82}
                style={styles.cardTitle}>
                {article.title}
              </Title>
              <Eyebrow numberOfLines={2} style={styles.volume}>
                {article.volume}
              </Eyebrow>
              <BodyText style={styles.preview} numberOfLines={3}>
                {article.preview}
              </BodyText>
            </Pressable>
            <View style={styles.cardActions}>
              <AppButton
                label="Read More"
                variant="ghost"
                onPress={() => navigation.navigate('ArticleDetail', {article})}
                style={styles.readButton}
              />
              <AppButton
                label="Share"
                icon="↗"
                variant="ghost"
                onPress={() => share(article)}
                style={styles.share}
                textStyle={styles.shareText}
              />
            </View>
          </View>
        ))}
        {articles.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📜</Text>
            <Title>No Notes Yet</Title>
            <BodyText>Start a personal field archive with your own discovery.</BodyText>
          </View>
        ) : null}
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 10 : 14,
    paddingBottom: bottomScreenInset + 16,
    gap: theme.layout.isTiny ? 10 : 14,
  },
  card: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panelDeep,
    padding: theme.layout.isTiny ? 11 : 14,
    gap: theme.layout.isTiny ? 10 : 14,
  },
  readArea: {
    gap: theme.layout.isTiny ? 5 : 7,
  },
  cardTitle: {
    fontSize: theme.layout.isTiny ? 16 : 18,
    lineHeight: theme.layout.isTiny ? 20 : 23,
  },
  volume: {
    color: theme.colors.goldSoft,
    letterSpacing: theme.layout.isTiny ? 1 : 1.6,
  },
  preview: {
    color: '#c9a066',
  },
  cardActions: {
    flexDirection: 'row',
    gap: theme.layout.isTiny ? 6 : 8,
  },
  readButton: {
    flex: 1,
    minHeight: theme.layout.isTiny ? 38 : 40,
  },
  share: {
    minHeight: theme.layout.isTiny ? 38 : 40,
    paddingHorizontal: theme.layout.isTiny ? 8 : 11,
  },
  shareText: {
    fontSize: 10,
  },
  empty: {
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyIcon: {
    fontSize: 44,
  },
});

export default ResearchArchiveScreen;
