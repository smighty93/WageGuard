import WageBenchmark from '../models/WageBenchmark.js';

export const VERIFIED_BENCHMARKS = [
  // Central Sphere (Ministry of Labour & Employment, Govt of India) - Order No. 1/13(1)/2024-LS-II dated 28/10/2024
  {
    state: 'Central Sphere',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'unskilled',
    zone: 'Area A (Metropolitan)',
    dailyWageRate: 783,
    hourlyWageRate: Math.round((783 / 8) * 100) / 100,
    effectiveDate: '2024-10-01',
    publicationDate: '2024-10-28',
    officialSource: 'Chief Labour Commissioner (Central), Ministry of Labour and Employment, Govt of India',
    sourceUrl: 'https://clc.gov.in',
    gazetteNotificationNumber: 'Order No. 1/13(1)/2024-LS-II',
    notes: 'Applicable to central sphere building operations and construction in Area A cities.',
  },
  {
    state: 'Central Sphere',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'semi-skilled',
    zone: 'Area A (Metropolitan)',
    dailyWageRate: 868,
    hourlyWageRate: Math.round((868 / 8) * 100) / 100,
    effectiveDate: '2024-10-01',
    publicationDate: '2024-10-28',
    officialSource: 'Chief Labour Commissioner (Central), Ministry of Labour and Employment, Govt of India',
    sourceUrl: 'https://clc.gov.in',
    gazetteNotificationNumber: 'Order No. 1/13(1)/2024-LS-II',
    notes: 'Semi-skilled/unskilled supervisory staff in central sphere Area A.',
  },
  {
    state: 'Central Sphere',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'skilled',
    zone: 'Area A (Metropolitan)',
    dailyWageRate: 954,
    hourlyWageRate: Math.round((954 / 8) * 100) / 100,
    effectiveDate: '2024-10-01',
    publicationDate: '2024-10-28',
    officialSource: 'Chief Labour Commissioner (Central), Ministry of Labour and Employment, Govt of India',
    sourceUrl: 'https://clc.gov.in',
    gazetteNotificationNumber: 'Order No. 1/13(1)/2024-LS-II',
    notes: 'Skilled trades (masons, carpenters, plumbers, electricians) in central sphere Area A.',
  },
  {
    state: 'Central Sphere',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'unskilled',
    zone: 'Area B',
    dailyWageRate: 654,
    hourlyWageRate: Math.round((654 / 8) * 100) / 100,
    effectiveDate: '2024-10-01',
    publicationDate: '2024-10-28',
    officialSource: 'Chief Labour Commissioner (Central), Ministry of Labour and Employment, Govt of India',
    sourceUrl: 'https://clc.gov.in',
    gazetteNotificationNumber: 'Order No. 1/13(1)/2024-LS-II',
    notes: 'Unskilled workers in Area B cities under central sphere.',
  },
  {
    state: 'Central Sphere',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'skilled',
    zone: 'Area B',
    dailyWageRate: 868,
    hourlyWageRate: Math.round((868 / 8) * 100) / 100,
    effectiveDate: '2024-10-01',
    publicationDate: '2024-10-28',
    officialSource: 'Chief Labour Commissioner (Central), Ministry of Labour and Employment, Govt of India',
    sourceUrl: 'https://clc.gov.in',
    gazetteNotificationNumber: 'Order No. 1/13(1)/2024-LS-II',
    notes: 'Skilled workers in Area B cities under central sphere.',
  },

  // Delhi (Office of the Commissioner (Labour), Govt of NCT of Delhi)
  {
    state: 'Delhi',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'unskilled',
    zone: 'NCT of Delhi',
    dailyWageRate: 695,
    hourlyWageRate: Math.round((695 / 8) * 100) / 100,
    effectiveDate: '2024-10-01',
    publicationDate: '2024-10-23',
    officialSource: 'Office of Commissioner (Labour), Government of NCT of Delhi',
    sourceUrl: 'https://labour.delhi.gov.in',
    gazetteNotificationNumber: 'F.No.12(142)/02/MW/VII/Partfile/3120-3135',
    notes: 'Official minimum rates of wages in scheduled employment for unskilled workers in Delhi.',
  },
  {
    state: 'Delhi',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'semi-skilled',
    zone: 'NCT of Delhi',
    dailyWageRate: 766,
    hourlyWageRate: Math.round((766 / 8) * 100) / 100,
    effectiveDate: '2024-10-01',
    publicationDate: '2024-10-23',
    officialSource: 'Office of Commissioner (Labour), Government of NCT of Delhi',
    sourceUrl: 'https://labour.delhi.gov.in',
    gazetteNotificationNumber: 'F.No.12(142)/02/MW/VII/Partfile/3120-3135',
    notes: 'Semi-skilled workers in scheduled employment in Delhi.',
  },
  {
    state: 'Delhi',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'skilled',
    zone: 'NCT of Delhi',
    dailyWageRate: 843,
    hourlyWageRate: Math.round((843 / 8) * 100) / 100,
    effectiveDate: '2024-10-01',
    publicationDate: '2024-10-23',
    officialSource: 'Office of Commissioner (Labour), Government of NCT of Delhi',
    sourceUrl: 'https://labour.delhi.gov.in',
    gazetteNotificationNumber: 'F.No.12(142)/02/MW/VII/Partfile/3120-3135',
    notes: 'Skilled trades in scheduled employment in Delhi.',
  },

  // Tamil Nadu (Labour and Employment Dept, Govt of Tamil Nadu)
  {
    state: 'Tamil Nadu',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'unskilled',
    zone: 'Zone A (Corporation Limits)',
    dailyWageRate: 512,
    hourlyWageRate: Math.round((512 / 8) * 100) / 100,
    effectiveDate: '2024-04-01',
    publicationDate: '2024-03-25',
    officialSource: 'Department of Labour and Employment, Government of Tamil Nadu',
    sourceUrl: 'https://labour.tn.gov.in',
    gazetteNotificationNumber: 'G.O. (2D) No. 43 / Labour & Employment',
    notes: 'Unskilled Mazdoor wage including basic and dearness allowance for Corporation areas.',
  },
  {
    state: 'Tamil Nadu',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'skilled',
    zone: 'Zone A (Corporation Limits)',
    dailyWageRate: 648,
    hourlyWageRate: Math.round((648 / 8) * 100) / 100,
    effectiveDate: '2024-04-01',
    publicationDate: '2024-03-25',
    officialSource: 'Department of Labour and Employment, Government of Tamil Nadu',
    sourceUrl: 'https://labour.tn.gov.in',
    gazetteNotificationNumber: 'G.O. (2D) No. 43 / Labour & Employment',
    notes: 'Skilled Category (Mason Grade I, Carpenter, Painter) in Corporation areas.',
  },

  // Maharashtra (Industries, Energy & Labour Department, Govt of Maharashtra)
  {
    state: 'Maharashtra',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'unskilled',
    zone: 'Zone 1 (Municipal Corporations)',
    dailyWageRate: 640,
    hourlyWageRate: Math.round((640 / 8) * 100) / 100,
    effectiveDate: '2024-07-01',
    publicationDate: '2024-07-15',
    officialSource: 'Office of the Labour Commissioner, Government of Maharashtra',
    sourceUrl: 'https://mahakamgar.maharashtra.gov.in',
    gazetteNotificationNumber: 'CLA-10/2024/CR-120/LAB-7',
    notes: 'Basic + Special Allowance (VDA) for unskilled construction labour in Zone 1.',
  },
  {
    state: 'Maharashtra',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'skilled',
    zone: 'Zone 1 (Municipal Corporations)',
    dailyWageRate: 750,
    hourlyWageRate: Math.round((750 / 8) * 100) / 100,
    effectiveDate: '2024-07-01',
    publicationDate: '2024-07-15',
    officialSource: 'Office of the Labour Commissioner, Government of Maharashtra',
    sourceUrl: 'https://mahakamgar.maharashtra.gov.in',
    gazetteNotificationNumber: 'CLA-10/2024/CR-120/LAB-7',
    notes: 'Basic + Special Allowance for skilled construction workers in Zone 1.',
  },

  // Karnataka (Labour Department, Govt of Karnataka)
  {
    state: 'Karnataka',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'unskilled',
    zone: 'Zone 1 (BBMP)',
    dailyWageRate: 612,
    hourlyWageRate: Math.round((612 / 8) * 100) / 100,
    effectiveDate: '2024-04-01',
    publicationDate: '2024-03-30',
    officialSource: 'Department of Labour, Government of Karnataka',
    sourceUrl: 'https://labour.karnataka.gov.in',
    gazetteNotificationNumber: 'Notification No. KLD/MW/BOCW/2024',
    notes: 'Unskilled workers in Building and Other Construction in Bengaluru.',
  },
  {
    state: 'Karnataka',
    employmentCategory: 'Construction / Building Operations',
    skillLevel: 'skilled',
    zone: 'Zone 1 (BBMP)',
    dailyWageRate: 680,
    hourlyWageRate: Math.round((680 / 8) * 100) / 100,
    effectiveDate: '2024-04-01',
    publicationDate: '2024-03-30',
    officialSource: 'Department of Labour, Government of Karnataka',
    sourceUrl: 'https://labour.karnataka.gov.in',
    gazetteNotificationNumber: 'Notification No. KLD/MW/BOCW/2024',
    notes: 'Skilled trades in Building and Other Construction in Bengaluru.',
  },
];

