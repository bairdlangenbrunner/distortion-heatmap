import { descriptions } from '../lib/descriptions'

export default function InfoBar({ projection, distortionType }) {
  const text = descriptions[projection]?.[distortionType] || ''
  return <div id="info-bar">{text}</div>
}
