import { getDatabase, getStats } from './dataStore';
import type { Question, QuestionDraft } from './types';

function franchiseByName(name: string) {
  return getDatabase().franchises.find(
    (f) => f.name === name || f.id === name,
  );
}

function playerByName(name: string) {
  return getDatabase().players.find((p) => p.name === name);
}

function seasonFromText(text: string) {
  const match = text.match(/Season (\d+)|(\d{4})/);
  if (!match) return null;
  const db = getDatabase();
  if (match[1]) {
    const num = parseInt(match[1], 10);
    return db.seasons.find((s) => s.season_num === num) ?? null;
  }
  if (match[2]) {
    const year = parseInt(match[2], 10);
    return db.seasons.find((s) => s.year === year) ?? null;
  }
  return null;
}

function formatRuns(runs: number): string {
  return runs.toLocaleString();
}

function orangeCapForYear(year: number, player: string) {
  return getStats().season_orange_cap_runs.find(
    (s) => s.year === year && s.player === player,
  );
}

function purpleCapForYear(year: number, player: string) {
  return getStats().season_purple_cap.find(
    (s) => s.year === year && s.player === player,
  );
}

function formatTitleWins(
  seasons: { season_num: number; year: number }[],
): string {
  return seasons.map((s) => `IPL ${s.season_num} (${s.year})`).join(', ');
}

