// Rand & Sense — household budget data.
// Every figure below is real and sourced; the Sources section of the site
// names the publication and release date for each one. Amounts are rand
// per month unless a yearly figure is stated. Figures are shown as
// published; where a survey is older than the prices quoted beside it,
// the page says so.

export const IES = {
  survey: 'Stats SA, Income & Expenditure Survey 2022/23 (Nov 2022 – Nov 2023)',
  households: '21.3 million households in South Africa',
  incomeAvgYear: 204359,
  incomeMedianYear: 95770,
  spendAvgYear: 143691,
  spendMedianYear: 82861,
  // Monthly equivalents, rounded to the nearest rand.
  incomeAvgMonth: 17030,
  incomeMedianMonth: 7981,
  spendAvgMonth: 11974,
  spendMedianMonth: 6905,
  incomeSources: [
    { label: 'Work', share: 68.8 },
    { label: 'Rent', share: 12.5 },
    { label: 'Pensions & social grants', share: 10.4 },
    { label: 'Other', share: 8.3 },
  ],
  // The four categories that take 75.6% of every rand spent.
  topCategories: [
    { key: 'housing', label: 'Housing, water & electricity', share: 34.7, year: 49816, month: 4151 },
    { key: 'food', label: 'Food & non-alcoholic drinks', share: 16.3, year: 23445, month: 1954 },
    { key: 'transport', label: 'Transport', share: 15.3, year: 21930, month: 1828 },
    { key: 'insurance', label: 'Insurance & financial services', share: 9.3, year: 13427, month: 1119 },
    { key: 'other', label: 'Everything else', share: 24.4, year: 35073, month: 2922 },
  ],
  provinces: [
    { name: 'Western Cape', avgYear: 229636 },
    { name: 'Gauteng', avgYear: 170628 },
    { name: 'National average', avgYear: 143691 },
  ],
};

export const PRICES = {
  cpi: {
    value: 5.2,
    label: 'CPI inflation, October 2026',
    source: 'Stats SA, Consumer Price Index, Oct 2026 (P0141), 18 Nov 2026',
  },
  repo: {
    value: 7.25,
    prime: 10.75,
    label: 'Repo rate, held 19 Nov 2026',
    source: 'SARB, Monetary Policy Committee statement, 19 Nov 2026',
  },
  petrol: {
    value: 30.25,
    label: 'Petrol 95, inland, per litre',
    source: 'Stats SA, CPI Oct 2026 (P0141)',
  },
  foodBasket: {
    value: 5500,
    label: 'Household food basket, June 2026 (approx.)',
    source: 'PMBEJD Household Affordability Index, June 2026',
  },
  grants: [
    { label: 'Old-age grant', value: 2400, note: 'per month, 2026' },
    { label: 'Child support grant', value: 580, note: 'per month, per child, 2026' },
    { label: 'Lower-bound poverty line', value: 1415, note: 'per person per month' },
    { label: 'Food poverty line', value: 855, note: 'per person per month' },
  ],
  grantsSource: 'SASSA grant values and Stats SA poverty lines, 2026',
};

// The 50/30/20 rule: 50% needs, 30% wants, 20% savings and debt repayment.
export const RULE_503020 = { needs: 50, wants: 30, save: 20 };

// Planner categories. "kind" decides which 50/30/20 bucket an expense falls in.
export const PLANNER_CATEGORIES = [
  { key: 'housing', label: 'Housing & utilities', kind: 'needs' },
  { key: 'food', label: 'Food & groceries', kind: 'needs' },
  { key: 'transport', label: 'Transport', kind: 'needs' },
  { key: 'insurance', label: 'Insurance', kind: 'needs' },
  { key: 'health', label: 'Health & medical', kind: 'needs' },
  { key: 'education', label: 'Education', kind: 'needs' },
  { key: 'debt', label: 'Debt repayments', kind: 'save' },
  { key: 'savings', label: 'Savings & investments', kind: 'save' },
  { key: 'fun', label: 'Fun & eating out', kind: 'wants' },
  { key: 'other', label: 'Other', kind: 'wants' },
];

// Ready-made starting points for the planner, all in rand per month.
export const PRESETS = {
  average: {
    name: 'Average SA household',
    note: 'Built from the Stats SA IES 2022/23 averages.',
    income: [{ label: 'Salary (after tax)', amount: 17030 }],
    expenses: [
      { category: 'housing', label: 'Rent / bond & utilities', amount: 4151 },
      { category: 'food', label: 'Groceries', amount: 1954 },
      { category: 'transport', label: 'Transport', amount: 1828 },
      { category: 'insurance', label: 'Insurance', amount: 1119 },
      { category: 'other', label: 'Everything else', amount: 2922 },
    ],
  },
  median: {
    name: 'Median household',
    note: 'Half of households spend less than this; half spend more.',
    income: [{ label: 'Salary (after tax)', amount: 7981 }],
    expenses: [
      { category: 'housing', label: 'Rent / bond & utilities', amount: 2395 },
      { category: 'food', label: 'Groceries', amount: 1127 },
      { category: 'transport', label: 'Transport', amount: 1055 },
      { category: 'insurance', label: 'Insurance', amount: 645 },
      { category: 'other', label: 'Everything else', amount: 1683 },
    ],
  },
  single: {
    name: 'Single person, R8 000 take-home',
    note: 'A tight month: rent shared, groceries kept low, no car.',
    income: [{ label: 'Salary (after tax)', amount: 8000 }],
    expenses: [
      { category: 'housing', label: 'Room / shared rent', amount: 2800 },
      { category: 'food', label: 'Groceries', amount: 1600 },
      { category: 'transport', label: 'Taxi & bus', amount: 900 },
      { category: 'insurance', label: 'Funeral cover', amount: 250 },
      { category: 'savings', label: 'Savings', amount: 400 },
      { category: 'fun', label: 'Fun & eating out', amount: 550 },
      { category: 'other', label: 'Airtime & other', amount: 500 },
    ],
  },
};

export const SOURCES = [
  {
    figure: 'Household income & spending, shares and provincial averages',
    source: 'Stats SA, Income & Expenditure Survey 2022/23 (P0100), released 2025 — survey Nov 2022 to Nov 2023',
  },
  {
    figure: 'CPI 5.2%, Oct 2026',
    source: 'Stats SA, Consumer Price Index, October 2026 (P0141), 18 Nov 2026',
  },
  {
    figure: 'Repo 7.25%, prime 10.75%',
    source: 'South African Reserve Bank, MPC statement, 19 Nov 2026',
  },
  {
    figure: 'Petrol 95 inland R30.25/l',
    source: 'Stats SA, CPI Oct 2026 (P0141)',
  },
  {
    figure: 'Household food basket ≈ R5,500',
    source: 'Pietermaritzburg Economic Justice & Dignity Group, Household Affordability Index, June 2026',
  },
  {
    figure: 'Grant values; poverty lines',
    source: 'SASSA grant values and Stats SA national poverty lines, 2026',
  },
];
