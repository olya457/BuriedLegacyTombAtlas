import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, {
  Marker,
  PROVIDER_DEFAULT,
  type Region,
} from 'react-native-maps';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AppScaffold from '../components/AppScaffold';
import {AppButton, Badge, BodyText, Eyebrow, TextField, Title} from '../components/Primitives';
import {locations} from '../data/locations';
import type {LocationSite} from '../data/types';
import {bottomScreenInset, screenHorizontal, theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

const egyptRegion: Region = {
  latitude: 26.6,
  longitude: 31.7,
  latitudeDelta: 8.8,
  longitudeDelta: 6.2,
};

function AtlasScreen({navigation}: Props): React.JSX.Element {
  const mapRef = useRef<MapView>(null);
  const [mode, setMode] = useState<'locations' | 'map'>('locations');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<LocationSite>(locations[0]);
  const [popupVisible, setPopupVisible] = useState(false);
  const [region, setRegion] = useState<Region>(egyptRegion);

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) {
      return locations;
    }
    return locations.filter(site =>
      `${site.title} ${site.subtitle} ${site.category} ${site.region}`
        .toLowerCase()
        .includes(value),
    );
  }, [query]);

  const openSite = (site: LocationSite) => navigation.navigate('SiteDetail', {site});

  const shareSite = (site: LocationSite) => {
    Share.share({
      message: `${site.title}\n${site.category}\n${site.notes}`,
    });
  };

  const moveMap = useCallback((nextRegion: Region) => {
    setRegion(nextRegion);
    mapRef.current?.animateToRegion(nextRegion, 350);
  }, []);

  const focusSite = useCallback((site: LocationSite, delta = 1.9) => {
    moveMap({
      latitude: site.latitude,
      longitude: site.longitude,
      latitudeDelta: delta,
      longitudeDelta: delta,
    });
  }, [moveMap]);

  const openMapSite = (site: LocationSite) => {
    setSelected(site);
    setPopupVisible(true);
    setMode('map');
  };

  const zoomBy = (factor: number) => {
    moveMap({
      ...region,
      latitudeDelta: Math.max(0.25, Math.min(12, region.latitudeDelta * factor)),
      longitudeDelta: Math.max(0.25, Math.min(12, region.longitudeDelta * factor)),
    });
  };

  useEffect(() => {
    if (mode === 'map' && popupVisible) {
      requestAnimationFrame(() => focusSite(selected));
    }
  }, [focusSite, mode, popupVisible, selected]);

  return (
    <AppScaffold>
      <View style={styles.header}>
        <Title numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {'{ Tomb Atlas }'}
        </Title>
        <TextField
          value={query}
          onChangeText={setQuery}
          placeholder="Search locations..."
          style={styles.search}
        />
        <View style={styles.segment}>
          <Pressable
            onPress={() => setMode('locations')}
            style={[styles.segmentItem, mode === 'locations' && styles.segmentActive]}>
            <Text
              style={[
                styles.segmentText,
                mode === 'locations' && styles.segmentTextActive,
              ]}>
              Locations
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('map')}
            style={[styles.segmentItem, mode === 'map' && styles.segmentActive]}>
            <Text
              style={[styles.segmentText, mode === 'map' && styles.segmentTextActive]}>
              Map
            </Text>
          </Pressable>
        </View>
      </View>
      {mode === 'locations' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}>
          {filtered.map(site => (
            <View key={site.id} style={styles.siteCard}>
              <View style={styles.cardTop}>
                <View style={styles.cardText}>
                  <Badge label={site.category} tone={site.badgeTone} />
                  <Title
                    numberOfLines={2}
                    adjustsFontSizeToFit
                    minimumFontScale={0.82}
                    style={styles.siteTitle}>
                    {site.title}
                  </Title>
                  <Eyebrow numberOfLines={2} style={styles.subtitle}>
                    {site.subtitle}
                  </Eyebrow>
                </View>
                <Pressable
                  onPress={() => openMapSite(site)}
                  style={styles.pinButton}>
                  <Text style={styles.pinIcon}>📍</Text>
                </Pressable>
              </View>
              <BodyText style={styles.notes} numberOfLines={theme.layout.isCompact ? 2 : 3}>
                {site.notes}
              </BodyText>
              <View style={styles.cardActions}>
                <AppButton
                  label="Explore Site"
                  onPress={() => openSite(site)}
                  style={styles.explore}
                />
                <AppButton
                  label="Share"
                  variant="ghost"
                  onPress={() => shareSite(site)}
                  style={styles.share}
                  textStyle={styles.shareText}
                />
              </View>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.mapWrap}>
          <MapView
            ref={mapRef}
            provider={PROVIDER_DEFAULT}
            style={styles.map}
            initialRegion={egyptRegion}
            onRegionChangeComplete={setRegion}>
            {filtered.map(site => (
              <Marker
                key={site.id}
                coordinate={{latitude: site.latitude, longitude: site.longitude}}
                onPress={() => {
                  setSelected(site);
                  setPopupVisible(true);
                  focusSite(site);
                }}>
                <View style={styles.mapPinOuter}>
                  <View style={styles.mapPinInner} />
                </View>
              </Marker>
            ))}
          </MapView>
          <View style={styles.mapTag}>
            <Text style={styles.mapTagText}>Ancient Egypt · Tomb Atlas</Text>
          </View>
          <View style={styles.mapControls}>
            <Pressable onPress={() => zoomBy(0.55)} style={styles.mapControlButton}>
              <Text style={styles.mapControlText}>＋</Text>
            </Pressable>
            <Pressable onPress={() => zoomBy(1.75)} style={styles.mapControlButton}>
              <Text style={styles.mapControlText}>−</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                popupVisible ? focusSite(selected) : moveMap(egyptRegion)
              }
              style={styles.mapControlButton}>
              <Text style={styles.mapControlText}>⌖</Text>
            </Pressable>
          </View>
          {popupVisible ? (
            <View style={styles.mapCard}>
              <View style={styles.mapCloseRow}>
                <Badge label={selected.category} tone={selected.badgeTone} />
                <Pressable
                  onPress={() => setPopupVisible(false)}
                  hitSlop={10}
                  style={styles.close}>
                  <Text style={styles.closeText}>×</Text>
                </Pressable>
              </View>
              <Title
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.82}
                style={styles.mapTitle}>
                {selected.title}
              </Title>
              <BodyText numberOfLines={theme.layout.isCompact ? 2 : 3} style={styles.mapNotes}>
                {selected.notes}
              </BodyText>
              <View style={styles.cardActions}>
                <AppButton
                  label="View Details"
                  onPress={() => openSite(selected)}
                  style={styles.explore}
                />
                <AppButton
                  label="Share"
                  variant="ghost"
                  onPress={() => shareSite(selected)}
                  style={styles.share}
                  textStyle={styles.shareText}
                />
              </View>
            </View>
          ) : null}
        </View>
      )}
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: screenHorizontal,
    paddingBottom: theme.layout.isTiny ? 8 : theme.layout.isCompact ? 10 : 16,
    gap: theme.layout.isTiny ? 7 : theme.layout.isCompact ? 9 : 14,
  },
  search: {
    minHeight: theme.layout.isTiny ? 34 : theme.layout.isCompact ? 38 : 42,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: theme.colors.panel,
    borderRadius: 8,
    overflow: 'hidden',
    minHeight: theme.layout.isTiny ? 34 : theme.layout.isCompact ? 38 : 42,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  segmentActive: {
    backgroundColor: 'rgba(211, 148, 36, 0.09)',
    borderBottomColor: theme.colors.goldBright,
  },
  segmentText: {
    color: theme.colors.goldSoft,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isTiny ? 9 : theme.layout.isCompact ? 10 : 12,
    fontWeight: '800',
    letterSpacing: theme.layout.isTiny ? 1.1 : 1.7,
    textTransform: 'uppercase',
  },
  segmentTextActive: {
    color: theme.colors.goldBright,
  },
  listContent: {
    paddingHorizontal: screenHorizontal,
    paddingTop: theme.layout.isTiny ? 6 : theme.layout.isCompact ? 8 : 10,
    paddingBottom: bottomScreenInset + (theme.layout.isCompact ? 10 : 16),
    gap: theme.layout.isTiny ? 8 : theme.layout.isCompact ? 10 : 14,
  },
  siteCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.panelDeep,
    padding: theme.layout.isTiny ? 9 : theme.layout.isCompact ? 11 : 14,
    gap: theme.layout.isTiny ? 7 : theme.layout.isCompact ? 9 : 12,
    borderTopColor: theme.colors.goldBright,
    borderTopWidth: 2,
  },
  cardTop: {
    flexDirection: 'row',
    gap: theme.layout.isTiny ? 7 : theme.layout.isCompact ? 9 : 12,
  },
  cardText: {
    flex: 1,
    minWidth: 0,
    gap: theme.layout.isTiny ? 4 : 6,
  },
  siteTitle: {
    fontSize: theme.layout.isTiny ? 14 : theme.layout.isCompact ? 15 : 17,
    lineHeight: theme.layout.isTiny ? 18 : theme.layout.isCompact ? 19 : 21,
  },
  subtitle: {
    letterSpacing: theme.layout.isTiny ? 1.1 : 1.8,
    color: theme.colors.goldSoft,
  },
  pinButton: {
    width: theme.layout.isTiny ? 32 : theme.layout.isCompact ? 36 : 42,
    height: theme.layout.isTiny ? 32 : theme.layout.isCompact ? 36 : 42,
    borderRadius: theme.layout.isTiny ? 8 : 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.panel,
  },
  pinIcon: {
    fontSize: theme.layout.isTiny ? 14 : theme.layout.isCompact ? 15 : 18,
  },
  notes: {
    color: '#d2ad73',
  },
  cardActions: {
    flexDirection: 'row',
    gap: theme.layout.isTiny ? 5 : theme.layout.isCompact ? 6 : 8,
    alignItems: 'center',
  },
  explore: {
    flex: 1,
    minHeight: theme.layout.isTiny ? 34 : theme.layout.isCompact ? 36 : 40,
  },
  share: {
    minHeight: theme.layout.isTiny ? 34 : theme.layout.isCompact ? 36 : 40,
    minWidth: theme.layout.isTiny ? 78 : theme.layout.isCompact ? 86 : 96,
    paddingHorizontal: theme.layout.isTiny ? 7 : theme.layout.isCompact ? 8 : 11,
    justifyContent: 'center',
  },
  shareText: {
    flex: 1,
    fontSize: theme.layout.isTiny ? 9 : 10,
    textAlign: 'center',
  },
  mapWrap: {
    flex: 1,
    overflow: 'hidden',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapTag: {
    position: 'absolute',
    left: screenHorizontal,
    top: theme.layout.isCompact ? 12 : 18,
    borderRadius: 8,
    backgroundColor: 'rgba(31, 21, 13, 0.94)',
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.layout.isCompact ? 9 : 12,
    paddingVertical: theme.layout.isCompact ? 5 : 7,
  },
  mapTagText: {
    color: theme.colors.gold,
    fontFamily: theme.fonts.body,
    fontSize: theme.layout.isCompact ? 9 : 10,
    letterSpacing: theme.layout.isCompact ? 1.1 : 1.7,
    textTransform: 'uppercase',
  },
  mapPinOuter: {
    width: theme.layout.isCompact ? 34 : 40,
    height: theme.layout.isCompact ? 34 : 40,
    borderRadius: theme.layout.isCompact ? 17 : 20,
    borderWidth: 3,
    borderColor: 'rgba(211, 148, 36, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(211, 148, 36, 0.12)',
  },
  mapPinInner: {
    width: theme.layout.isCompact ? 19 : 23,
    height: theme.layout.isCompact ? 19 : 23,
    borderRadius: theme.layout.isCompact ? 10 : 12,
    backgroundColor: theme.colors.goldBright,
    borderWidth: 4,
    borderColor: '#100905',
  },
  mapCard: {
    position: 'absolute',
    left: screenHorizontal + 10,
    right: screenHorizontal + 10,
    top: '50%',
    transform: [{translateY: theme.layout.isCompact ? -82 : -92}],
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'rgba(31, 21, 13, 0.97)',
    padding: theme.layout.isTiny ? 9 : theme.layout.isCompact ? 10 : 13,
    gap: theme.layout.isTiny ? 5 : theme.layout.isCompact ? 6 : 8,
  },
  mapControls: {
    position: 'absolute',
    right: screenHorizontal,
    top: theme.layout.isCompact ? 54 : 70,
    gap: theme.layout.isCompact ? 6 : 8,
  },
  mapControlButton: {
    width: theme.layout.isCompact ? 36 : 42,
    height: theme.layout.isCompact ? 36 : 42,
    borderRadius: theme.layout.isCompact ? 10 : 12,
    borderWidth: 1,
    borderColor: theme.colors.gold,
    backgroundColor: 'rgba(31, 21, 13, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapControlText: {
    color: theme.colors.goldBright,
    fontFamily: theme.fonts.title,
    fontSize: theme.layout.isCompact ? 18 : 22,
    lineHeight: theme.layout.isCompact ? 21 : 25,
  },
  mapCloseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  close: {
    width: theme.layout.isCompact ? 28 : 32,
    height: theme.layout.isCompact ? 28 : 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: theme.colors.goldSoft,
    fontSize: theme.layout.isCompact ? 24 : 28,
    lineHeight: theme.layout.isCompact ? 26 : 30,
  },
  mapTitle: {
    fontSize: theme.layout.isTiny ? 14 : theme.layout.isCompact ? 15 : 17,
  },
  mapNotes: {
    fontSize: theme.layout.isTiny ? 11 : theme.layout.isCompact ? 12 : 13,
    lineHeight: theme.layout.isTiny ? 16 : theme.layout.isCompact ? 17 : 19,
  },
});

export default AtlasScreen;
