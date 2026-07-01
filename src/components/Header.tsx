import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/colors';
import { CricketBall } from './CricketBall';

interface HeaderProps {
  wicketsRemaining: number;
  maxWickets: number;
  score: number;
}

export function Header({ wicketsRemaining, maxWickets, score }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.wicketText}>
          ❤️ {wicketsRemaining}/{maxWickets}
        </Text>
      </View>
      <CricketBall />
      <View style={styles.right}>
        <Text style={styles.scoreText}>Score: {score} Runs</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    minHeight: 48,
  },
  left: {
    flex: 1,
  },
  right: {
    flex: 1,
    alignItems: 'flex-end',
  },
  wicketText: {
    color: Colors.incorrect,
    fontSize: 16,
    fontWeight: '700',
  },
  scoreText: {
    color: Colors.gold,
    fontSize: 16,
    fontWeight: '800',
  },
});
