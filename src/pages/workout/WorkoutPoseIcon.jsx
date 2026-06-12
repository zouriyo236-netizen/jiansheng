import { View } from '@tarojs/components'
import './workoutPoseIcon.scss'

const STROKE = '#6B7280'
const ACCENT = '#FF75B3'
const SW = 2.2

function PoseSvg({ children, className = '' }) {
  return (
    <View className={`wk-pose-icon ${className}`}>
      <svg className="wk-pose-icon__svg" viewBox="0 0 48 48" aria-hidden="true">
        {children}
      </svg>
    </View>
  )
}

function Head({ cx = 24, cy = 10, r = 3.2 }) {
  return <circle cx={cx} cy={cy} r={r} fill="none" stroke={STROKE} strokeWidth={SW} />
}

function Limb({ x1, y1, x2, y2, accent = false }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={accent ? ACCENT : STROKE}
      strokeWidth={SW}
      strokeLinecap="round"
    />
  )
}

const POSE_RENDERERS = {
  squat: () => (
  <>
    <Head cx={24} cy={11} />
    <Limb x1={24} y1={14} x2={24} y2={26} />
    <Limb x1={24} y1={18} x2={16} y2={22} />
    <Limb x1={24} y1={18} x2={32} y2={22} />
    <Limb x1={24} y1={26} x2={17} y2={36} />
    <Limb x1={24} y1={26} x2={31} y2={36} />
    <Limb x1={17} y1={36} x2={14} y2={40} />
    <Limb x1={31} y1={36} x2={34} y2={40} />
  </>
  ),
  pushup: () => (
  <>
    <Head cx={14} cy={24} />
    <Limb x1={18} y1={24} x2={38} y2={24} />
    <Limb x1={22} y1={24} x2={20} y2={32} />
    <Limb x1={30} y1={24} x2={28} y2={32} />
    <Limb x1={38} y1={24} x2={40} y2={30} />
    <Limb x1={38} y1={24} x2={40} y2={18} />
  </>
  ),
  knee_pushup: () => (
  <>
    <Head cx={14} cy={24} />
    <Limb x1={18} y1={24} x2={36} y2={26} />
    <Limb x1={22} y1={25} x2={20} y2={34} />
    <Limb x1={30} y1={25} x2={28} y2={34} />
    <Limb x1={36} y1={26} x2={38} y2={32} />
    <circle cx={28} cy={32} r={4} fill="none" stroke={STROKE} strokeWidth={1.5} />
  </>
  ),
  incline_pushup: () => (
  <>
    <Head cx={16} cy={20} />
    <Limb x1={20} y1={22} x2={36} y2={28} />
    <Limb x1={24} y1={24} x2={22} y2={32} />
    <Limb x1={32} y1={26} x2={30} y2={34} />
    <line x1={8} y1={14} x2={8} y2={38} stroke={STROKE} strokeWidth={SW} strokeDasharray="3 2" />
  </>
  ),
  plank: () => (
  <>
    <Head cx={12} cy={26} />
    <Limb x1={16} y1={26} x2={38} y2={26} />
    <Limb x1={22} y1={26} x2={20} y2={34} />
    <Limb x1={32} y1={26} x2={34} y2={34} />
  </>
  ),
  side_plank: () => (
  <>
    <Head cx={26} cy={14} />
    <Limb x1={26} y1={18} x2={26} y2={34} />
    <Limb x1={26} y1={22} x2={14} y2={30} />
    <Limb x1={26} y1={34} x2={36} y2={34} />
    <Limb x1={26} y1={18} x2={34} y2={12} />
  </>
  ),
  lunge: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={24} />
    <Limb x1={24} y1={17} x2={18} y2={22} />
    <Limb x1={24} y1={17} x2={30} y2={22} />
    <Limb x1={24} y1={24} x2={18} y2={38} />
    <Limb x1={24} y1={24} x2={32} y2={34} />
    <Limb x1={32} y1={34} x2={34} y2={40} />
  </>
  ),
  jack: () => (
  <>
    <Head cx={24} cy={12} />
    <Limb x1={24} y1={15} x2={24} y2={26} />
    <Limb x1={24} y1={18} x2={12} y2={10} accent />
    <Limb x1={24} y1={18} x2={36} y2={10} accent />
    <Limb x1={24} y1={26} x2={14} y2={38} accent />
    <Limb x1={24} y1={26} x2={34} y2={38} accent />
  </>
  ),
  bridge: () => (
  <>
    <Head cx={12} cy={30} />
    <Limb x1={16} y1={30} x2={36} y2={28} />
    <Limb x1={28} y1={28} x2={28} y2={18} accent />
    <Limb x1={20} y1={30} x2={18} y2={38} />
    <Limb x1={36} y1={28} x2={38} y2={38} />
  </>
  ),
  climber: () => (
  <>
    <Head cx={12} cy={26} />
    <Limb x1={16} y1={26} x2={36} y2={26} />
    <Limb x1={22} y1={26} x2={20} y2={34} />
    <Limb x1={32} y1={26} x2={30} y2={20} accent />
    <Limb x1={36} y1={26} x2={38} y2={34} />
  </>
  ),
  crunch: () => (
  <>
    <Head cx={30} cy={22} />
    <Limb x1={28} y1={24} x2={14} y2={32} />
    <Limb x1={22} y1={28} x2={18} y2={36} />
    <Limb x1={26} y1={28} x2={30} y2={36} />
    <path d="M14 34 Q22 26 34 30" fill="none" stroke={STROKE} strokeWidth={SW} />
  </>
  ),
  burpee: () => (
  <>
    <Head cx={24} cy={14} />
    <Limb x1={24} y1={17} x2={24} y2={26} />
    <Limb x1={24} y1={20} x2={16} y2={30} />
    <Limb x1={24} y1={20} x2={32} y2={30} />
    <Limb x1={24} y1={26} x2={20} y2={38} />
    <Limb x1={24} y1={26} x2={28} y2={38} />
  </>
  ),
  jump_squat: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={24} />
    <Limb x1={24} y1={16} x2={14} y2={8} accent />
    <Limb x1={24} y1={16} x2={34} y2={8} accent />
    <Limb x1={24} y1={24} x2={18} y2={36} />
    <Limb x1={24} y1={24} x2={30} y2={36} />
  </>
  ),
  side_leg: () => (
  <>
    <Head cx={16} cy={28} />
    <Limb x1={20} y1={28} x2={34} y2={28} />
    <Limb x1={26} y1={28} x2={24} y2={36} />
    <Limb x1={30} y1={28} x2={38} y2={18} accent />
  </>
  ),
  wall_sit: () => (
  <>
    <line x1={8} y1={10} x2={8} y2={40} stroke={STROKE} strokeWidth={SW} />
    <Head cx={20} cy={16} />
    <Limb x1={20} y1={19} x2={20} y2={30} />
    <Limb x1={20} y1={22} x2={14} y2={28} />
    <Limb x1={20} y1={22} x2={26} y2={28} />
    <Limb x1={20} y1={30} x2={14} y2={38} />
    <Limb x1={20} y1={30} x2={26} y2={38} />
  </>
  ),
  leg_raise: () => (
  <>
    <Head cx={34} cy={28} />
    <Limb x1={30} y1={28} x2={14} y2={30} />
    <Limb x1={22} y1={30} x2={18} y2={38} />
    <Limb x1={18} y1={30} x2={18} y2={12} accent />
    <Limb x1={26} y1={30} x2={26} y2={10} accent />
  </>
  ),
  seated_leg_raise: () => (
  <>
    <Head cx={24} cy={12} />
    <Limb x1={24} y1={15} x2={24} y2={28} />
    <line x1={14} y1={28} x2={34} y2={28} stroke={STROKE} strokeWidth={SW} />
    <Limb x1={24} y1={28} x2={24} y2={38} />
    <Limb x1={24} y1={28} x2={34} y2={18} accent />
  </>
  ),
  superman: () => (
  <>
    <Head cx={12} cy={26} />
    <Limb x1={16} y1={26} x2={36} y2={26} />
    <Limb x1={22} y1={26} x2={10} y2={16} accent />
    <Limb x1={30} y1={26} x2={38} y2={16} accent />
    <Limb x1={32} y1={26} x2={40} y2={36} accent />
  </>
  ),
  high_knee: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={26} />
    <Limb x1={24} y1={16} x2={18} y2={22} />
    <Limb x1={24} y1={16} x2={30} y2={22} />
    <Limb x1={24} y1={26} x2={20} y2={38} />
    <Limb x1={24} y1={26} x2={30} y2={18} accent />
  </>
  ),
  neck: () => (
  <>
    <Head cx={28} cy={16} />
    <Limb x1={24} y1={18} x2={24} y2={38} />
    <Limb x1={24} y1={24} x2={16} y2={30} />
    <Limb x1={24} y1={24} x2={32} y2={30} />
    <path d="M28 12 Q34 14 28 18" fill="none" stroke={ACCENT} strokeWidth={SW} />
  </>
  ),
  twist: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={30} />
    <Limb x1={24} y1={18} x2={14} y2={24} accent />
    <Limb x1={24} y1={18} x2={34} y2={20} />
    <Limb x1={24} y1={30} x2={20} y2={40} />
    <Limb x1={24} y1={30} x2={28} y2={40} />
  </>
  ),
  hamstring: () => (
  <>
    <Head cx={30} cy={16} />
    <Limb x1={28} y1={18} x2={20} y2={28} />
    <Limb x1={22} y1={28} x2={18} y2={38} />
    <Limb x1={26} y1={28} x2={30} y2={38} />
    <Limb x1={20} y1={28} x2={14} y2={36} accent />
  </>
  ),
  calf_stretch: () => (
  <>
    <Head cx={26} cy={12} />
    <Limb x1={24} y1={14} x2={20} y2={28} />
    <Limb x1={20} y1={28} x2={14} y2={38} />
    <Limb x1={20} y1={28} x2={28} y2={38} />
    <line x1={28} y1={38} x2={36} y2={38} stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
  </>
  ),
  butterfly: () => (
  <>
    <Head cx={24} cy={14} />
    <Limb x1={24} y1={17} x2={24} y2={26} />
    <Limb x1={24} y1={20} x2={14} y2={32} />
    <Limb x1={24} y1={20} x2={34} y2={32} />
    <Limb x1={14} y1={32} x2={18} y2={40} />
    <Limb x1={34} y1={32} x2={30} y2={40} />
  </>
  ),
  side_bend: () => (
  <>
    <Head cx={28} cy={12} />
    <Limb x1={26} y1={14} x2={22} y2={32} />
    <Limb x1={24} y1={18} x2={14} y2={8} accent />
    <Limb x1={24} y1={18} x2={30} y2={24} />
    <Limb x1={22} y1={32} x2={18} y2={40} />
    <Limb x1={22} y1={32} x2={26} y2={40} />
  </>
  ),
  hip_stretch: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={24} />
    <Limb x1={24} y1={17} x2={18} y2={22} />
    <Limb x1={24} y1={17} x2={30} y2={22} />
    <Limb x1={24} y1={24} x2={18} y2={38} />
    <Limb x1={24} y1={24} x2={32} y2={34} />
    <Limb x1={32} y1={34} x2={34} y2={40} />
  </>
  ),
  shoulder_stretch: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={32} />
    <Limb x1={24} y1={18} x2={34} y2={14} accent />
    <Limb x1={24} y1={18} x2={14} y2={22} />
    <Limb x1={24} y1={32} x2={20} y2={40} />
    <Limb x1={24} y1={32} x2={28} y2={40} />
  </>
  ),
  chest_stretch: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={32} />
    <Limb x1={24} y1={18} x2={34} y2={14} accent />
    <Limb x1={24} y1={18} x2={14} y2={22} />
    <Limb x1={24} y1={32} x2={20} y2={40} />
    <Limb x1={24} y1={32} x2={28} y2={40} />
  </>
  ),
  arm_stretch: () => (
  <>
    <Head cx={20} cy={12} />
    <Limb x1={22} y1={14} x2={24} y2={30} />
    <Limb x1={24} y1={18} x2={36} y2={10} accent />
    <Limb x1={24} y1={18} x2={14} y2={22} />
    <Limb x1={24} y1={30} x2={20} y2={40} />
    <Limb x1={24} y1={30} x2={28} y2={40} />
  </>
  ),
  wrist: () => (
  <>
    <Head cx={24} cy={14} />
    <Limb x1={24} y1={17} x2={24} y2={28} />
    <circle cx={32} cy={22} r={5} fill="none" stroke={ACCENT} strokeWidth={SW} />
    <Limb x1={28} y1={24} x2={32} y2={22} />
  </>
  ),
  knee_hug: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={28} />
    <Limb x1={24} y1={18} x2={18} y2={24} />
    <Limb x1={24} y1={18} x2={30} y2={24} />
    <Limb x1={24} y1={28} x2={28} y2={38} />
    <Limb x1={28} y1={38} x2={28} y2={22} accent />
  </>
  ),
  cat: () => (
  <>
    <Head cx={14} cy={22} />
    <Limb x1={18} y1={22} x2={34} y2={24} />
    <Limb x1={24} y1={24} x2={22} y2={32} />
    <Limb x1={30} y1={24} x2={32} y2={32} />
    <path d="M14 26 Q24 16 34 28" fill="none" stroke={ACCENT} strokeWidth={SW} />
  </>
  ),
  full_stretch: () => (
  <>
    <Head cx={24} cy={12} />
    <Limb x1={24} y1={15} x2={24} y2={32} />
    <Limb x1={24} y1={18} x2={12} y2={8} accent />
    <Limb x1={24} y1={18} x2={36} y2={8} accent />
    <Limb x1={24} y1={32} x2={20} y2={40} />
    <Limb x1={24} y1={32} x2={28} y2={40} />
  </>
  ),
  shoulder_roll: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={32} />
    <path d="M16 20 Q24 12 32 20" fill="none" stroke={ACCENT} strokeWidth={SW} />
    <Limb x1={24} y1={32} x2={20} y2={40} />
    <Limb x1={24} y1={32} x2={28} y2={40} />
  </>
  ),
  calf_raise: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={30} />
    <Limb x1={24} y1={18} x2={18} y2={24} />
    <Limb x1={24} y1={18} x2={30} y2={24} />
    <Limb x1={24} y1={30} x2={22} y2={36} />
    <Limb x1={24} y1={30} x2={26} y2={36} />
    <line x1={18} y1={36} x2={30} y2={36} stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
  </>
  ),
  scap: () => (
  <>
    <Head cx={24} cy={12} />
    <Limb x1={24} y1={15} x2={24} y2={32} />
    <Limb x1={24} y1={20} x2={12} y2={26} accent />
    <Limb x1={24} y1={20} x2={36} y2={26} accent />
    <Limb x1={24} y1={32} x2={20} y2={40} />
    <Limb x1={24} y1={32} x2={28} y2={40} />
  </>
  ),
  kickback: () => (
  <>
    <Head cx={22} cy={10} />
    <Limb x1={22} y1={13} x2={22} y2={28} />
    <Limb x1={22} y1={18} x2={16} y2={24} />
    <Limb x1={22} y1={18} x2={28} y2={24} />
    <Limb x1={22} y1={28} x2={22} y2={38} />
    <Limb x1={22} y1={28} x2={34} y2={20} accent />
  </>
  ),
  arm_circle: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={32} />
    <path d="M16 20 Q24 12 32 20" fill="none" stroke={ACCENT} strokeWidth={SW} />
    <Limb x1={24} y1={32} x2={20} y2={40} />
    <Limb x1={24} y1={32} x2={28} y2={40} />
  </>
  ),
  stand_tall: () => (
  <>
    <line x1={10} y1={8} x2={10} y2={40} stroke={STROKE} strokeWidth={SW} strokeDasharray="3 2" />
    <Head cx={22} cy={10} />
    <Limb x1={22} y1={13} x2={22} y2={32} />
    <Limb x1={22} y1={18} x2={16} y2={26} />
    <Limb x1={22} y1={18} x2={28} y2={26} />
    <Limb x1={22} y1={32} x2={18} y2={40} />
    <Limb x1={22} y1={32} x2={26} y2={40} />
  </>
  ),
  eye_rest: () => (
  <>
    <circle cx={24} cy={22} r={10} fill="none" stroke={STROKE} strokeWidth={SW} />
    <path d="M18 22 Q24 18 30 22" fill="none" stroke={ACCENT} strokeWidth={SW} />
    <path d="M18 24 Q24 28 30 24" fill="none" stroke={ACCENT} strokeWidth={SW} />
  </>
  ),
  breath: () => (
  <>
    <Head cx={24} cy={14} />
    <Limb x1={24} y1={17} x2={20} y2={28} />
    <Limb x1={24} y1={17} x2={28} y2={28} />
    <Limb x1={20} y1={28} x2={18} y2={38} />
    <Limb x1={28} y1={28} x2={30} y2={38} />
    <circle cx={24} cy={8} r={4} fill="none" stroke={ACCENT} strokeWidth={1.8} opacity="0.7" />
  </>
  ),
  down_dog: () => (
  <>
    <Head cx={12} cy={20} />
    <Limb x1={16} y1={20} x2={30} y2={12} />
    <Limb x1={30} y1={12} x2={38} y2={28} />
    <Limb x1={22} y1={16} x2={18} y2={32} />
    <Limb x1={34} y1={20} x2={36} y2={36} />
  </>
  ),
  child: () => (
  <>
    <Head cx={16} cy={28} />
    <Limb x1={20} y1={28} x2={32} y2={24} />
    <Limb x1={26} y1={26} x2={24} y2={36} />
    <Limb x1={30} y1={25} x2={34} y2={36} />
    <path d="M16 30 Q24 36 34 28" fill="none" stroke={STROKE} strokeWidth={SW} />
  </>
  ),
  tree: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={30} />
    <Limb x1={24} y1={18} x2={16} y2={12} accent />
    <Limb x1={24} y1={18} x2={32} y2={14} />
    <Limb x1={24} y1={30} x2={22} y2={40} />
    <Limb x1={24} y1={30} x2={32} y2={22} accent />
  </>
  ),
  warrior: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={22} y2={28} />
    <Limb x1={22} y1={16} x2={14} y2={6} accent />
    <Limb x1={22} y1={16} x2={34} y2={6} accent />
    <Limb x1={22} y1={28} x2={16} y2={40} />
    <Limb x1={22} y1={28} x2={30} y2={38} />
  </>
  ),
  warrior_wide: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={20} y2={28} />
    <Limb x1={20} y1={16} x2={10} y2={8} accent />
    <Limb x1={20} y1={16} x2={36} y2={12} accent />
    <Limb x1={20} y1={28} x2={12} y2={40} />
    <Limb x1={20} y1={28} x2={34} y2={38} />
  </>
  ),
  triangle: () => (
  <>
    <Head cx={30} cy={14} />
    <Limb x1={28} y1={16} x2={20} y2={32} />
    <Limb x1={24} y1={20} x2={10} y2={38} accent />
    <Limb x1={24} y1={20} x2={36} y2={38} />
    <Limb x1={20} y1={32} x2={18} y2={40} />
    <Limb x1={20} y1={32} x2={24} y2={40} />
  </>
  ),
  boat: () => (
  <>
    <Head cx={30} cy={18} />
    <Limb x1={28} y1={20} x2={18} y2={30} />
    <Limb x1={22} y1={28} x2={14} y2={22} accent />
    <Limb x1={22} y1={28} x2={14} y2={34} accent />
    <Limb x1={24} y1={30} x2={34} y2={34} />
  </>
  ),
  cobra: () => (
  <>
    <Head cx={14} cy={20} />
    <Limb x1={18} y1={22} x2={36} y2={30} />
    <Limb x1={24} y1={26} x2={22} y2={36} />
    <Limb x1={32} y1={28} x2={34} y2={36} />
    <path d="M18 30 Q28 18 36 30" fill="none" stroke={ACCENT} strokeWidth={SW} />
  </>
  ),
  pigeon: () => (
  <>
    <Head cx={16} cy={24} />
    <Limb x1={20} y1={24} x2={32} y2={26} />
    <Limb x1={26} y1={26} x2={24} y2={36} />
    <Limb x1={30} y1={26} x2={38} y2={34} accent />
    <Limb x1={24} y1={36} x2={20} y2={40} />
  </>
  ),
  happy_baby: () => (
  <>
    <Head cx={24} cy={16} />
    <Limb x1={24} y1={19} x2={24} y2={28} />
    <Limb x1={24} y1={22} x2={12} y2={18} accent />
    <Limb x1={24} y1={22} x2={36} y2={18} accent />
    <Limb x1={24} y1={28} x2={20} y2={36} />
    <Limb x1={24} y1={28} x2={28} y2={36} />
  </>
  ),
  curl: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={30} />
    <Limb x1={24} y1={18} x2={16} y2={28} accent />
    <Limb x1={24} y1={18} x2={32} y2={22} />
    <rect x={12} y={26} width={6} height={4} rx={1} fill={ACCENT} opacity="0.85" />
    <Limb x1={24} y1={30} x2={20} y2={40} />
    <Limb x1={24} y1={30} x2={28} y2={40} />
  </>
  ),
  row: () => (
  <>
    <Head cx={20} cy={14} />
    <Limb x1={22} y1={16} x2={28} y2={28} />
    <Limb x1={26} y1={20} x2={34} y2={18} accent />
    <Limb x1={26} y1={20} x2={14} y2={24} />
    <Limb x1={28} y1={28} x2={24} y2={38} />
    <Limb x1={28} y1={28} x2={32} y2={38} />
    <line x1={34} y1={16} x2={38} y2={16} stroke={ACCENT} strokeWidth={SW} />
  </>
  ),
  bent_row: () => (
  <>
    <Head cx={20} cy={14} />
    <Limb x1={22} y1={16} x2={28} y2={28} />
    <Limb x1={26} y1={20} x2={36} y2={16} accent />
    <Limb x1={26} y1={20} x2={14} y2={24} />
    <rect x={34} y={14} width={5} height={4} rx={1} fill={ACCENT} opacity="0.85" />
    <Limb x1={28} y1={28} x2={24} y2={38} />
    <Limb x1={28} y1={28} x2={32} y2={38} />
  </>
  ),
  kettle_swing: () => (
  <>
    <Head cx={24} cy={12} />
    <Limb x1={24} y1={15} x2={24} y2={28} />
    <Limb x1={24} y1={18} x2={14} y2={10} accent />
    <Limb x1={24} y1={18} x2={34} y2={10} accent />
    <ellipse cx={14} cy={10} rx={4} ry={3} fill="none" stroke={ACCENT} strokeWidth={SW} />
    <Limb x1={24} y1={28} x2={20} y2={40} />
    <Limb x1={24} y1={28} x2={28} y2={40} />
  </>
  ),
  jump_rope: () => (
  <>
    <Head cx={24} cy={12} />
    <Limb x1={24} y1={15} x2={24} y2={28} />
    <Limb x1={24} y1={18} x2={18} y2={24} />
    <Limb x1={24} y1={18} x2={30} y2={24} />
    <Limb x1={24} y1={28} x2={20} y2={36} />
    <Limb x1={24} y1={28} x2={28} y2={36} />
    <path d="M12 36 Q24 8 36 36" fill="none" stroke={ACCENT} strokeWidth={1.8} />
  </>
  ),
  overhead_press: () => (
  <>
    <Head cx={24} cy={14} />
    <Limb x1={24} y1={17} x2={24} y2={30} />
    <Limb x1={24} y1={20} x2={16} y2={8} accent />
    <Limb x1={24} y1={20} x2={32} y2={8} accent />
    <rect x={14} y={6} width={20} height={3} rx={1} fill={ACCENT} opacity="0.85" />
    <Limb x1={24} y1={30} x2={20} y2={40} />
    <Limb x1={24} y1={30} x2={28} y2={40} />
  </>
  ),
  dumbbell_squat: () => (
  <>
    <Head cx={24} cy={11} />
    <Limb x1={24} y1={14} x2={24} y2={26} />
    <Limb x1={24} y1={18} x2={12} y2={20} />
    <Limb x1={24} y1={18} x2={36} y2={20} />
    <rect x={8} y={18} width={5} height={4} rx={1} fill={ACCENT} opacity="0.85" />
    <rect x={35} y={18} width={5} height={4} rx={1} fill={ACCENT} opacity="0.85" />
    <Limb x1={24} y1={26} x2={18} y2={38} />
    <Limb x1={24} y1={26} x2={30} y2={38} />
  </>
  ),
  band_squat: () => (
  <>
    <Head cx={24} cy={11} />
    <Limb x1={24} y1={14} x2={24} y2={26} />
    <path d="M10 20 Q24 14 38 20" fill="none" stroke={ACCENT} strokeWidth={1.8} />
    <Limb x1={24} y1={18} x2={14} y2={22} />
    <Limb x1={24} y1={18} x2={34} y2={22} />
    <Limb x1={24} y1={26} x2={18} y2={38} />
    <Limb x1={24} y1={26} x2={30} y2={38} />
  </>
  ),
  lat_raise: () => (
  <>
    <Head cx={24} cy={12} />
    <Limb x1={24} y1={15} x2={24} y2={32} />
    <Limb x1={24} y1={18} x2={12} y2={14} accent />
    <Limb x1={24} y1={18} x2={36} y2={14} accent />
    <Limb x1={24} y1={32} x2={20} y2={40} />
    <Limb x1={24} y1={32} x2={28} y2={40} />
  </>
  ),
  chest_press: () => (
  <>
    <Head cx={24} cy={12} />
    <Limb x1={24} y1={15} x2={24} y2={30} />
    <Limb x1={24} y1={20} x2={12} y2={22} accent />
    <Limb x1={24} y1={20} x2={36} y2={22} accent />
    <line x1={10} y1={22} x2={6} y2={22} stroke={ACCENT} strokeWidth={SW} />
    <line x1={38} y1={22} x2={42} y2={22} stroke={ACCENT} strokeWidth={SW} />
    <Limb x1={24} y1={30} x2={20} y2={40} />
    <Limb x1={24} y1={30} x2={28} y2={40} />
  </>
  ),
  kettle_squat: () => (
  <>
    <Head cx={24} cy={11} />
    <Limb x1={24} y1={14} x2={24} y2={26} />
    <Limb x1={24} y1={18} x2={16} y2={22} />
    <Limb x1={24} y1={18} x2={32} y2={22} />
    <ellipse cx={24} cy={8} rx={5} ry={3} fill="none" stroke={ACCENT} strokeWidth={SW} />
    <Limb x1={24} y1={26} x2={18} y2={38} />
    <Limb x1={24} y1={26} x2={30} y2={38} />
  </>
  ),
  grip: () => (
  <>
    <circle cx={24} cy={24} r={12} fill="none" stroke={STROKE} strokeWidth={SW} />
    <path d="M20 20 L20 28 M24 18 L24 30 M28 20 L28 28" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
  </>
  ),
  foam_roll: () => (
  <>
    <ellipse cx={24} cy={30} rx={14} ry={5} fill="none" stroke={STROKE} strokeWidth={SW} />
    <Head cx={20} cy={22} />
    <Limb x1={22} y1={24} x2={30} y2={26} />
    <Limb x1={26} y1={26} x2={24} y2={34} />
    <Limb x1={28} y1={26} x2={32} y2={34} />
  </>
  ),
  swim_freestyle: () => (
  <>
    <path d="M6 30 Q14 26 22 28 T38 30" fill="none" stroke={ACCENT} strokeWidth={1.6} opacity="0.55" />
    <Head cx={12} cy={26} />
    <line x1={16} y1={26} x2={36} y2={26} stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M20 26 L14 18" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M26 26 L32 16" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M30 26 L38 22" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M32 26 L36 32" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M22 26 L18 34" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M26 26 L30 34" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
  </>
  ),
  swim_breaststroke: () => (
  <>
    <path d="M6 30 Q18 24 30 30 T42 30" fill="none" stroke={ACCENT} strokeWidth={1.6} opacity="0.55" />
    <Head cx={12} cy={26} />
    <line x1={16} y1={26} x2={36} y2={26} stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M22 26 L16 20" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M26 26 L32 20" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M20 26 L14 32" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M24 26 L18 34" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M28 26 L22 34" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M32 26 L26 34" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
  </>
  ),
  swim_backstroke: () => (
  <>
    <path d="M6 28 Q18 32 30 28 T42 28" fill="none" stroke={ACCENT} strokeWidth={1.6} opacity="0.55" />
    <Head cx={36} cy={24} />
    <line x1={14} y1={26} x2={32} y2={26} stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M18 26 L12 18" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M24 26 L18 14" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M28 26 L34 16" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M32 26 L38 34" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
  </>
  ),
  swim_butterfly: () => (
  <>
    <path d="M6 30 Q14 24 24 30 T40 30" fill="none" stroke={ACCENT} strokeWidth={1.6} opacity="0.55" />
    <Head cx={12} cy={28} />
    <line x1={16} y1={28} x2={34} y2={28} stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M20 28 L14 12" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M26 28 L32 12" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M22 28 L16 36" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M28 28 L34 36" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
  </>
  ),
  swim_medley: () => (
  <>
    <path d="M6 30 Q20 22 34 30" fill="none" stroke={ACCENT} strokeWidth={1.6} opacity="0.55" />
    <Head cx={12} cy={25} />
    <line x1={16} y1={25} x2={36} y2={27} stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M20 26 L14 16" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M28 27 L34 18" stroke={ACCENT} strokeWidth={SW} strokeLinecap="round" />
    <path d="M22 27 L18 34" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
    <path d="M30 27 L34 34" stroke={STROKE} strokeWidth={SW} strokeLinecap="round" />
  </>
  ),
  run: () => (
  <>
    <Head cx={26} cy={12} />
    <Limb x1={24} y1={14} x2={20} y2={26} />
    <Limb x1={22} y1={18} x2={14} y2={14} accent />
    <Limb x1={22} y1={18} x2={28} y2={20} />
    <Limb x1={20} y1={26} x2={14} y2={38} />
    <Limb x1={20} y1={26} x2={28} y2={34} accent />
  </>
  ),
  run_sprint: () => (
  <>
    <Head cx={28} cy={10} />
    <Limb x1={26} y1={12} x2={18} y2={24} />
    <Limb x1={22} y1={16} x2={12} y2={10} accent />
    <Limb x1={22} y1={16} x2={30} y2={14} />
    <Limb x1={18} y1={24} x2={10} y2={36} accent />
    <Limb x1={18} y1={24} x2={26} y2={32} />
  </>
  ),
  walk: () => (
  <>
    <Head cx={24} cy={10} />
    <Limb x1={24} y1={13} x2={24} y2={28} />
    <Limb x1={24} y1={18} x2={18} y2={24} />
    <Limb x1={24} y1={18} x2={30} y2={24} />
    <Limb x1={24} y1={28} x2={20} y2={40} />
    <Limb x1={24} y1={28} x2={28} y2={38} />
  </>
  ),
  cycle: () => (
  <>
    <Head cx={28} cy={12} />
    <Limb x1={26} y1={14} x2={22} y2={26} />
    <Limb x1={24} y1={18} x2={16} y2={22} />
    <circle cx={18} cy={34} r={7} fill="none" stroke={STROKE} strokeWidth={SW} />
    <circle cx={32} cy={34} r={7} fill="none" stroke={STROKE} strokeWidth={SW} />
    <Limb x1={22} y1={26} x2={18} y2={34} />
    <Limb x1={22} y1={26} x2={30} y2={34} />
  </>
  ),
  stairs: () => (
  <>
    <Head cx={22} cy={10} />
    <Limb x1={22} y1={13} x2={22} y2={26} />
    <Limb x1={22} y1={18} x2={16} y2={22} />
    <Limb x1={22} y1={18} x2={28} y2={22} />
    <Limb x1={22} y1={26} x2={18} y2={34} accent />
    <path d="M30 38 L30 30 L38 30 L38 22" fill="none" stroke={STROKE} strokeWidth={SW} />
  </>
  ),
  sport: () => (
  <>
    <Head cx={24} cy={12} />
    <Limb x1={24} y1={15} x2={24} y2={30} />
    <Limb x1={24} y1={20} x2={36} y2={14} accent />
    <Limb x1={24} y1={20} x2={14} y2={24} />
    <Limb x1={24} y1={30} x2={20} y2={40} />
    <Limb x1={24} y1={30} x2={28} y2={40} />
    <circle cx={38} cy={10} r={3} fill="none" stroke={ACCENT} strokeWidth={1.8} />
  </>
  ),
}

export function WorkoutPoseIcon({ pose = 'squat', className = '' }) {
  const key = pose === 'swim' ? 'swim_freestyle' : pose
  const render = POSE_RENDERERS[key] || POSE_RENDERERS.squat
  return <PoseSvg className={className}>{render()}</PoseSvg>
}
