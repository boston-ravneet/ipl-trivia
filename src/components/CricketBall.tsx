import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';

interface CricketBallProps {
  size?: number;
}

export function CricketBall({ size = 28 }: CricketBallProps) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.25, duration: 600, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        styles.ball,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          transform: [{ scale: pulse }],
        },
      ]}
    >
      <View style={styles.seam} />
      <Text style={styles.emoji}>🏏</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ball: {
    backgroundColor: Colors.incorrect,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.incorrect,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 6,
  },
  seam: {
    position: 'absolute',
    width: '70%',
    height: 2,
    backgroundColor: '#FFFFFF55',
    transform: [{ rotate: '45deg' }],
  },
  emoji: {
    fontSize: 14,
  },
});
