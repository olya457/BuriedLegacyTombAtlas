import React from 'react';
import {Pressable, ScrollView, Share, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import {AppButton, Badge, BodyText, Title} from '../components/Primitives';
import {bottomScreenInset, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'SiteDetail'>;

function DetailSeparator(): React.JSX.Element {
  return (
    <View style={styles.detailSeparator}>
      <View style={styles.detailSeparatorLine} />
      <Text style={styles.detailSeparatorGlyph}>∨</Text>
      <View style={styles.detailSeparatorLine} />
    </View>
  );
}

function SiteDetailScreen({navigation, route}: Props): React.JSX.Element {
  const {site} = route.params;

  return (
    <AppScaffold>
      <View style={styles.header}>
        <View style={styles.headerActions}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backHit}>
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>
          <AppButton
            label="Share"
            icon="↗"
            variant="ghost"
            onPress={() => Share.share({message: `${site.title}\n${site.notes}`})}
            style={styles.shareButton}
            textStyle={styles.shareText}
          />
        </View>
        <Title
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.78}
          style={styles.headerTitle}>
          {site.title}
        </Title>
        <Text style={styles.headerSubtitle}>{site.subtitle}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.pyramid}>
            <View style={styles.pyramidLine} />
          </View>
          <Badge label={site.category} tone={site.badgeTone} />
        </View>
        <DetailSeparator />
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Research Notes</Text>
          <BodyText maxFontSizeMultiplier={1.08} style={styles.notes}>
            {site.notes}
          </BodyText>
        </View>
        <DetailSeparator />
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Coordinates</Text>
          <View style={styles.coordGrid}>
            <View style={styles.coordBox}>
              <Text style={styles.coordLabel}>Latitude</Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.76}
                style={styles.coordValue}>
                {site.latitude.toFixed(1)}° N
              </Text>
            </View>
            <View style={styles.coordBox}>
              <Text style={styles.coordLabel}>Longitude</Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.76}
                style={styles.coordValue}>
                {site.longitude.toFixed(1)}° E
              </Text>
            </View>
            <View style={styles.coordBox}>
              <Text style={styles.coordLabel}>Status</Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.68}
                style={styles.coordValue}>
                {site.status}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.infoPanel}>
          <Title
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.82}
            style={styles.panelTitle}>
            {site.region}
          </Title>
          <BodyText>{site.landscape}</BodyText>
        </View>
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: theme.colors.panel,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(149, 95, 25, 0.62)',
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 8 : 10,
    paddingBottom: theme.layout.isTiny ? 10 : 14,
    gap: theme.layout.isTiny ? 8 : 10,
  },
  headerActions: {
    minHeight: theme.layout.isTiny ? 34 : 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  backHit: {
    minHeight: 34,
    justifyContent: 'center',
    paddingRight: 14,
  },
  backText: {
    color: theme.colors.goldBright,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 11 : 13,
    fontWeight: '800',
    letterSpacing: theme.layout.isTiny ? 0.7 : 1,
    textTransform: 'uppercase',
  },
  shareButton: {
    minHeight: theme.layout.isTiny ? 32 : 36,
    minWidth: theme.layout.isTiny ? 86 : 104,
    paddingHorizontal: theme.layout.isTiny ? 10 : 14,
    borderColor: theme.colors.gold,
  },
  shareText: {
    fontSize: theme.layout.isTiny ? 9 : 11,
    letterSpacing: theme.layout.isTiny ? 0.8 : 1.2,
  },
  headerTitle: {
    marginTop: theme.layout.isTiny ? 2 : 4,
    color: theme.colors.text,
    fontSize: theme.layout.isTiny ? 23 : theme.layout.isCompact ? 27 : 31,
    lineHeight: theme.layout.isTiny ? 28 : theme.layout.isCompact ? 33 : 38,
  },
  headerSubtitle: {
    color: theme.colors.goldBright,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 12 : 14,
    lineHeight: theme.layout.isTiny ? 16 : 19,
  },
  content: {
    paddingHorizontal: screenHorizontal,
    paddingBottom: bottomScreenInset + 18,
  },
  hero: {
    minHeight: theme.layout.isTiny ? 56 : 76,
    justifyContent: 'flex-end',
    gap: theme.layout.isTiny ? 4 : 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(111, 71, 20, 0.58)',
    overflow: 'hidden',
  },
  pyramid: {
    position: 'absolute',
    alignSelf: 'center',
    top: theme.layout.isTiny ? 8 : 10,
    width: theme.layout.isTiny ? 74 : 92,
    height: theme.layout.isTiny ? 52 : 66,
    borderLeftWidth: theme.layout.isTiny ? 37 : 46,
    borderRightWidth: theme.layout.isTiny ? 37 : 46,
    borderBottomWidth: theme.layout.isTiny ? 52 : 66,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'rgba(211, 148, 36, 0.06)',
  },
  pyramidLine: {
    position: 'absolute',
    top: theme.layout.isTiny ? 34 : 42,
    left: theme.layout.isTiny ? -12 : -15,
    width: theme.layout.isTiny ? 68 : 86,
    height: 1,
    backgroundColor: 'rgba(211, 148, 36, 0.12)',
  },
  detailSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: theme.layout.isTiny ? 6 : 8,
    marginBottom: theme.layout.isTiny ? 4 : 6,
  },
  detailSeparatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(111, 71, 20, 0.6)',
  },
  detailSeparatorGlyph: {
    color: theme.colors.goldDark,
    fontSize: theme.layout.isTiny ? 18 : 20,
    lineHeight: theme.layout.isTiny ? 18 : 20,
  },
  section: {
    gap: theme.layout.isTiny ? 1 : 2,
  },
  sectionLabel: {
    color: theme.colors.goldBright,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 11 : 13,
    fontWeight: '900',
    letterSpacing: theme.layout.isTiny ? 2.2 : 3.2,
    lineHeight: theme.layout.isTiny ? 13 : 16,
    textTransform: 'uppercase',
  },
  notes: {
    color: '#d8b574',
    fontSize: theme.layout.isTiny ? 14 : theme.layout.isCompact ? 15 : 16,
    lineHeight: theme.layout.isTiny ? 23 : theme.layout.isCompact ? 25 : 26,
    marginTop: 0,
  },
  coordGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.layout.isTiny ? 7 : 10,
    marginTop: theme.layout.isTiny ? 2 : 3,
  },
  coordBox: {
    flex: 1,
    minWidth: theme.layout.isTiny ? 88 : 104,
    minHeight: theme.layout.isTiny ? 72 : 82,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(211, 148, 36, 0.78)',
    backgroundColor: '#25180f',
    paddingHorizontal: theme.layout.isTiny ? 9 : 12,
    paddingVertical: theme.layout.isTiny ? 9 : 11,
    justifyContent: 'space-between',
  },
  coordLabel: {
    color: '#b98331',
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 9 : 11,
    fontWeight: '800',
    letterSpacing: theme.layout.isTiny ? 1.1 : 1.8,
    textTransform: 'uppercase',
  },
  coordValue: {
    color: theme.colors.goldBright,
    fontFamily: theme.fonts.title,
    fontSize: theme.layout.isTiny ? 16 : 20,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  infoPanel: {
    marginTop: theme.layout.isTiny ? 14 : 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(211, 148, 36, 0.62)',
    backgroundColor: '#130c08',
    padding: theme.layout.isTiny ? 13 : 18,
    gap: theme.layout.isTiny ? 8 : 10,
  },
  panelTitle: {
    fontSize: theme.layout.isTiny ? 19 : 24,
    lineHeight: theme.layout.isTiny ? 24 : 30,
  },
});

export default SiteDetailScreen;
