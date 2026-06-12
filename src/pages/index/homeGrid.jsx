import { View, Text } from '@tarojs/components'
import { useMemo, useState } from 'react'
import { parseDateKey, toDateKey } from '../../utils/userState'
import { GradientIcon } from '../../components/GradientIcon'
import { BusinessGridIcon } from '../../components/BusinessGridIcon/BusinessGridIcon'
import './homeGrid.scss'

const DEFAULT_STEPS_GOAL = 10000
const DEFAULT_STEPS_PERCENT = 10

function resolveStepsPercent(steps, stepsGoal = DEFAULT_STEPS_GOAL, stepsPct) {
  if (stepsPct != null && Number.isFinite(Number(stepsPct))) {
    return Math.max(0, Math.min(100, Math.round(Number(stepsPct))))
  }
  const count = Math.max(0, Number(steps) || 0)
  if (count <= 0) return DEFAULT_STEPS_PERCENT
  const goal = Math.max(1, Number(stepsGoal) || DEFAULT_STEPS_GOAL)
  const pct = Math.round((count / goal) * 100)
  return pct > 0 ? Math.min(100, pct) : DEFAULT_STEPS_PERCENT
}

function buildWeekStripDays(todayKey) {
  const { year, month, day } = parseDateKey(todayKey)
  const today = new Date(year, month, day)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() + (i - 6))
    const dateKey = toDateKey(d)
    return {
      dateKey,
      day: d.getDate(),
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
    }
  })
}

function SealMascot({ variant = 'outline' }) {
  return (
    <View className={`week-seal week-seal--${variant}`}>
      <View className="week-seal__face">
        <View className="week-seal__eye week-seal__eye--l" />
        <View className="week-seal__eye week-seal__eye--r" />
        <View className="week-seal__nose" />
      </View>
    </View>
  )
}

