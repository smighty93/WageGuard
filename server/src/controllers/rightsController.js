import {
  OFFICIAL_DISCLAIMER,
  VERIFIED_LABOUR_RIGHTS,
} from '../services/rightsService.js';

export function getLabourRights(req, res) {
  const { category, search } = req.query;
  let rights = [...VERIFIED_LABOUR_RIGHTS];

  if (category && typeof category === 'string') {
    rights = rights.filter((r) => r.category.toLowerCase().includes(category.toLowerCase()));
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    rights = rights.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.legalProvision.toLowerCase().includes(q)
    );
  }

  return res.json({
    rights,
    disclaimer: OFFICIAL_DISCLAIMER,
    officialHelpline: '14434 (Toll-Free, Ministry of Labour & Employment, GoI)',
    officialPortals: [
      { name: 'SAMADHAN Portal', url: 'https://samadhan.labour.gov.in', description: 'Labour Dispute Conciliation' },
      { name: 'Shram Suvidha Portal', url: 'https://shramsuvidha.gov.in', description: 'Labour Inspection & Grievances' },
      { name: 'e-Shram Portal', url: 'https://eshram.gov.in', description: 'Unorganised Workers Welfare' },
      { name: 'Chief Labour Commissioner', url: 'https://clc.gov.in', description: 'Central Sphere Enforcement' },
    ],
  });
}
