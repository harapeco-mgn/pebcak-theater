export type HackLogLine = { text: string; delay: number }

export function generateHackLog(): HackLogLine[] {
  const ip = `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
  return [
    { text: 'Initializing hack sequence...', delay: 0 },
    { text: 'Scanning local network...', delay: 700 },
    { text: `Target acquired: ${ip}`, delay: 600 },
    { text: `CONNECTED to ${ip}`, delay: 1000 },
    { text: '[▒░░░░░░░░░░░░░░░]   6%  Bypassing firewall...', delay: 400 },
    { text: '[▓▓▒░░░░░░░░░░░░░]  25%  Exploiting CVE-2024-PEBCAK...', delay: 1000 },
    { text: '[▓▓▓▓▓▒░░░░░░░░░░]  38%  Injecting coffee.sh...', delay: 900 },
    { text: '[▓▓▓▓▓▓▓▓▒░░░░░░░]  52%  Downloading doya protocol...', delay: 1100 },
    { text: '[▓▓▓▓▓▓▓▓▓▓▓▒░░░░]  69%  lol nice', delay: 700 },
    { text: '[▓▓▓▓▓▓▓▓▓▓▓▓▓▓▒░]  88%  Compiling pretend...', delay: 1400 },
    { text: '[▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓] 100%  ACCESS GRANTED', delay: 1200 },
    { text: '', delay: 300 },
    { text: 'Welcome, root@cafe-hacker', delay: 200 },
    { text: '(╯°□°）╯︵ ┻━┻', delay: 500 },
  ]
}
