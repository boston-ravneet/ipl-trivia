import { StyleSheet, Text, View } from 'react-native';
import type { FranchiseBadgeData } from '../utils/franchiseColors';

interface TeamBadgeProps {
  data: FranchiseBadgeData;
  dimmed?: boolean;
  size?: number;
}

export function TeamBadge({ data, dimmed = false, size = 40 }: TeamBadgeProps) {
  const inner = size - 4;
  const fontSize = size >= 48 ? 13 : 11;

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: size * 0.2,
          backgroundColor: data.primary,
          opacity: dimmed ? 0.45 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.innerRing,
          {
            width: inner,
            height: inner,
            borderRadius: inner * 0.18,
            borderColor: data.secondary + '66',
          },
        ]}
      >
        <Text style={[styles.abbreviation, { color: data.secondary, fontSize }]}>
          {data.abbreviation}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  innerRing: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  abbreviation: {
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
