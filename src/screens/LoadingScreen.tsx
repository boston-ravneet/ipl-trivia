import { ResizeMode, Video } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { REMOTE_DATA, REMOTE_URLS } from '../config/remoteData';
import {
  loadGameData,
  type DataLoadResult,
  type DataLoadSource,
} from '../services/loadGameData';
import { Colors } from '../theme/colors';

interface LoadingScreenProps {
  onReady: (result: DataLoadResult) => void;
}

const STATUS_LABEL: Record<DataLoadSource, string> = {
  remote: 'Latest IPL data loaded',
  cache: 'Playing from saved data',
  bundled: 'Offline mode — bundled data',
};

export function LoadingScreen({ onReady }: LoadingScreenProps) {
  const [statusText, setStatusText] = useState('Warming up the pitch…');
  const [videoFailed, setVideoFailed] = useState(false);
  const pulse = useRef(new Animated.Value(0.85)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const finishedRef = useRef(false);

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.08,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.85,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    const spinLoop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 2400,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    pulseLoop.start();
    spinLoop.start();
    return () => {
      pulseLoop.stop();
      spinLoop.stop();
    };
  }, [pulse, spin]);

  useEffect(() => {
    let cancelled = false;
    const startedAt = Date.now();

    async function run() {
      setStatusText('Fetching latest questions from cloud…');
      const result = await loadGameData();
      if (cancelled || finishedRef.current) return;

      const elapsed = Date.now() - startedAt;
      const waitMs = Math.max(0, REMOTE_DATA.minSplashMs - elapsed);
      if (waitMs > 0) {
        setStatusText(STATUS_LABEL[result.source]);
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }

      if (cancelled || finishedRef.current) return;
      finishedRef.current = true;
      onReady(result);
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [onReady]);

  const spinDeg = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <LinearGradient
      colors={[Colors.backgroundAlt, Colors.background, Colors.card]}
      style={styles.container}
    >
      {!videoFailed ? (
        <Video
          source={{ uri: REMOTE_URLS.splashVideo }}
          style={styles.video}
          resizeMode={ResizeMode.COVER}
          shouldPlay
          isLooping
          isMuted
          onError={() => setVideoFailed(true)}
        />
      ) : null}

      <View style={styles.overlay}>
        <Animated.Text style={[styles.title, { transform: [{ scale: pulse }] }]}>
          IPL
        </Animated.Text>
        <Text style={styles.subtitle}>Let's see what do you know?</Text>

        <Animated.View style={[styles.ballRing, { transform: [{ rotate: spinDeg }] }]}>
          <Text style={styles.ball}>🏏</Text>
        </Animated.View>

        <Text style={styles.status}>{statusText}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  video: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 64,
    fontWeight: '900',
    color: Colors.neonCyan,
    letterSpacing: 8,
    textShadowColor: Colors.neonCyan,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
    textAlign: 'center',
  },
  ballRing: {
    marginTop: 36,
    marginBottom: 24,
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: Colors.neonCyan + '66',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ball: {
    fontSize: 34,
  },
  status: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
