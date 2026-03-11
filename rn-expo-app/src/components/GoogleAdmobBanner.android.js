import React, { useEffect, useRef, useState } from 'react';
import { Animated, NativeModules, StyleSheet, Text, View } from 'react-native';
import { ADMOB_ANDROID } from '../config/admobConfig';

export default function GoogleAdmobBanner({
  size,
  containerStyle,
  showSponsoredLabel = false
}) {
  const hasNativeAdModule = Boolean(NativeModules?.RNGoogleMobileAdsModule);
  if (!hasNativeAdModule) {
    if (!__DEV__) return null;

    return (
      <View style={[styles.devWrap, containerStyle]}>
        <Text style={styles.devText}>
          AdMob native module not found. Open this project in a rebuilt development client, not Expo Go.
        </Text>
      </View>
    );
  }

  let BannerAd = null;
  let BannerAdSize = null;
  let TestIds = null;

  try {
    const admob = require('react-native-google-mobile-ads');
    BannerAd = admob.BannerAd;
    BannerAdSize = admob.BannerAdSize;
    TestIds = admob.TestIds;
  } catch (_) {
    return null;
  }

  const resolvedSize = size || BannerAdSize.ANCHORED_ADAPTIVE_BANNER;
  const bannerUnitId = __DEV__ ? TestIds.BANNER : ADMOB_ANDROID.bannerId;
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!hasLoaded || hasError) return;
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 280,
      useNativeDriver: true
    }).start();
  }, [hasLoaded, hasError, fadeIn]);

  if (hasError) {
    return null;
  }

  return (
    <Animated.View style={[styles.wrap, containerStyle, { opacity: hasLoaded ? fadeIn : 0.85 }]}> 
      {showSponsoredLabel ? (
        <View style={styles.labelRow}>
          <View style={styles.labelDot} />
          <Text style={styles.labelText}>Sponsored</Text>
        </View>
      ) : null}

      <BannerAd
        unitId={bannerUnitId}
        size={resolvedSize}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdLoaded={() => {
          setHasLoaded(true);
          setHasError(false);
        }}
        onAdFailedToLoad={() => {
          setHasError(true);
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  devWrap: {
    marginVertical: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#2B4A2F',
    borderRadius: 10,
    backgroundColor: '#0C120C'
  },
  devText: {
    color: '#8FB59A',
    fontSize: 11,
    lineHeight: 16
  },
  wrap: {
    alignItems: 'center',
    marginVertical: 8
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 6,
    gap: 6
  },
  labelDot: {
    width: 4,
    height: 12,
    borderRadius: 2,
    backgroundColor: '#F5A623'
  },
  labelText: {
    color: '#7A7F89',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase'
  }
});