/**
 * Seeds initial verified benchmarks if none exist.
 */
export async function seedBenchmarksIfEmpty() {
  const count = await WageBenchmark.countDocuments();
  if (count === 0) {
    await WageBenchmark.insertMany(VERIFIED_BENCHMARKS);
    console.log(`Seeded ${VERIFIED_BENCHMARKS.length} verified official minimum wage benchmarks.`);
  }
}

/**
 * Finds the most applicable benchmark for a given worker/state/skill.
 */
export async function findApplicableBenchmark({ state, skillLevel, employmentCategory }) {
  const query = {};

  if (state && typeof state === 'string' && state.trim()) {
    query.state = { $regex: new RegExp(`^${state.trim()}$`, 'i') };
  } else {
    query.state = 'Central Sphere';
  }

  if (skillLevel && ['unskilled', 'semi-skilled', 'skilled', 'highly-skilled'].includes(skillLevel)) {
    query.skillLevel = skillLevel;
  }

  let benchmark = await WageBenchmark.findOne(query).sort({ effectiveDate: -1 });

  // Fallback to Central Sphere if state-specific record is not found
  if (!benchmark && query.state !== 'Central Sphere') {
    benchmark = await WageBenchmark.findOne({
      state: 'Central Sphere',
      ...(skillLevel ? { skillLevel } : {}),
    }).sort({ effectiveDate: -1 });
  }

  return benchmark;
}

