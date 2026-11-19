/**
 * Fisher–Yates shuffle. `avoid` rejects give-away orders (such as a sentence already in
 * answer order): the list is reshuffled a few times, then rotated, so a passing order is
 * found whenever one exists among those candidates.
 */
export function shuffle<T>(items: readonly T[], { avoid, random = Math.random }: {
  avoid?: (order: readonly T[]) => boolean; random?: () => number;
} = {}): T[] {
  const once = () => {
    const order = [...items];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  };
  let order = once();
  for (let attempt = 0; avoid && attempt < 20 && avoid(order); attempt++) order = once();
  if (avoid) for (let turn = 1; turn < order.length && avoid(order); turn++) order.push(order.shift()!);
  return order;
}
