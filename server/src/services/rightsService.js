export const VERIFIED_LABOUR_RIGHTS = [
  {
    id: 'right-minimum-wage',
    category: 'Wages & Compensation',
    title: 'Guaranteed Minimum Wage Rates',
    summary:
      'Every worker has the statutory right to receive wages not less than the officially notified minimum wage for their trade, region, and skill classification.',
    legalProvision:
      'Section 6 and Section 8 of the Code on Wages, 2019 read with Minimum Wages Act, 1948 explicitly mandate that no employer shall pay wages below the statutory floor or state-notified scheduled rates. Contracting out or agreements to work below minimum wage are void under law.',
    officialSource:
      'Ministry of Law and Justice / Ministry of Labour & Employment, Government of India (Gazette Act No. 29 of 2019)',
    effectiveDate: 'Enacted August 2019, operationalized via state & central notifications',
    officialUrl: 'https://labour.gov.in',
    practicalSteps: [
      'Check the latest Gazette minimum wage for your state and skill level on WageGuard.',
      'Record your daily hours worked and promised wage every single day.',
      'If paid below minimum wage, keep your digital records and receipts as documentation.',
    ],
  },
  {
    id: 'right-timely-payment',
    category: 'Payment Schedules',
    title: 'Timely Payment of Daily and Weekly Wages',
    summary:
      'Wages must be disbursed strictly on schedule. For daily-rated workers, payment is due at the close of the shift.',
    legalProvision:
      'Under Section 17 of the Code on Wages, 2019, wages must be paid within specified time limits: (a) for daily wage workers, at the end of the shift; (b) for weekly workers, on the last working day of the week; (c) for fortnightly workers, within the end of the second day; (d) for monthly workers, before the expiry of the 7th or 10th day.',
    officialSource: 'Ministry of Labour & Employment, Govt of India',
    effectiveDate: 'Statutory mandate under Code on Wages & Payment of Wages framework',
    officialUrl: 'https://clc.gov.in',
    practicalSteps: [
      'Request end-of-shift wage settlement for daily engagements.',
      'Record each partial payment immediately with the date and mode (cash/UPI).',
      'Inform the contractor or supervisor in writing (SMS/message) of any balance carried forward.',
    ],
  },
  {
    id: 'right-overtime-pay',
    category: 'Working Hours & Rest',
    title: 'Double-Rate Overtime Pay (2x) Beyond Normal Hours',
    summary:
      'Work performed beyond 8 or 9 hours per day (or 48 hours per week) entitles the worker to overtime pay at twice the normal wage rate.',
    legalProvision:
      'Under Section 14 of the Code on Wages, 2019 and the Occupational Safety, Health and Working Conditions Code, 2020, where an employee works on any day in excess of the number of hours constituting a normal working day, the employer shall pay for every hour or part of an hour so worked in excess at the overtime rate, which shall not be less than twice the normal rate of wages.',
    officialSource: 'Chief Labour Commissioner (Central) / Ministry of Labour & Employment',
    effectiveDate: 'Section 14, Code on Wages, 2019',
    officialUrl: 'https://clc.gov.in',
    practicalSteps: [
      'Log exact start and end times for any shifts extending past 8 hours.',
      'Calculate overtime entitlement as: (Normal Daily Rate / 8) × 2 × Overtime Hours.',
    ],
  },
  {
    id: 'right-wage-slip-register',
    category: 'Transparency & Records',
    title: 'Right to Wage Slip and Written Account',
    summary:
      'Workers are legally entitled to receive a wage slip stating their total hours, gross wages earned, deductions, and net amount paid.',
    legalProvision:
      'Section 50 of the Code on Wages, 2019 mandates that every employer shall issue wage slips to employees in such form and manner as prescribed, and maintain an official muster roll and wage register.',
    officialSource: 'Section 50, Code on Wages, 2019',
    effectiveDate: 'Statutory provision under Code on Wages',
    officialUrl: 'https://labour.gov.in',
    practicalSteps: [
      'WageGuard provides a digital wage ledger that functions as your personal record of days worked and wages due.',
      'Workers can present their digital record when discussing wage reconciliations with contractors.',
    ],
  },
  {
    id: 'right-grievance-redressal',
    category: 'Legal Remedies',
    title: 'Official Grievance Redressal and Conciliation Mechanisms',
    summary:
      'Workers facing non-payment, wrongful deductions, or persistent shortfalls have access to official conciliation officers and government grievance portals.',
    legalProvision:
      'Wages can be claimed under Section 45 of the Code on Wages, 2019 before the appointed Authority (Labour Commissioner or Conciliation Officer). Claims can be filed by the employee, an official registered trade union, or an Inspector-cum-Facilitator within 3 years of the claim arising.',
    officialSource: 'Office of the Chief Labour Commissioner (Central) and State Labour Departments',
    effectiveDate: 'Section 45, Code on Wages, 2019',
    officialUrl: 'https://samadhan.labour.gov.in',
    practicalSteps: [
      'Toll-Free National Labour Helpline: 14434 (Ministry of Labour & Employment)',
      'SAMADHAN Portal (https://samadhan.labour.gov.in) for online conciliation',
      'Shram Suvidha Portal (https://shramsuvidha.gov.in) for worker support and compliance',
      'District Labour Office / Assistant Labour Commissioner (ALC) for local dispute resolution',
    ],
  },
];

export const OFFICIAL_DISCLAIMER =
  'Notice: The information in this section summarizes provisions of Indian labour statutes (including the Code on Wages, 2019 and Minimum Wages Act, 1948) and official government portals for worker awareness. It is provided for educational and informational purposes only and does not constitute formal legal counsel. For formal dispute filings, consult the local Labour Commissioner office or legal aid services.';
