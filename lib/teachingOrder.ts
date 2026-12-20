// Teaching photo/PDF choose list ka order (Manish order 20 Dec 2026):
// jo chapter ONGOING hai, uska "(poora chapter)" option aur uske
// sub-topic sabse pehle dikhen — roz ka kaam wahi hota hai, khojna
// na pade. Uske baad neeche baaki chapter aur unke sub-topic
// (har chapter ka poora-chapter option uske sub-topics ke saath).
// Koi chapter ongoing na ho to sabse haal ka (aakhiri add kiya)
// chapter upar rahe, taaki list kabhi khaali/ajeeb na lage.

export interface ChooseTopic {
  status: string;
}

export interface ChooseGroups<T extends ChooseTopic> {
  /** Upar wala hissa: ongoing chapter(s), ya ongoing na ho to sabse haal ka. */
  first: T[];
  /** Neeche wala hissa: baaki saare chapter, add kiye hue order me. */
  rest: T[];
  /** Upar wala hissa ongoing hai (true) ya sabse haal ka chapter (false). */
  firstIsOngoing: boolean;
}

export function chooseGroups<T extends ChooseTopic>(topics: T[]): ChooseGroups<T> {
  const ongoing = topics.filter((t) => t.status === "ongoing");
  if (ongoing.length > 0) {
    return {
      first: ongoing,
      rest: topics.filter((t) => t.status !== "ongoing"),
      firstIsOngoing: true,
    };
  }
  if (topics.length === 0) return { first: [], rest: [], firstIsOngoing: false };
  // Ongoing koi nahi: sabse haal ka (aakhiri add kiya) chapter upar,
  // baaki apne add kiye hue order me neeche.
  return {
    first: [topics[topics.length - 1]],
    rest: topics.slice(0, -1),
    firstIsOngoing: false,
  };
}
