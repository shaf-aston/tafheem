/**
 * The logged-in profile: who, since when, how far along, the streak and each
 * module's record, your circles, and where that puts you among everyone else.
 * Words learnt is the ranking's measure because it is the one figure that
 * cannot be bought by answering a lot.
 */
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { logOut } from '../../lib/profile'
import { deleteAccount, fetchLeaderboard, setPublic } from '../../lib/progress'
import { forgetShelf } from '../../lib/shelf'
import { useProgressFacts } from '../../lib/useProgressFacts'
import { count, shortDay } from '../../lib/words'

import CirclesView from './CirclesView'
import ModuleRows from './ModuleRows'
import Ranking from './Ranking'
import XpCard from './XpCard'
import ErrorAlert from '../ui/ErrorAlert'
import SmallButton from '../ui/SmallButton'
import StatStrip from '../ui/StatStrip'
import Toggle from '../ui/Toggle'

export default function ProfileView({ name }) {
  const { module, account, overview, stats, learnt, covered, rewards } = useProgressFacts(name)

  return (
    <div className="space-y-4">
      {account.isError && (
        <ErrorAlert inline title="Could not load your profile." onRetry={() => account.refetch()} />
      )}
      <XpCard rewards={rewards} />
      <StatStrip items={[
        { label: 'Streak', value: overview.data && count(overview.data.streak, 'day') },
        { label: 'Answers', value: account.data?.answers },
        { label: 'Words learnt', value: stats.data && learnt.length },
        { label: 'Of the Qur’an', value: covered },
        { label: 'Joined', value: account.data && shortDay(account.data.joined) },
      ]} />
      <ModuleRows overview={overview} />
      <CirclesView name={name} module={module} />
      <Global name={name} module={module} account={account} />
      <Leave />
    </div>
  )
}

/** The global ranking, with the switch that takes you out of it (you still see your own row). */
function Global({ name, module, account }) {
  const client = useQueryClient()
  const board = useQuery({ queryKey: ['leaderboard', module], queryFn: () => fetchLeaderboard(module) })
  const toggle = async (shown) => {
    client.setQueryData(['account', name], await setPublic(shown))
    await client.invalidateQueries({ queryKey: ['leaderboard'] })
  }
  return (
    <Ranking board={board} name={name} title="Global ranking: words learnt">
      <Toggle checked={account.data?.public ?? true} disabled={!account.data} onChange={toggle}>
        Show me in the global ranking
      </Toggle>
    </Ranking>
  )
}

/** Log out, or delete the account: the second asks twice, since it cannot be undone. */
function Leave() {
  const [asking, setAsking] = useState(false)
  const [failed, setFailed] = useState(false)

  const remove = async () => {
    try {
      await deleteAccount()
    } catch {
      setFailed(true)
      return
    }
    forgetShelf()
    logOut()
  }

  return (
    <div className="pt-2 border-t border-[var(--border)] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => (asking ? remove() : setAsking(true))}
          className={`press type-small text-[var(--danger)] ${asking ? 'font-bold' : ''}`}>
          {asking ? 'Sure? Delete it all' : 'Delete account'}
        </button>
        <SmallButton onClick={logOut}>Log out</SmallButton>
      </div>
      {asking && (
        <p aria-live="polite" className="type-small text-[var(--text-faint)]">
          {failed ? 'Could not delete. Try again.' : 'Deletes your username, every answer you gave and your saved settings.'}
        </p>
      )}
    </div>
  )
}
