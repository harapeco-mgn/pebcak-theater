export type DeployLogLine = {
  text: string
  delay: number
}

export const deployLog: DeployLogLine[] = [
  { text: '▶ Deploying to PEBCAK Theater...', delay: 0 },
  { text: '  - Uploading source code...', delay: 800 },
  { text: '  ✓ Uploading source code (1.2s)', delay: 1200 },
  { text: '  - Building...', delay: 500 },
  { text: '  ✓ Building (8.4s)', delay: 8400 },
  { text: '  - Running type checks...', delay: 400 },
  { text: '  ✓ Running type checks (2.1s)', delay: 2100 },
  { text: '  - Optimizing assets...', delay: 600 },
  { text: '', delay: 200 },
  { text: 'WARNING: Actual engineering not detected', delay: 1000 },
  { text: '', delay: 400 },
  { text: '  - Pretending to optimize...', delay: 500 },
  { text: '  ✓ Pretending to optimize (3.7s)', delay: 3700 },
  { text: '  - Running smoke tests...', delay: 400 },
  { text: '  ✓ 1 passed (but they were all mocked)', delay: 1200 },
  { text: '  - Assigning deployment URL...', delay: 800 },
  { text: '', delay: 1000 },
  { text: '✅ Deployed to production', delay: 500 },
  { text: '   https://pebcak-theater.vercel.app', delay: 200 },
  { text: '', delay: 200 },
  { text: '   Time to doya-face: 28.3s', delay: 400 },
]
