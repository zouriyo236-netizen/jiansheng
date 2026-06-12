/** 日历参考图演示数据（2026年5月） */
export const CALENDAR_DEMO_MONTH = { year: 2026, month: 4 }

export const CALENDAR_DEMO_KCAL_MAP = {
  '2026-05-02': 99,
  '2026-05-03': 568,
  '2026-05-04': 99,
  '2026-05-05': 99,
  '2026-05-06': 99,
  '2026-05-07': 568,
  '2026-05-08': 99,
  '2026-05-09': 568,
  '2026-05-10': 99,
  '2026-05-11': 568,
  '2026-05-12': 568,
  '2026-05-13': 99,
  '2026-05-14': 568,
  '2026-05-15': 99,
  '2026-05-16': 99,
  '2026-05-17': 99,
  '2026-05-18': 99,
  '2026-05-19': 99,
  '2026-05-20': 99,
  '2026-05-21': 99,
  '2026-05-22': 568,
  '2026-05-23': 99,
  '2026-05-24': 99,
  '2026-05-25': 99,
  '2026-05-26': 568,
  '2026-05-27': 568,
  '2026-05-28': 99,
  '2026-05-29': 99,
  '2026-05-30': 99,
  '2026-05-31': 100,
}

export const CALENDAR_DEMO_DAY_TAGS = {
  '2026-05-31': { minutes: 30, label: '背部训练' },
}

export const CALENDAR_DEMO_SUMMARY = {
  activeDays: 1,
  totalMinutes: 30,
  totalKcal: 4868,
  streakDays: 1,
}

export const CALENDAR_DEMO_STATS = {
  hasData: true,
  actionGroups: [{ name: '背部训练', count: 1, minutes: 30, kcal: 100 }],
  totalMinutes: 30,
  totalKcal: 4868,
  longest: { minutes: 30, dateLabel: '5月31日' },
  highestKcal: { kcal: 568, dateLabel: '5月7日' },
  highestMets: { mets: 8.5, dateLabel: '5月31日' },
  highestFreq: { count: 1, dateLabel: '背部训练' },
  history: [
    {
      id: 'demo-cal-1',
      actionName: '背部训练',
      kcal: 100,
      minutes: 30,
      timeLabel: '上午 9:30',
      dateKey: '2026-05-31',
      dateLabel: '5月31日',
    },
  ],
}
