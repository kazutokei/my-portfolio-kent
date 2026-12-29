export const FRIENDS = ['Mia', 'Theo', 'Luna', 'Omar', 'Kai'] as const;
export type Friend = (typeof FRIENDS)[number];

/** Players are numbered: the friends first, then the visitor. */
export const YOU = FRIENDS.length;
export const PLAYERS = FRIENDS.length + 1;

export const WISHES: Record<Friend, string> = {
  Mia: 'A good mystery novel',
  Theo: 'Fuzzy socks, any color',
  Luna: 'A plant that is hard to kill',
  Omar: 'Fancy coffee beans',
  Kai: 'A puzzle for rainy days',
};

/** Colours are the app's own, from its [data-theme] blocks. */
export const OCCASIONS = [
  { id: 'christmas', name: 'Christmas', night: '#0f1f45', deep: '#1f3b78', tint: '#eef3fb', line: '#dfe7f4', ink: '#13233f', soft: '#4a5a78', action: '#c62828', gold: '#f4c05a', sky: 'linear-gradient(180deg,#0a1530,#132a63 45%,#2c55a8)' },
  { id: 'newyear', name: "New Year's Eve", night: '#0c1236', deep: '#1d2a78', tint: '#eef0fc', line: '#dde1f5', ink: '#12163a', soft: '#474d78', action: '#a21caf', gold: '#ffd166', sky: 'linear-gradient(180deg,#050816,#0c1236 50%,#1f2b7a)' },
  { id: 'eid', name: 'Eid Gift Exchange', night: '#07302d', deep: '#0f5f57', tint: '#ebf5f1', line: '#d6e9e2', ink: '#0f2a27', soft: '#3f5a56', action: '#b45309', gold: '#f4c05a', sky: 'linear-gradient(180deg,#031816,#07302d 50%,#11766b)' },
  { id: 'valentine', name: "Valentine's Day", night: '#451030', deep: '#9d2463', tint: '#fdeef3', line: '#f7dce6', ink: '#3a1226', soft: '#6b4458', action: '#d6284f', gold: '#ffc2d1', sky: 'linear-gradient(180deg,#2a0a1c,#6b1a48 50%,#c13a80)' },
] as const;
export type Occasion = (typeof OCCASIONS)[number];

export interface Pick {
  player: number;
  gift: number;
}

export interface Round {
  occasion: Occasion;
  /** Whose gift each box holds */
  owners: number[];
  /** Order in which the boxes tempt whoever picks next */
  wanted: number[];
  /** Order in which the friends pick */
  queue: number[];
  picks: Pick[];
}

function shuffled(count: number, random: () => number): number[] {
  const list = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export const newRound = (index: number, random: () => number = Math.random): Round => ({
  occasion: OCCASIONS[index % OCCASIONS.length],
  owners: shuffled(PLAYERS, random),
  wanted: shuffled(PLAYERS, random),
  queue: shuffled(FRIENDS.length, random),
  picks: [],
});

export const takenBy = (round: Round, gift: number): number | undefined =>
  round.picks.find((pick) => pick.gift === gift)?.player;

export const hasPicked = (round: Round, player: number): boolean =>
  round.picks.some((pick) => pick.player === player);

export const isDrawn = (round: Round): boolean => round.picks.length === PLAYERS;

/** A second pick, or a gift that is already gone, changes nothing. */
export const pickGift = (round: Round, player: number, gift: number): Round =>
  hasPicked(round, player) || takenBy(round, gift) !== undefined || !round.wanted.includes(gift)
    ? round
    : { ...round, picks: [...round.picks, { player, gift }] };

const temptingGift = (round: Round): number =>
  round.wanted.find((gift) => takenBy(round, gift) === undefined) ?? -1;

export function friendPicks(round: Round): Round {
  const friend = round.queue.find((player) => !hasPicked(round, player));
  return friend === undefined ? round : pickGift(round, friend, temptingGift(round));
}

export const youPick = (round: Round): Round => pickGift(round, YOU, temptingGift(round));

/** Who each player gives to. Anyone who picked their own gift is quietly swapped, as in the app. */
export function matches(round: Round): number[] {
  const givesTo: number[] = [];
  for (const { player, gift } of round.picks) givesTo[player] = round.owners[gift];
  for (let player = 0; player < PLAYERS; player++) {
    if (givesTo[player] !== player) continue;
    const other = (player + 1) % PLAYERS;
    [givesTo[player], givesTo[other]] = [givesTo[other], givesTo[player]];
  }
  return givesTo;
}