function WeekDateStrip({ todayKey, selectedDateKey, onSelectDate }) {
  const days = useMemo(() => buildWeekStripDays(todayKey), [todayKey])

  return (
    <View className="week-strip">
      {days.map((item) => {
        const selected = item.dateKey === selectedDateKey
        const peek = item.isToday && !selected
        const disabled = item.isFuture

        let sealVariant = 'outline'
        if (selected) sealVariant = 'active'
        else if (peek) sealVariant = 'peek'

        return (
          <View
            key={item.dateKey}
            className={`week-strip__cell pressable ${
              selected ? 'week-strip__cell--selected' : ''
            } ${peek ? 'week-strip__cell--peek' : ''} ${
              disabled ? 'week-strip__cell--disabled' : ''
            }`}
            hoverClass={disabled ? '' : 'pressable--active'}
            onClick={() => {
              if (!disabled) onSelectDate?.(item.dateKey)
            }}
          >
            <View className={`week-strip__top ${selected ? 'week-strip__top--selected' : ''}`}>
              <Text
                className={`week-strip__day ${
                  selected ? 'week-strip__day--selected' : ''
                }`}
              >
                {item.day}
              </Text>
              {selected ? <Text className="week-strip__star">★</Text> : null}
            </View>
            <View className="week-strip__bottom">
              <SealMascot variant={sealVariant} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function HomeHeaderIcon({ variant = 'stats' }) {
  if (variant === 'journal') {
    return (
      <View className="home-hdr-icon">
        <View className="home-hdr-icon__book-cover" />
        <View className="home-hdr-icon__book-spine" />
        <View className="home-hdr-icon__book-page" />
        <View className="home-hdr-icon__book-page home-hdr-icon__book-page--2" />
      </View>
    )
  }

  return (
    <View className="home-hdr-icon">
      <View className="home-hdr-icon__bar home-hdr-icon__bar--1" />
      <View className="home-hdr-icon__bar home-hdr-icon__bar--2" />
      <View className="home-hdr-icon__bar home-hdr-icon__bar--3" />
    </View>
  )
}

function HomeDateHeader({ onOpenCalendar, onOpenJournal }) {
  return (
    <View className="domino-home__header">
      <Text className="domino-home__title">今日</Text>
      <View className="domino-home__header-actions">
        <View
          className="domino-home__header-btn pressable"
          hoverClass="pressable--active"
          onClick={onOpenCalendar}
        >
          <HomeHeaderIcon variant="stats" />
        </View>
        <View
          className="domino-home__header-btn pressable"
          hoverClass="pressable--active"
          onClick={onOpenJournal}
        >
          <HomeHeaderIcon variant="journal" />
        </View>
      </View>
    </View>
  )
}

function GridSectionTitle({ children }) {
  return <Text className="domino-section-title">{children}</Text>
}

function GridCardShell({ children, className = '', onClick }) {
  return (
    <View
      className={`domino-grid-card ${onClick ? 'pressable' : ''} ${className}`}
      hoverClass={onClick ? 'pressable--active' : undefined}
      onClick={onClick}
    >
      {children}
    </View>
  )
}

const DAILY_CARD_ICON_SIZE = 30

function DailyCardHead({ icon, title, action }) {
  return (
    <View className="domino-daily-card__head">
      <View className="domino-daily-card__head-left">
        {icon}
        <Text className="domino-grid-card__title">{title}</Text>
      </View>
      {action}
    </View>
  )
}

function GridCardHead({ gridIcon, clayIcon, iconVariant, title, action }) {
  const icon =
    clayIcon ||
    (gridIcon ? (
      <BusinessGridIcon variant={gridIcon} size={DAILY_CARD_ICON_SIZE} />
    ) : iconVariant ? (
      <GradientIcon variant={iconVariant} size="sm" />
    ) : null)

  return <DailyCardHead icon={icon} title={title} action={action} />
}

function GridAddBtn({ onClick }) {
  return (
    <View
      className={`domino-grid-card__add ${onClick ? 'pressable' : ''}`}
      hoverClass={onClick ? 'pressable--active' : undefined}
      onClick={(e) => {
        e?.stopPropagation?.()
        onClick?.()
      }}
    >
      <Text className="domino-grid-card__add-text">+</Text>
    </View>
  )
}

/** 步数卡片 — 3D 软陶跑步 Icon */
function StepsClayIcon() {
  return (
    <View className="domino-steps-clay-icon" aria-hidden="true">
      <View className="domino-steps-clay-icon__body" />
      <View className="domino-steps-clay-icon__leg domino-steps-clay-icon__leg--l" />
      <View className="domino-steps-clay-icon__leg domino-steps-clay-icon__leg--r" />
    </View>
  )
}

function DailyActionHeadSpacer() {
  return <View className="domino-daily-card__head-spacer" />
}

/** 每日行动 — 线性进度条（开屏页 progress-track 同款） */
function DailyActionProgressBar({ percent, variant = 'steps' }) {
  const safePct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)))

  return (
    <View className="domino-action-progress">
      <View className="domino-action-progress__track">
        <View
          className={`domino-action-progress__bar domino-action-progress__bar--${variant}`}
          style={{ width: `${safePct}%` }}
        />
      </View>
      <Text className="domino-action-progress__label">已完成 {safePct}%</Text>
    </View>
  )
}

function DailyActionCard({
  className = '',
  onClick,
  decor,
  icon,
  title,
  action,
  metricValue,
  metricUnit,
  metricMuted = false,
  subText,
  progressPercent,
  progressVariant = 'steps',
}) {
  return (
    <GridCardShell
      className={`domino-grid-card--tall domino-grid-card--action ${className}`}
      onClick={onClick}
    >
      <View className="domino-action-card">
        <DailyCardHead icon={icon} title={title} action={action ?? <DailyActionHeadSpacer />} />
        <View className="domino-action-card__metric">
          <MetricBaseline value={metricValue} unit={metricUnit} muted={metricMuted} />
          {subText ? (
            <Text className="domino-action-card__sub">{subText}</Text>
          ) : (
            <View className="domino-action-card__sub-spacer" />
          )}
        </View>
        <View className="domino-action-card__foot">
          <DailyActionProgressBar percent={progressPercent} variant={progressVariant} />
        </View>
      </View>
      {decor}
    </GridCardShell>
  )
}

function MetricBaseline({ value, unit, muted = false }) {
  return (
    <View className="domino-metric-baseline">
      <Text
        className={`domino-metric-baseline__num ${
          muted ? 'domino-metric-baseline__num--muted' : ''
        }`}
      >
        {value}
      </Text>
      <Text className="domino-metric-baseline__unit">{unit}</Text>
    </View>
  )
}

function WeightClayIcon() {
  return (
    <View
      style={{
        width: '34PX',
        height: '34PX',
        borderRadius: '10PX',
        background: 'linear-gradient(135deg, #FFB6D8 0%, #FF75B3 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: '10PX',
        flexShrink: 0,
      }}
    >
      <View
        style={{
          width: '17PX',
          height: '17PX',
          borderRadius: '5PX',
          backgroundColor: '#FFFFFF',
        }}
      />
    </View>
  )
}

function WeightPlanCard({
  currentKg = '49',
  initialKg = '--',
  planDay = 1,
  targetKg = '49.7',
  progressPct = 0,
  isDown = true,
  timestamp = '',
  onClick,
  onAddWeight,
}) {
  const safePct = Math.max(0, Math.min(100, Number(progressPct) || 0))
  const trendSymbol = isDown !== false ? '↓' : '↑'

  return (
    <View
      className="domino-weight-plan pressable"
      hoverClass="pressable--active"
      onClick={() => onClick?.()}
    >
      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '22PX',
        }}
      >
        <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
          <WeightClayIcon />
          <Text style={{ fontSize: '16PX', fontWeight: 'bold', color: '#1A1C24' }}>体重计划</Text>
        </View>
        <View
          className="pressable"
          hoverClass="pressable--active"
          onClick={(e) => {
            e?.stopPropagation?.()
            onAddWeight?.()
          }}
          style={{
            width: '28PX',
            height: '28PX',
            borderRadius: '14PX',
            backgroundColor: '#F5F6FA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: '24PX', color: '#999999', fontWeight: '300' }}>+</Text>
        </View>
      </View>

      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '22PX',
        }}
      >
        <View style={{ display: 'flex', flexDirection: 'column' }}>
          <Text style={{ fontSize: '19PX', color: '#BBBBBB', marginBottom: '3PX' }}>当前</Text>
          <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'baseline' }}>
            <Text
              style={{
                fontSize: '36PX',
                fontWeight: '900',
                color: '#1A1C24',
                lineHeight: '36PX',
              }}
            >
              {currentKg}
            </Text>
            <Text
              style={{
                fontSize: '16PX',
                fontWeight: 'normal',
                color: '#1A1C24',
                marginLeft: '6PX',
                marginRight: '8PX',
              }}
            >
              公斤
            </Text>
            <View
              style={{
                width: '20PX',
                height: '20PX',
                borderRadius: '10PX',
                backgroundColor: '#FFECF2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: 'translateY(-4PX)',
              }}
            >
              <Text
                style={{
                  color: '#FF75B3',
                  fontSize: '20PX',
                  fontWeight: 'bold',
                  marginTop: '-2PX',
                  lineHeight: '1',
                }}
              >
                {trendSymbol}
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            paddingBottom: '1PX',
          }}
        >
          <View
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginRight: '21PX',
            }}
          >
            <Text style={{ fontSize: '14PX', color: '#BBBBBB', marginBottom: '1PX' }}>初始</Text>
            <Text style={{ fontSize: '20PX', fontWeight: '600', color: '#1A1C24' }}>
              {initialKg}
            </Text>
          </View>
          <View
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginRight: '21PX',
            }}
          >
            <Text style={{ fontSize: '14PX', color: '#BBBBBB', marginBottom: '1PX' }}>计划</Text>
            <Text style={{ fontSize: '20PX', fontWeight: '600', color: '#1A1C24' }}>
              第{planDay}天
            </Text>
          </View>
          <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Text style={{ fontSize: '14PX', color: '#BBBBBB', marginBottom: '1PX' }}>目标</Text>
            <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={{ fontSize: '20PX', fontWeight: '600', color: '#1A1C24' }}>
                {targetKg}
              </Text>
              <Text style={{ fontSize: '15PX', color: '#1A1C24', marginLeft: '2PX', opacity: 0.7 }}>
                公斤
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: '18PX', color: '#CCCCCC', letterSpacing: '0.5PX' }}>
          {timestamp}
        </Text>
        <View
          style={{
            width: '45%',
            height: '16PX',
            backgroundColor: '#F5F6FA',
            borderRadius: '8PX',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'row',
          }}
        >
          <View
            style={{
              width: `${safePct}%`,
              height: '100%',
              backgroundColor: '#FF75B3',
              borderRadius: '8PX',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {safePct >= 12 ? (
              <Text style={{ color: '#FFFFFF', fontSize: '16PX', fontWeight: 'bold' }}>
                {safePct}%
              </Text>
            ) : (
              safePct > 0 ? (
                <Text style={{ fontSize: '16PX', fontWeight: 'bold', color: '#FF75B3', marginLeft: '8PX' }}>
                  {safePct}%
                </Text>
              ) : null
            )}
          </View>
        </View>
      </View>
    </View>
  )
}