export function buildInsight(question: QuestionDraft): string {
  const correct = question.options[question.correctIndex];
  const stats = getStats();

  switch (question.category) {
    case 'FRANCHISE ID': {
      const franchise = franchiseByName(correct);
      if (franchise) {
        return `${franchise.name} is known by the abbreviation "${franchise.id}" in IPL scorecards, squads, and team lists.`;
      }
      return `${correct} is the full name of the franchise in this question.`;
    }

    case 'CHAMPION': {
      const season = seasonFromText(question.text);
      if (season) {
        const parts = [
          `${season.champion} won IPL Season ${season.season_num} (${season.year}).`,
          `Orange Cap: ${season.orange_cap}. Purple Cap: ${season.purple_cap}.`,
        ];
        if (season.runner_up) parts.push(`Runner-up: ${season.runner_up}.`);
        return parts.join(' ');
      }
      return `${correct} won the IPL season referenced in this question.`;
    }

    case 'CAP WINNERS': {
      const season = seasonFromText(question.text);
      if (season) {
        const isOrange = question.text.includes('Orange');
        if (isOrange) {
          const runStats = orangeCapForYear(season.year, correct);
          if (runStats) {
            return `${correct} scored ${formatRuns(runStats.runs)} runs in IPL ${season.year} to win the Orange Cap. ${season.champion} were champions that season.`;
          }
          return `${correct} topped the run charts in ${season.year} with the Orange Cap. ${season.champion} were champions that season.`;
        }
        const wicketStats = purpleCapForYear(season.year, correct);
        if (wicketStats) {
          return `${correct} took ${wicketStats.wickets} wickets in IPL ${season.year} to win the Purple Cap. ${season.champion} lifted the trophy that season.`;
        }
        return `${correct} took the Purple Cap for most wickets in ${season.year}. ${season.champion} lifted the trophy that year.`;
      }
      return `${correct} won the cap award for the season in this question.`;
    }

    case 'FRANCHISE HOPPER': {
      const playerMatch = question.text.match(/has (.+?) NOT|did (.+?) play/);
      const playerName = playerMatch?.[1] ?? playerMatch?.[2];
      const player = playerName ? playerByName(playerName) : null;
      if (question.text.includes('NOT played')) {
        if (player) {
          const teams = player.teams_played_for
            .map((id) => franchiseByName(id)?.name ?? id)
            .join(', ');
          return `${player.name} played for: ${teams}. ${correct} is the team they never represented in the IPL.`;
        }
        return `${correct} is the franchise this player never played for.`;
      }
      if (player) {
        const teams = player.teams_played_for
          .map((id) => franchiseByName(id)?.name ?? id)
          .join(', ');
        return `${player.name}'s IPL journey includes ${teams}. ${correct} is one of their teams.`;
      }
      return `${correct} is the correct franchise for this player question.`;
    }

    case 'TITLE COUNT': {
      const franchise = franchiseByName(
        question.text.match(/did (.+?) win/)?.[1] ?? correct,
      );
      const count = parseInt(correct, 10);
      if (franchise) {
        const titleSeasons = getDatabase().seasons.filter(
          (s) => s.champion_id === franchise.id,
        );
        const titles = formatTitleWins(titleSeasons);
        if (count === 0) {
          return `${franchise.name} are still hunting their first IPL title as of ${stats.as_of}.`;
        }
        return `${franchise.name} have won ${count} IPL title${count === 1 ? '' : 's'}${titles ? ` — ${titles}` : ''}.`;
      }
      return `The correct answer is ${correct} championship${count === 1 ? '' : 's'}.`;
    }

    case 'HIGHEST SCORE': {
      const allTime = stats.highest_innings_ever;
      const firstSeason = stats.first_season_highest_innings;

      if (correct === allTime.player) {
        return `${correct}'s ${allTime.score}${allTime.not_out ? '*' : ''} in ${allTime.year} remains the highest individual score in IPL history.`;
      }
      if (correct === firstSeason.player) {
        return `${correct} scored ${firstSeason.score}${firstSeason.not_out ? '*' : ''} in the ${firstSeason.year} IPL opener — the first iconic innings of the league.`;
      }
      return `${correct} is the batter behind the innings record in this question.`;
    }

    case 'MOST RUNS': {
      const careerEntry = stats.career_most_runs.find((r) => r.player === correct);
      const orangeCapSeason = stats.season_orange_cap_runs.find((s) => s.player === correct);
      const singleSeasonRecord = stats.most_runs_single_season;

      if (question.text.includes('Among these players') && careerEntry) {
        const allTimeRank =
          stats.career_most_runs.findIndex((r) => r.player === correct) + 1;
        return `${correct} has ${formatRuns(careerEntry.runs)} IPL runs (${stats.as_of}) — the most in this group, and #${allTimeRank} all-time.`;
      }

      if (question.text.includes('Orange Cap') && orangeCapSeason) {
        return `${correct} won the Orange Cap in ${orangeCapSeason.year} with ${formatRuns(orangeCapSeason.runs)} runs (Season ${orangeCapSeason.season_num}).`;
      }

      if (
        correct === singleSeasonRecord.player &&
        (question.text.includes('single IPL season') ||
          question.text.includes(String(singleSeasonRecord.runs)))
      ) {
        return `${correct}'s ${formatRuns(singleSeasonRecord.runs)} runs in ${singleSeasonRecord.year} is the record for most runs in a single IPL season.`;
      }

      if (careerEntry) {
        if (stats.career_most_runs[0].player === correct) {
          return `${correct} leads all-time IPL run-scoring with ${formatRuns(careerEntry.runs)} runs (${stats.as_of}).`;
        }
        const rank = stats.career_most_runs.findIndex((r) => r.player === correct) + 1;
        return `${correct} has ${formatRuns(careerEntry.runs)} IPL runs (${stats.as_of}), ranked #${rank} on the all-time list.`;
      }

      return `${correct} is one of the IPL's top run-scorers.`;
    }

    case 'MOST WICKETS': {
      const careerEntry = stats.career_most_wickets.find((w) => w.player === correct);
      const seasonEntry = stats.season_purple_cap.find((s) => s.player === correct);

      if (question.text.includes('Among these bowlers') && careerEntry) {
        const allTimeRank =
          stats.career_most_wickets.findIndex((w) => w.player === correct) + 1;
        return `${correct} has ${careerEntry.wickets} IPL wickets (${stats.as_of}) — the most in this group, and #${allTimeRank} all-time.`;
      }

      if (seasonEntry && question.text.includes(String(seasonEntry.year))) {
        return `${correct} topped the wicket charts in ${seasonEntry.year} (Season ${seasonEntry.season_num}) with ${seasonEntry.wickets} wickets — Purple Cap winner that season.`;
      }

      const seasonFromQuestion = stats.season_purple_cap.find(
        (s) =>
          question.text.includes(`Season ${s.season_num}`) &&
          s.player === correct,
      );
      if (seasonFromQuestion) {
        return `${correct} took ${seasonFromQuestion.wickets} wickets in ${seasonFromQuestion.year} to win the Purple Cap.`;
      }

      if (careerEntry) {
        if (stats.career_most_wickets[0].player === correct) {
          return `${correct} leads all-time IPL wicket-taking with ${careerEntry.wickets} wickets (${stats.as_of}).`;
        }
        const rank =
          stats.career_most_wickets.findIndex((w) => w.player === correct) + 1;
        return `${correct} has ${careerEntry.wickets} IPL wickets (${stats.as_of}), ranked #${rank} on the all-time list.`;
      }

      return `${correct} is one of the IPL's leading wicket-takers.`;
    }

    default:
      return `${correct} is the right answer here. Keep building your IPL knowledge ball by ball!`;
  }
}

export function attachInsight(question: QuestionDraft): Question {
  return { ...question, insight: buildInsight(question) };
}
