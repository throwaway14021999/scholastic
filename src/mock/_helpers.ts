export function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export function pickOne<T>(arr: readonly T[], seed?: number): T {
  if (typeof seed === "number") {
    return arr[Math.abs(seed) % arr.length]!;
  }
  return arr[Math.floor(Math.random() * arr.length)]!;
}

export function id(prefix: string, n: number) {
  return `${prefix}_${n.toString().padStart(4, "0")}`;
}

const FIRST_NAMES = [
  "Aanya","Aarav","Aisha","Aiden","Aleksei","Alma","Amara","Amir","Anaya",
  "Bilal","Brielle","Caleb","Camila","Chiamaka","Cora","Dario","Diego","Eli",
  "Elif","Emeka","Esha","Fatima","Felipe","Freya","Gabriel","Hana","Hassan",
  "Ifeoma","Ines","Isla","Jaya","Jin","Kabir","Kavya","Keiko","Khadija",
  "Leila","Liam","Linnea","Luca","Maya","Mei","Naima","Nikhil","Nora",
  "Omar","Pari","Priya","Quentin","Rahul","Renata","Rohan","Salma","Sana",
  "Sereia","Shreya","Sofia","Tahir","Tariq","Uma","Vivaan","Wei","Yara",
  "Yusuf","Zara","Zion",
];

const LAST_NAMES = [
  "Acharya","Adeyemi","Ali","Almeida","Alvarez","Anand","Bashir","Bose",
  "Castillo","Chen","Choudhury","Cohen","da Silva","Dahl","Diallo","Dubois",
  "El-Amin","Fernandes","Fischer","Garcia","Goldberg","Gupta","Hassan","Hoang",
  "Iqbal","Iyer","Jackson","Joshi","Kapoor","Khan","Kim","Kowalski","Kumar",
  "Lefebvre","Lin","Lopez","Mahmood","Malik","Marquez","Mehta","Moreau",
  "Nguyen","Nwosu","Okafor","Oyelaran","Pal","Patel","Petrov","Pham","Pillai",
  "Qureshi","Rao","Ramirez","Reyes","Rossi","Saito","Salim","Santos",
  "Sato","Sharma","Shen","Singh","Sokolov","Tan","Thakur","Torres","Tran",
  "Vasquez","Walker","Wang","Wright","Yamamoto","Yilmaz","Zhang",
];

export function makeName(seed: number) {
  const first = FIRST_NAMES[seed % FIRST_NAMES.length]!;
  const last = LAST_NAMES[(seed * 7) % LAST_NAMES.length]!;
  return `${first} ${last}`;
}

export function randomBetween(seed: number, min: number, max: number) {
  const x = Math.sin(seed * 999) * 10000;
  const frac = x - Math.floor(x);
  return Math.floor(min + frac * (max - min + 1));
}

export function chance(seed: number): number {
  const x = Math.sin(seed * 1.7 + 11) * 10000;
  return Math.abs(x - Math.floor(x));
}
