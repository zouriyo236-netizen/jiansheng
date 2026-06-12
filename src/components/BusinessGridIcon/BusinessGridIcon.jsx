import { View } from '@tarojs/components'

const DEFAULT_SIZE = 28

function createShell(size = DEFAULT_SIZE) {
  return {
    width: `${size}PX`,
    height: `${size}PX`,
    borderRadius: `${Math.round((size * 8) / DEFAULT_SIZE)}PX`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  }
}

const SHELL = createShell()
const INNER = { backgroundColor: '#FFFFFF' }

function WaterIcon({ size = DEFAULT_SIZE }) {
  const shell = createShell(size)
  return (
    <View style={{ ...shell, background: 'linear-gradient(135deg, #2F80ED 0%, #56CCF2 100%)' }}>
      <View
        style={{
          ...INNER,
          width: '8PX',
          height: '12PX',
          borderBottomLeftRadius: '4PX',
          borderBottomRightRadius: '4PX',
        }}
      />
    </View>
  )
}

function WeightIcon({ size = DEFAULT_SIZE }) {
  const shell = createShell(size)
  return (
    <View style={{ ...shell, background: 'linear-gradient(135deg, #00F5A0 0%, #00D9F6 100%)' }}>
      <View style={{ ...INNER, width: '12PX', height: '12PX', borderRadius: '3PX' }} />
    </View>
  )
}

function CalorieIcon({ size = DEFAULT_SIZE }) {
  const shell = createShell(size)
  return (
    <View style={{ ...shell, background: 'linear-gradient(135deg, #FF8C00 0%, #FF4500 100%)' }}>
      <View
        style={{
          ...INNER,
          width: '10PX',
          height: '10PX',
          borderRadius: '2PX',
          transform: 'rotate(15deg)',
        }}
      />
    </View>
  )
}

function SleepIcon({ size = DEFAULT_SIZE }) {
  const shell = createShell(size)
  return (
    <View style={{ ...shell, background: 'linear-gradient(135deg, #3F51B5 0%, #03A9F4 100%)' }}>
      <View style={{ ...INNER, width: '10PX', height: '10PX', borderRadius: '5PX' }} />
    </View>
  )
}

function CycleIcon({ size = DEFAULT_SIZE }) {
  const shell = createShell(size)
  return (
    <View style={{ ...shell, background: 'linear-gradient(135deg, #FF00CC 0%, #FF75B3 100%)' }}>
      <View style={{ ...INNER, width: '6PX', height: '12PX', borderRadius: '1PX' }} />
    </View>
  )
}

function FitnessIcon({ size = DEFAULT_SIZE }) {
  const shell = createShell(size)
  return (
    <View style={{ ...shell, background: 'linear-gradient(135deg, #7B00FF 0%, #00F0FF 100%)' }}>
      <View style={{ ...INNER, width: '12PX', height: '7PX', borderRadius: '2PX' }} />
    </View>
  )
}

function SunIcon({ size = DEFAULT_SIZE }) {
  const shell = createShell(size)
  return (
    <View style={{ ...shell, background: 'linear-gradient(135deg, #FF5E36 0%, #FFAE33 100%)' }}>
      <View style={{ ...INNER, width: '10PX', height: '10PX', borderRadius: '5PX' }} />
    </View>
  )
}

function MoodIcon({ size = DEFAULT_SIZE }) {
  const shell = createShell(size)
  return (
    <View style={{ ...shell, background: 'linear-gradient(135deg, #FF007F 0%, #FF75B3 100%)' }}>
      <View style={{ ...INNER, width: '8PX', height: '8PX', borderRadius: '4PX' }} />
    </View>
  )
}

function Spo2Icon({ size = DEFAULT_SIZE }) {
  const shell = createShell(size)
  return (
    <View style={{ ...shell, background: 'linear-gradient(135deg, #00F5A0 0%, #00D9F6 100%)' }}>
      <View style={{ ...INNER, width: '6PX', height: '10PX', borderRadius: '3PX' }} />
    </View>
  )
}

function LockIcon() {
  return (
    <View
      style={{
        ...SHELL,
        width: '24PX',
        height: '24PX',
        borderRadius: '6PX',
        background: 'linear-gradient(135deg, #FF00CC 0%, #333399 100%)',
      }}
    >
      <View style={{ ...INNER, width: '8PX', height: '8PX', borderRadius: '2PX' }} />
    </View>
  )
}

const ICON_MAP = {
  water: WaterIcon,
  weight: WeightIcon,
  calorie: CalorieIcon,
  sleep: SleepIcon,
  cycle: CycleIcon,
  fitness: FitnessIcon,
  sun: SunIcon,
  mood: MoodIcon,
  spo2: Spo2Icon,
  lock: LockIcon,
}

export function BusinessGridIcon({ variant = 'water', className = '', size = DEFAULT_SIZE }) {
  const Icon = ICON_MAP[variant] || WaterIcon
  return (
    <View className={className}>
      <Icon size={size} />
    </View>
  )
}
