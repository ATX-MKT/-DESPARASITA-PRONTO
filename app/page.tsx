import funnelRaw from '@/data/funnel.json'
import FunnelPlayer, { type FunnelData } from '@/components/FunnelPlayer'

const funnelData = funnelRaw as FunnelData

export default function Page() {
  return <FunnelPlayer funnel={funnelData} />
}
