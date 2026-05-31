import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import FloatingTabBar from '../components/FloatingTabBar';
import {bottomNavInset, theme} from '../theme/theme';
import type {MainTabKey, RootStackParamList} from '../types/navigation';
import AtlasScreen from './AtlasScreen';
import ChallengeIntroScreen from './ChallengeIntroScreen';
import PyramidScreen from './PyramidScreen';
import ResearchArchiveScreen from './ResearchArchiveScreen';
import TowerIntroScreen from './TowerIntroScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'MainTabs'>;
const tabReserve = theme.layout.isTiny ? 62 : theme.layout.isCompact ? 72 : 86;

function MainTabsScreen({navigation, route}: Props): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<MainTabKey>(
    route.params?.tab ?? 'atlas',
  );

  useEffect(() => {
    if (route.params?.tab) {
      setActiveTab(route.params.tab);
    }
  }, [route.params?.tab]);

  return (
    <View style={styles.root}>
      <View style={styles.body}>
        {activeTab === 'atlas' ? <AtlasScreen navigation={navigation} /> : null}
        {activeTab === 'research' ? (
          <ResearchArchiveScreen navigation={navigation} />
        ) : null}
        {activeTab === 'challenge' ? (
          <ChallengeIntroScreen navigation={navigation} />
        ) : null}
        {activeTab === 'pyramid' ? <PyramidScreen navigation={navigation} /> : null}
        {activeTab === 'tower' ? <TowerIntroScreen navigation={navigation} /> : null}
      </View>
      <FloatingTabBar active={activeTab} onChange={setActiveTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  body: {
    flex: 1,
    paddingBottom: tabReserve + bottomNavInset,
  },
});

export default MainTabsScreen;
