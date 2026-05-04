export type NpmLogLine = { text: string; delay: number }

export const npmInstallLog: NpmLogLine[] = [
  { text: 'npm warn deprecated coffeescript@1.0.0: Use coffee instead', delay: 0 },
  { text: 'npm warn deprecated existential-crisis@3.2.1: Use therapy', delay: 500 },
  { text: 'npm warn deprecated actual-engineering@0.0.1: Discontinued', delay: 400 },
  { text: 'npm warn deprecated sleep@8h: Module not found (ironic)', delay: 600 },
  { text: 'npm warn deprecated hope@latest: Deprecated since 2020', delay: 700 },
  { text: '', delay: 300 },
  { text: 'added 1 package in 0.1s', delay: 200 },
  { text: 'added 42 packages in 2.3s', delay: 2500 },
  { text: 'added 420 packages in 12.1s', delay: 3500 },
  { text: 'added 1,337 packages in 419s', delay: 5000 },
  { text: '', delay: 300 },
  { text: 'npm warn 69 vulnerabilities (13 moderate, 42 high, 14 critical)', delay: 500 },
  { text: "npm warn run `npm audit fix` to fix them, or just ignore them", delay: 400 },
  { text: '', delay: 200 },
  { text: '> postinstall: node ./scripts/idk.js', delay: 600 },
  { text: '> doya-protocol: initializing... done', delay: 1200 },
  { text: '', delay: 200 },
  { text: '✓ done. (probably fine)', delay: 500 },
]
