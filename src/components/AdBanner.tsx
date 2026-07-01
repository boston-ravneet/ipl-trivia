import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';

const isExpoGo = Constants.appOwnership === 'expo';

interface AdBannerProps {
  refreshKey: number;
  embedded?: boolean;
}

function AdPlaceholder() {
  return (
    <View style={styles.placeholder}>
      <Text style={styles.placeholderText}>Ad Zone 320×50</Text>
    </View>
  );
}

function AdBannerNative({ refreshKey }: AdBannerProps) {
  const [failed, setFailed] = useState(false);
  const { BannerAd, BannerAdSize, TestIds } = require('react-native-google-mobile-ads');

  const unitId = __DEV__
    ? TestIds.BANNER
    : Platform.select({
        ios: 'ca-app-pub-3940256099942544/2934735716',
        android: 'ca-app-pub-3940256099942544/6300978111',
        default: TestIds.BANNER,
      });

  useEffect(() => {
    setFailed(false);
  }, [refreshKey]);

  if (failed) {
    return <AdPlaceholder />;
  }

  return (
    <BannerAd
      key={`banner-${refreshKey}`}
      unitId={unitId}
      size={BannerAdSize.BANNER}
      requestOptions={{ requestNonPersonalizedAdsOnly: true }}
      onAdFailedToLoad={() => setFailed(true)}
    />
  );
}

export function AdBanner({ refreshKey, embedded = false }: AdBannerProps) {
  return (
    <View style={[styles.container, embedded && styles.embedded]}>
      <View style={styles.bannerSlot}>
        {isExpoGo ? <AdPlaceholder /> : <AdBannerNative refreshKey={refreshKey} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundAlt,
  },
  embedded: {
    position: 'relative',
    height: 60,
    flexShrink: 0,
  },
  bannerSlot: {
    width: 320,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  placeholder: {
    width: 320,
    height: 50,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.muted + '55',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: Colors.muted,
    fontSize: 11,
    fontWeight: '600',
  },
});
