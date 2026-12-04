import { CUSTOM_PREFIX } from '@/lib/customTheme';
import { useT } from '@/lib/i18n';
import { parseTime, timeValue } from '@/lib/schedule';
import { useUi } from '@/lib/store';
import { THEMES } from '@/lib/themes';
import { Select } from '@/ui/Select';
import { Toggle } from '@/ui/Toggle';

const timeField =
  'ml-1 h-8 rounded-control bg-hover px-2 outline-none focus-visible:outline-2 focus-visible:outline-blue';

export function ThemeScheduleRow() {
  const t = useT();
  const schedule = useUi((s) => s.themeSchedule);
  const set = useUi((s) => s.setThemeSchedule);
  const custom = useUi((s) => s.customThemes);
  const options = [
    ...THEMES.map((th) => ({ value: th.id, label: th.name })),
    ...custom.map((c) => ({ value: `${CUSTOM_PREFIX}${c.id}`, label: c.name })),
  ];
  return (
    <div className="border-b border-rule py-4">
      <div className="flex items-start justify-between gap-6">
        <div className="max-w-[52ch]">
          <span className="block text-body font-medium">{t('set.theme_schedule')}</span>
          <p className="mt-0.5 text-ui text-text-2">{t('set.theme_schedule_hint')}</p>
        </div>
        <Toggle
          label={t('set.theme_schedule')}
          checked={schedule.on}
          onChange={(on) => set({ on })}
          className="mt-0.5"
        />
      </div>
      {schedule.on && (
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3 text-ui">
          <label className="flex items-center gap-2">
            {t('set.day_from')}
            <input
              type="time"
              value={timeValue(schedule.dayFrom)}
              onChange={(e) => {
                const at = parseTime(e.target.value);
                if (at !== null) set({ dayFrom: at });
              }}
              className={timeField}
            />
          </label>
          <label className="flex items-center gap-2">
            {t('set.night_from')}
            <input
              type="time"
              value={timeValue(schedule.nightFrom)}
              onChange={(e) => {
                const at = parseTime(e.target.value);
                if (at !== null) set({ nightFrom: at });
              }}
              className={timeField}
            />
          </label>
          <span className="flex items-center gap-2">
            {t('set.night_theme')}
            <Select<string>
              label={t('set.night_theme')}
              className="w-44"
              value={schedule.night}
              onChange={(night) => set({ night })}
              options={options}
            />
          </span>
        </div>
      )}
    </div>
  );
}
