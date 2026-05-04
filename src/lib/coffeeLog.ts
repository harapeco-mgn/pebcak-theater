export type CoffeeLogLine = { text: string; delay: number }

export const coffeeLog: CoffeeLogLine[] = [
  { text: 'Brewing coffee...', delay: 0 },
  { text: '[░░░░░░░░░░░░░░░░]   0%  grinding beans...', delay: 600 },
  { text: '[████░░░░░░░░░░░░]  25%  heating water (93°C)...', delay: 1800 },
  { text: '[████████░░░░░░░░]  50%  steeping...', delay: 2200 },
  { text: '[████████████░░░░]  75%  dripping...', delay: 2000 },
  { text: '[████████████████] 100%', delay: 1800 },
  { text: '', delay: 200 },
  { text: '     ( (', delay: 200 },
  { text: '      ) )', delay: 100 },
  { text: '   ........', delay: 100 },
  { text: '   |      |]', delay: 100 },
  { text: '   \\      /', delay: 100 },
  { text: "    `----'", delay: 100 },
  { text: '', delay: 300 },
  { text: 'COFFEE READY ☕  +3 HP. Doya level: MAX.', delay: 400 },
]
