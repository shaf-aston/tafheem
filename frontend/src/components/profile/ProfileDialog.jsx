/**
 * The profile sheet (ProfileSheet.jsx), fetched the first time it opens.
 *
 * It only shows on a tap, but imported directly it put the whole profile area
 * (sign-up, circles, ranking, progress views) into every tab's first load.
 */
import { Suspense } from 'react'

import { panel } from '../../lib/nav/panel'

const Sheet = panel(() => import('./ProfileSheet'))

export default function ProfileDialog(props) {
  return <Suspense fallback={null}><Sheet {...props} /></Suspense>
}
