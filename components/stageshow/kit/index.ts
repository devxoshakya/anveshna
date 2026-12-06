// Components import their own CSS, so no separate style import is required.
// This barrel exposes only the pieces the landing stages actually use.

// The stage: canvas, script, cursor, measuring and playback
export { Stage } from './stage'
export type { LookTokens } from './stage'
export type { Act } from './act'

// Frames
export { Window, Text } from './window'

// Small parts
export { Avatar } from './parts/Avatar'
export { Row } from './parts/Row'
export { Kbd } from './parts/Kbd'

// Controls
export { Field } from './controls/Field'
export { Badge } from './controls/Badge'
export { Button } from './controls/Button'

// Motion
export { Collapse } from './motion/Collapse'
export { Stream } from './motion/Stream'
