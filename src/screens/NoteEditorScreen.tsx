import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import ScreenHeader from '../components/ScreenHeader';
import {AppButton, Eyebrow, TextField} from '../components/Primitives';
import type {PersonalNote} from '../data/types';
import {getPersonalNotes, savePersonalNotes} from '../storage/storage';
import {bottomScreenInset, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'NoteEditor'>;

function NoteEditorScreen({navigation, route}: Props): React.JSX.Element {
  const noteId = route.params?.noteId;
  const [title, setTitle] = useState('');
  const [preview, setPreview] = useState('');
  const [body, setBody] = useState('');
  const [notes, setNotes] = useState<PersonalNote[]>([]);

  useEffect(() => {
    getPersonalNotes().then(value => {
      setNotes(value);
      const current = value.find(note => note.id === noteId);
      if (current) {
        setTitle(current.title);
        setPreview(current.preview);
        setBody(current.body);
      }
    });
  }, [noteId]);

  const save = async () => {
    const cleanTitle = title.trim();
    const cleanPreview = preview.trim();
    const cleanBody = body.trim();
    if (!cleanTitle || !cleanPreview || !cleanBody) {
      return;
    }

    const nextNote: PersonalNote = {
      id: noteId ?? `${Date.now()}`,
      title: cleanTitle,
      preview: cleanPreview,
      body: cleanBody,
      createdAt: new Date().toISOString(),
    };

    const nextNotes = noteId
      ? notes.map(note => (note.id === noteId ? nextNote : note))
      : [nextNote, ...notes];
    await savePersonalNotes(nextNotes);
    navigation.navigate('MainTabs', {tab: 'research'});
  };

  const canSave = Boolean(title.trim() && preview.trim() && body.trim());

  return (
    <AppScaffold withKeyboard>
      <ScreenHeader
        title={noteId ? 'Edit Research Note' : 'New Research Note'}
        subtitle="Record your own discovery"
        back={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.field}>
          <Eyebrow>Title</Eyebrow>
          <TextField
            value={title}
            onChangeText={setTitle}
            placeholder="Name your discovery..."
          />
        </View>
        <View style={styles.field}>
          <Eyebrow>Short Preview</Eyebrow>
          <TextField
            value={preview}
            onChangeText={setPreview}
            placeholder="A one-line summary..."
            multiline
            style={styles.preview}
          />
        </View>
        <View style={styles.field}>
          <Eyebrow>Full Note</Eyebrow>
          <TextField
            value={body}
            onChangeText={setBody}
            placeholder="Write your research findings here..."
            multiline
            style={styles.body}
          />
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <AppButton
          label="Save to Archive"
          onPress={save}
          disabled={!canSave}
          style={styles.save}
        />
      </View>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 12 : 18,
    paddingBottom: bottomScreenInset + (theme.layout.isTiny ? 82 : 100),
    gap: theme.layout.isTiny ? 16 : 22,
  },
  field: {
    gap: theme.layout.isTiny ? 7 : 10,
  },
  preview: {
    minHeight: theme.layout.isTiny ? 50 : 58,
  },
  body: {
    minHeight: theme.layout.isTiny ? 130 : 168,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 10 : 14,
    paddingBottom: bottomScreenInset,
    borderTopWidth: 1,
    borderTopColor: 'rgba(111, 71, 20, 0.55)',
    backgroundColor: theme.colors.panel,
  },
  save: {
    minHeight: theme.layout.isTiny ? 42 : 48,
  },
});

export default NoteEditorScreen;
