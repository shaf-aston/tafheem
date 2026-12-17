/**
 * Log in, sign up, or see your profile. Usernames only, no password: the line
 * under the box says so. A first sign-up on a device may take the guest answers
 * given so far, so nothing answered is lost. The server decides what a username
 * is; a refusal (taken, no such username) shows its reason under the box.
 */
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { smartError } from '../../lib/apiError'
import { getProfile, logInAs } from '../../lib/profile'
import { fetchAccountNames, logIn, signUp } from '../../lib/progress'
import { copyGuestShelf, pullShelf } from '../../lib/shelf'

import BottomSheet from '../ui/BottomSheet'
import CloseButton from '../ui/CloseButton'
import PrimaryButton from '../ui/PrimaryButton'
import ProfileView from './ProfileView'
import SearchBox from '../ui/SearchBox'
import Segmented from '../ui/Segmented'
import SmallButton from '../ui/SmallButton'
import Toggle from '../ui/Toggle'

const MODES = [{ id: 'login', label: 'Log in' }, { id: 'signup', label: 'Sign up' }]

export default function ProfileDialog({ onClose }) {
  const name = getProfile()
  // Not "Log in or sign up": the switch right under the title says that.
  const title = name ?? 'Your account'

  return (
    <BottomSheet label={title} onClose={onClose} className="p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 dir="auto" className="type-head text-lg font-bold text-[var(--text)] truncate">{title}</h2>
        <CloseButton onClick={onClose} />
      </div>
      {name ? <ProfileView name={name} /> : <SignIn />}
    </BottomSheet>
  )
}

function SignIn() {
  const [mode, setMode] = useState('login')
  const [typed, setTyped] = useState('')
  const [keep, setKeep] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const signingUp = mode === 'signup'

  // Beta only: the server stops answering once beta_list_accounts is off, and the list goes.
  const names = useQuery({ queryKey: ['account-names'], queryFn: fetchAccountNames, retry: false })

  const go = async (chosen = typed) => {
    setBusy(true)
    try {
      const { name } = await (signingUp ? signUp(chosen, keep) : logIn(chosen))
      // A new name starts from the guest's shelf only if it kept the guest's answers.
      await (signingUp ? (keep ? copyGuestShelf(name) : null) : pullShelf(name))
      logInAs(name)
    } catch (refused) {
      setError(smartError(refused, 'Could not reach the server. Try again.'))
      setBusy(false)
    }
  }

  return (
    <>
      <Segmented fill label="Log in or sign up" options={MODES} value={mode} accent="var(--primary)"
        onChange={(next) => { setMode(next); setError('') }} />
      <SearchBox
        id="profile-name"
        label="Username"
        placeholder="e.g. amina"
        value={typed}
        onChange={(value) => { setTyped(value); setError('') }}
        onSubmit={() => go()}
        onClear={() => setTyped('')}
        busy={busy}
      />
      {error && <p role="alert" className="type-small text-[var(--danger)]">{error}</p>}
      <p className="type-small text-[var(--text-faint)]">
        No password: anyone who knows your username can open your progress.
      </p>
      {signingUp && (
        <Toggle checked={keep} onChange={setKeep}>Move answers given on this device to my new account</Toggle>
      )}
      <PrimaryButton onClick={() => go()} loading={busy} disabled={busy || !typed.trim()}>
        {signingUp ? 'Sign up' : 'Log in'}
      </PrimaryButton>
      {!signingUp && names.data?.length > 0 && (
        <div className="space-y-2">
          <p className="type-small text-[var(--text-faint)]">Beta: tap a username to log in as it.</p>
          <div className="flex flex-wrap gap-2">
            {names.data.map((one) => (
              <SmallButton key={one} dir="auto" disabled={busy} onClick={() => go(one)}
                className="text-[var(--text-dim)]">
                {one}
              </SmallButton>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