/**
 * Compares an actual daily rate / work log against a verified benchmark.
 */
export function compareWageRate(promisedAmount, hours, benchmark) {
  if (!benchmark) {
    return {
      status: 'benchmark_unavailable',
      benchmarkFound: false,
      message: 'No verified official minimum wage benchmark is currently available for this combination of state and skill level.',
      disclaimer: 'WageGuard displays benchmarks only when verified against official Gazette notifications.',
    };
  }

  const effectiveHours = Number(hours) > 0 ? Number(hours) : 8;
  const workerHourly = Math.round((promisedAmount / effectiveHours) * 100) / 100;
  const benchmarkHourly = benchmark.hourlyWageRate || Math.round((benchmark.dailyWageRate / 8) * 100) / 100;

  // Normalized 8-hour equivalent
  const workerNormalizedDaily = Math.round(workerHourly * 8);
  const differencePerDay = workerNormalizedDaily - benchmark.dailyWageRate;
  const percentageOfBenchmark = Math.round((workerNormalizedDaily / benchmark.dailyWageRate) * 100);

  const isAtOrAbove = workerNormalizedDaily >= benchmark.dailyWageRate;

  return {
    status: isAtOrAbove ? 'at_or_above_benchmark' : 'below_benchmark',
    benchmarkFound: true,
    benchmark: {
      id: benchmark._id,
      state: benchmark.state,
      employmentCategory: benchmark.employmentCategory,
      skillLevel: benchmark.skillLevel,
      zone: benchmark.zone,
      dailyWageRate: benchmark.dailyWageRate,
      hourlyWageRate: benchmark.hourlyWageRate,
      effectiveDate: benchmark.effectiveDate,
      publicationDate: benchmark.publicationDate,
      officialSource: benchmark.officialSource,
      gazetteNotificationNumber: benchmark.gazetteNotificationNumber,
      sourceUrl: benchmark.sourceUrl,
    },
    workerComparison: {
      recordedPromised: promisedAmount,
      recordedHours: effectiveHours,
      workerHourlyRate: workerHourly,
      workerNormalized8HrDaily: workerNormalizedDaily,
      benchmarkDailyRate: benchmark.dailyWageRate,
      differencePerDay,
      percentageOfBenchmark,
    },
    explanation: isAtOrAbove
      ? `Promised wage of ₹${promisedAmount} for ${effectiveHours} hrs (₹${workerHourly}/hr) meets or exceeds the official ${benchmark.state} benchmark of ₹${benchmark.dailyWageRate}/day (₹${benchmarkHourly}/hr).`
      : `Promised wage of ₹${promisedAmount} for ${effectiveHours} hrs (₹${workerHourly}/hr) is ₹${Math.abs(differencePerDay)} below the official ${benchmark.state} benchmark of ₹${benchmark.dailyWageRate}/day (₹${benchmarkHourly}/hr).`,
    disclaimer:
      'This calculation is an informational comparison against official Gazette notifications for reference only. Actual legally binding entitlements depend on trade classification, local municipal zone, and statutory provisions. It does not constitute formal legal advice.',
  };
}
