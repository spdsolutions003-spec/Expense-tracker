export function getTargetReactionMood(target) {
  if (!target || !target.isActive || target.dailyAmount <= 0 || target.isExpired) {
    return null;
  }

  const {
    dailyAmount = 0,
    availableLimit = 0,
    spentToday = 0,
    remainingToday = 0,
    nextDayCarryForward = 0,
    carriedIn = 0,
    percentUsed = 0,
    isLimitReached = false,
    isExceeded = false,
    isDoubleExceeded = false,
    overAmount = 0,
    yesterdayExceeded = false,
    yesterdayDoubleExceeded = false,
    yesterdayOverAmount = 0,
  } = target;

  const currency = '₹';

  // 1. Double the Target -> ANGRY 😡
  if (isDoubleExceeded || (yesterdayDoubleExceeded && spentToday === 0 && carriedIn === 0)) {
    const doubleFromYesterday = !isDoubleExceeded && yesterdayDoubleExceeded && spentToday === 0;
    return {
      mood: 'angry',
      emojiVariant: 'angry',
      badgeText: 'DOUBLE TARGET BLOWN!',
      headline: doubleFromYesterday
        ? '2x Target Overspent Yesterday!'
        : 'Whoa! Double the Target Spent!',
      message: doubleFromYesterday
        ? `Yesterday you spent more than 2x your daily limit (${currency}${yesterdayOverAmount.toLocaleString('en-IN')} over)! Watch today's ${currency}${availableLimit.toLocaleString('en-IN')} limit closely.`
        : `You've spent ${currency}${spentToday.toLocaleString('en-IN')} today — at least 2x your ${currency}${availableLimit.toLocaleString('en-IN')} target! Pause non-essential debits immediately.`,
    };
  }

  // 2. Exceeded Target -> CRY 😭
  if (isExceeded || (yesterdayExceeded && spentToday === 0 && carriedIn === 0)) {
    const cryFromYesterday = !isExceeded && yesterdayExceeded && spentToday === 0;
    return {
      mood: 'cry',
      emojiVariant: 'cry',
      badgeText: cryFromYesterday ? 'OVERSPENT YESTERDAY' : 'TARGET EXCEEDED',
      headline: cryFromYesterday
        ? 'Overspent Yesterday — ₹0 Carried Forward'
        : 'Oh No! Daily Target Exceeded!',
      message: cryFromYesterday
        ? `Yesterday went ${currency}${yesterdayOverAmount.toLocaleString('en-IN')} over budget, so no savings rolled over. Today starts fresh at ${currency}${dailyAmount.toLocaleString('en-IN')}.`
        : `You spent ${currency}${overAmount.toLocaleString('en-IN')} more than today's ${currency}${availableLimit.toLocaleString('en-IN')} limit! Tomorrow starts fresh at ${currency}${dailyAmount.toLocaleString('en-IN')}.`,
    };
  }

  // 3. Nearing Target (75% - 100%) -> NERVOUS 😰
  if (isLimitReached || percentUsed >= 75) {
    return {
      mood: 'nervous',
      emojiVariant: 'nervous',
      badgeText: isLimitReached ? '100% LIMIT REACHED' : `${percentUsed}% USED — NEARING LIMIT`,
      headline: isLimitReached
        ? 'Whew! Right at 100% of Today’s Limit!'
        : 'Getting Close! Nearing Daily Target!',
      message: isLimitReached
        ? `You've hit the full ${currency}${availableLimit.toLocaleString('en-IN')} limit today (₹0 left). Hold off further spending to avoid going over!`
        : `You've used ${percentUsed}% (${currency}${spentToday.toLocaleString('en-IN')} of ${currency}${availableLimit.toLocaleString('en-IN')}). Only ${currency}${Math.max(0, remainingToday).toLocaleString('en-IN')} left today!`,
    };
  }

  // 4. Saved / Carry-Forward Ready -> HAPPY (Cool 😎 if carriedIn > 0, Party 🥳 otherwise)
  const hasCarryBonus = carriedIn > 0;
  return {
    mood: 'happy',
    emojiVariant: hasCarryBonus ? 'cool' : 'party',
    badgeText: hasCarryBonus ? `+${currency}${carriedIn.toLocaleString('en-IN')} CARRIED FORWARD! 😎` : 'ON TRACK & SAVING!',
    headline: hasCarryBonus
      ? 'Cool Savings! Carry-Forward Unlocked!'
      : 'Great Discipline! Saving Today!',
    message: hasCarryBonus
      ? `Awesome! You saved +${currency}${carriedIn.toLocaleString('en-IN')} from previous day(s) — today's spend limit is boosted to ${currency}${availableLimit.toLocaleString('en-IN')} (${currency}${Math.max(0, nextDayCarryForward || remainingToday).toLocaleString('en-IN')} remaining)!`
      : `You've only spent ${currency}${spentToday.toLocaleString('en-IN')} of ${currency}${availableLimit.toLocaleString('en-IN')}. ${currency}${Math.max(0, remainingToday).toLocaleString('en-IN')} unspent today rolls forward tomorrow!`,
  };
}
