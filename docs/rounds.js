// A shuffled single-elimination queue. Each page gets a first encounter before any rematch.
globalThis.SkillReplayRounds = (() => {
  function shuffled(items, random = Math.random) {
    const order = [...items];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  function choose(queue, side) {
    if (queue.length < 2 || ![0, 1].includes(side)) throw new Error('Invalid choice');
    return [...queue.slice(2), queue[side]];
  }

  return { shuffled, choose };
})();