const FITNESS_MINUTES_GOAL = 60

function FitnessHomeCard({ summary, onOpenFitness }) {
  const hasLogs = summary?.hasLogs
  const totalMinutes = hasLogs ? summary.totalMinutes : 10
  const latest = summary?.latest
  const extraCount = summary?.extraCount || 0
  const fitnessPercent = hasLogs
    ? Math.min(100, Math.round((totalMinutes / FITNESS_MINUTES_GOAL) * 100) || DEFAULT_STEPS_PERCENT)
    : DEFAULT_STEPS_PERCENT

  if (!hasLogs) {
    return (
      <DailyActionCard
        icon={<BusinessGridIcon variant="fitness" size={DAILY_CARD_ICON_SIZE} />}
        title="健身"
        action={<GridAddBtn onClick={onOpenFitness} />}
        metricValue={totalMinutes}
        metricUnit="分钟"
        progressPercent={fitnessPercent}
        progressVariant="fitness"
      />
    )
  }

  const badgeVariant = latest?.iconVariant || 'fitness'

  return (
    <GridCardShell className="domino-grid-card--tall domino-grid-card--action domino-grid-card--fitness-logged">
      <View className="domino-action-card">
        <DailyCardHead
          icon={<BusinessGridIcon variant="fitness" size={DAILY_CARD_ICON_SIZE} />}
          title="健身"
          action={<GridAddBtn onClick={onOpenFitness} />}
        />
        <View className="domino-action-card__metric">
          <MetricBaseline value={totalMinutes} unit="分钟" />
          <Text className="domino-action-card__sub">{latest?.actionName || ''}</Text>
        </View>
        <View className="domino-fitness-logged__foot">
          <Text className="domino-fitness-logged__time">{latest?.timeLabel || ''}</Text>
          <View className="domino-fitness-logged__badges">
            <View className="domino-fitness-badge domino-fitness-badge--icon">
              <GradientIcon variant={badgeVariant} size="sm" />
            </View>
            {extraCount > 0 ? (
              <View className="domino-fitness-badge domino-fitness-badge--more">
                <Text className="domino-fitness-badge__more-text">+{extraCount}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </GridCardShell>
  )
}

function DailyActionGrid({
  steps = 0,
  stepsPct,
  stepsGoal = DEFAULT_STEPS_GOAL,
  energyKcal,
  energyPct = 15,
  waterMl,
  waterGoalMl = 1500,
  fitnessSummary,
  onOpenWater,
  onOpenWaterConfig,
  onOpenFitness,
  onOpenHealthRings,
  onOpenSteps,
}) {
  const waterDisplayMl = waterMl != null && waterMl > 0 ? waterMl : 200
  const energyDaka = energyKcal != null && energyKcal > 0 ? energyKcal : 100
  const waterGoalText = `/${Number(waterGoalMl).toLocaleString('zh-CN')}毫升`
  const stepsCount = Math.max(0, Number(steps) || 0)
  const stepsDisplay = stepsCount > 0 ? stepsCount : Math.round((DEFAULT_STEPS_PERCENT / 100) * stepsGoal)
  const stepsPercent = resolveStepsPercent(stepsCount, stepsGoal, stepsPct)
  const waterPercent = Math.min(
    100,
    Math.round((waterDisplayMl / Math.max(1, waterGoalMl)) * 100) || DEFAULT_STEPS_PERCENT
  )
  const energyPercent = Math.min(
    100,
    Math.round(Number(energyPct) || 0) || DEFAULT_STEPS_PERCENT
  )

  return (
    <>
      <GridSectionTitle>每日行动</GridSectionTitle>
      <View className="domino-grid-2col">
        <View className="domino-grid-2col__col">
          <DailyActionCard
            className="domino-grid-card--water"
            onClick={onOpenWater}
            title="喝水"
            action={<GridAddBtn onClick={onOpenWaterConfig} />}
            metricValue={waterDisplayMl.toLocaleString('zh-CN')}
            metricUnit="毫升"
            subText={waterGoalText}
            progressPercent={waterPercent}
            progressVariant="water"
          />
          <DailyActionCard
            className="domino-grid-card--steps"
            onClick={onOpenSteps}
            icon={<StepsClayIcon />}
            title="步数"
            action={<GridAddBtn onClick={onOpenSteps} />}
            metricValue={stepsDisplay.toLocaleString('zh-CN')}
            metricUnit="步"
            progressPercent={stepsPercent}
            progressVariant="steps"
          />
        </View>
        <View className="domino-grid-2col__col">
          <FitnessHomeCard summary={fitnessSummary} onOpenFitness={onOpenFitness} />
          <DailyActionCard
            onClick={onOpenHealthRings}
            icon={<BusinessGridIcon variant="calorie" size={DAILY_CARD_ICON_SIZE} />}
            title="能量"
            action={
              <GridAddBtn
                onClick={(e) => {
                  e?.stopPropagation?.()
                  onOpenHealthRings?.()
                }}
              />
            }
            metricValue={energyDaka.toLocaleString('zh-CN')}
            metricUnit="大卡"
            progressPercent={energyPercent}
            progressVariant="energy"
          />
        </View>
      </View>
    </>
  )
}

export function HomeTodayGrid({
  weightPlan,
  steps,
  stepsPct,
  stepsGoal,
  energyKcal,
  energyPct,
  selectedDateKey,
  todayKey,
  onSelectDate,
  onOpenCalendar,
  onOpenJournal,
  onOpenWeightManage,
  onAddWeight,
  onOpenWater,
  onOpenWaterConfig,
  onOpenFitness,
  onOpenHealthRings,
  onOpenSteps,
  waterMl,
  waterGoalMl,
  fitnessSummary,
}) {
  return (
    <View className="domino-home">
      <View className="domino-home__nav-wrap">
        <HomeDateHeader
          onOpenCalendar={onOpenCalendar}
          onOpenJournal={onOpenJournal || onOpenCalendar}
        />
        <WeekDateStrip
          todayKey={todayKey}
          selectedDateKey={selectedDateKey}
          onSelectDate={onSelectDate}
        />
      </View>
      <View className="domino-home__body">
        <WeightPlanCard
          currentKg={weightPlan?.currentKg}
          initialKg={weightPlan?.initialKg}
          planDay={weightPlan?.planDay}
          targetKg={weightPlan?.targetKg}
          progressPct={weightPlan?.progressPct}
          isDown={weightPlan?.isDown}
          timestamp={weightPlan?.timestamp}
          onClick={onOpenWeightManage}
          onAddWeight={onAddWeight}
        />
        <DailyActionGrid
          steps={steps}
          stepsPct={stepsPct}
          stepsGoal={stepsGoal}
          energyKcal={energyKcal}
          energyPct={energyPct}
          waterMl={waterMl}
          waterGoalMl={waterGoalMl}
          onOpenWater={onOpenWater}
          onOpenWaterConfig={onOpenWaterConfig}
          onOpenFitness={onOpenFitness}
          onOpenHealthRings={onOpenHealthRings}
          onOpenSteps={onOpenSteps}
          fitnessSummary={fitnessSummary}
        />
      </View>
    </View>
  )
}
