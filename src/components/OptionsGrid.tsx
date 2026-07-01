import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../theme/colors';
import {
  getBadgeDataForOption,
  getOptionFeedbackState,
} from '../utils/franchiseColors';
import { TeamBadge } from './TeamBadge';

const OPTION_HEIGHT = 58;

interface OptionsGridProps {
  options: string[];
  selectedIndex: number | null;
  correctIndex: number;
  disabled: boolean;
  eliminatedIndices?: number[];
  onSelect: (index: number) => void;
}

export function OptionsGrid({
  options,
  selectedIndex,
  correctIndex,
  disabled,
  eliminatedIndices = [],
  onSelect,
}: OptionsGridProps) {
  const eliminatedSet = new Set(eliminatedIndices);

  return (
    <View style={styles.container}>
      {options.map((option, index) => {
        if (eliminatedSet.has(index)) {
          return (
            <View key={`${option}-${index}`} style={styles.eliminatedSlot}>
              <Text style={styles.eliminatedText}>— eliminated —</Text>
            </View>
          );
        }

        const feedback = getOptionFeedbackState(index, selectedIndex, correctIndex);
        const badgeData = getBadgeDataForOption(option);

        let backgroundColor: string = Colors.optionBg;
        let borderColor: string = Colors.card;
        let borderWidth = 1;
        let textColor: string = Colors.white;
        let showRedOverlay = false;

        switch (feedback) {
          case 'correct':
            borderColor = Colors.correct;
            borderWidth = 3;
            break;
          case 'incorrect':
            showRedOverlay = true;
            borderColor = Colors.incorrect;
            borderWidth = 2;
            break;
          case 'dimmed':
            textColor = Colors.muted;
            break;
          case 'idle':
          default:
            break;
        }

        return (
          <TouchableOpacity
            key={`${option}-${index}`}
            style={[styles.button, { backgroundColor, borderColor, borderWidth }]}
            activeOpacity={0.7}
            disabled={disabled}
            onPress={() => onSelect(index)}
          >
            {showRedOverlay ? (
              <View style={styles.incorrectOverlay} />
            ) : null}

            <View style={styles.row}>
              <TeamBadge data={badgeData} dimmed={feedback === 'dimmed'} size={42} />
              <Text style={[styles.buttonText, { color: textColor }]} numberOfLines={2}>
                {option}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexShrink: 0,
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 4,
  },
  button: {
    height: OPTION_HEIGHT,
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  incorrectOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.incorrect + 'CC',
    borderRadius: 9,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '700',
  },
  eliminatedSlot: {
    height: OPTION_HEIGHT,
    borderRadius: 10,
    backgroundColor: Colors.backgroundAlt,
    borderWidth: 1,
    borderColor: Colors.muted + '33',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.35,
  },
  eliminatedText: {
    color: Colors.muted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
