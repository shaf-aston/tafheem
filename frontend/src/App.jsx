import { Activity, useCallback, useEffect, useRef, useState } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'

import { DOCK, FIXED, GROUPS, HOME, LISTED, TABS, accentOf } from './lib/nav/tabs'
import { queryClient } from './lib/api/queryClient'
import { firstThese, idle, inTurn } from './lib/api/warm'
import { useHealth } from './lib/api/useHealth'
import { moodFrom } from './lib/shell/mood'
import { TOOLS } from './lib/nav/tools'
import { replay } from './lib/motion/replay'
import { setHeaderHeight } from './lib/shell/headerHeight'
import { useTabNavigation } from './lib/nav/useTabNavigation'
import { useTools } from './lib/nav/useTools'
import { ask } from './lib/shell/ask'
import { PHONE } from './lib/hooks/useMedia'
import seo from './config/seo.json'

import Backdrop from './components/shell/Backdrop'
import BackendBanner from './components/shell/BackendBanner'
import TabPane from './components/shell/TabPane'
import CursorLight from './components/shell/CursorLight'
import CommandBar from './components/shell/CommandBar'
import Mascot from './components/ui/display/Mascot'
import ProfileButton from './components/profile/ProfileButton'
import ProfileDialog from './components/profile/ProfileDialog'
import AskSheet from './components/shell/AskSheet'
import SettingsPanel from './components/shell/SettingsPanel'
import TabStrip from './components/shell/TabStrip'
import BottomNav from './components/shell/BottomNav'
import InstallBanner from './components/shell/InstallBanner'
import InstallButton from './components/shell/InstallButton'
import SectionsMenu from './components/shell/SectionsMenu'
import ArabicText from './components/ui/text/ArabicText'
import FooterNote from './components/shell/FooterNote'

// Logs how long each tab's opening data took, `[open] hadith 212ms`; 0ms = already cached.
// The tab's code comes too (lib/nav/tabs.js `panel`); a failed fetch is tried again on opening.
const openTab = (id) => {
  const tab = TABS.find((t) => t.id === id)
  const code = tab?.Component.preload?.().catch(() => {})
  const open = tab?.open
  if (!open) return code
  const at = performance.now()
  const data = Promise.resolve(open(queryClient)).then(() => console.debug(`[open] ${id} ${Math.round(performance.now() - at)}ms`))
  return Promise.all([code, data])
}

function AppContent() {
  const { activeTab, alive, handoffs, switchTab, said, round, strip, moveInStrip, pinned, dock, placeInDock } = useTabNavigation()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [sectionsOpen, setSectionsOpen] = useState(false)
  // The phone bar's Ask and Me: each a sheet, mounted only while open.
  const [sheet, setSheet] = useState(null)
  const tools = useTools(TOOLS, switchTab)
  const { status } = useHealth()
  const accent = accentOf(activeTab)
  // The browser tab and its history name the tab you are on, not one name for all of them.
  useEffect(() => {
    const tab = TABS.find((t) => t.id === activeTab)
    document.title = !tab || tab.id === HOME ? seo.name : `${tab.label} · ${seo.name}`
  }, [activeTab])

  // Every tab's opening data, fetched once the page is idle, one tab at a time
  // so a tab pressed meanwhile is not queued behind all the others (lib/api/warm).
  // The bar's tabs go first: on a slow phone the queue takes seconds, and a tab
  // that has to wait its turn opened in ~430ms where one fetched ahead took ~160ms.
  const openingDock = useRef(dock)
  // The tab the page opened on fetches its data now, beside its code, not after it.
  const firstTab = useRef(activeTab)
  useEffect(() => { openTab(firstTab.current) }, [])
  useEffect(() => {
    const order = firstThese(TABS.map((t) => t.id), openingDock.current)
    idle(() => inTurn(order.map((id) => () => openTab(id))))
  }, [])

  // The header is pinned, so anything else pinned sits under it: its height is
  // published as --app-header-h (lib/shell/headerHeight), kept true as it wraps on a narrow screen.
  const pinHeader = useCallback((node) => {
    if (!node) return
    new ResizeObserver(() => setHeaderHeight(node.offsetHeight)).observe(node)
  }, [])

  return (
    <div className="min-h-screen bottom-nav-room" style={{ '--c': accent }}>
      {/* First child, so it paints under everything: its layer is below the page. */}
      <Backdrop />
      {/* First stop for a keyboard: past the header's controls to the panel. */}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[var(--layer-tip)] focus:px-3 focus:py-2 focus:rounded-[var(--radius-sm)] focus:bg-[var(--surface)] type-ui">
        Skip to content
      </a>
      <header ref={pinHeader} className="app-header sticky top-0 z-[var(--layer-header)]">
        <div className="shell py-1 flex items-center justify-between gap-3">
          {/* The name used to be printed here in two lines that said what every
              tab below already says. The pen is the name now, and clicking it
              asks: the cursor goes to the command line, or on a phone the Ask
              sheet opens. One way to every tab is the strip and All sections;
              the pen is the way to anything typed. The heading itself stays
              for a screen reader, which has no picture to read. */}
          <h1 className="sr-only">Tafheem: Nahw and Sarf, Arabic grammar word by word, with the reason</h1>
          <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => (matchMedia(PHONE).matches ? setSheet('ask') : ask())}
            title="Search or ask (Ctrl K)"
            aria-label="Search or ask"
            className="icon-button pen-badge"
          >
            {/* The pen says what the app is doing: waiting, working, or unable to
                reach the backend. It reads the health check, holds no state. */}
            <Mascot
              mood={moodFrom({
                offline: status === 'error',
                busy: status === 'checking',
                ...round,
              })}
            />
          </button>
          {/* Tools from lib/nav/tools.js. */}
          {TOOLS.map(tools.now).map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={tools.run[tool.id]}
              title={tool.label}
              aria-label={tool.aria}
              aria-current={tool.tab && tool.tab === activeTab ? 'page' : undefined}
              className={`icon-button${tool.phone === 'more' ? ' phone-hide' : ''}`}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {tool.paths.map((d) => <path key={d} d={d} />)}
              </svg>
            </button>
          ))}
          <span className="sr-only" aria-live="polite">{tools.said}</span>
          </div>

          {/* Sits midway between the tools and the search, matching the colophon at the foot. */}
          <ArabicText as="p" className="phone-hide whitespace-nowrap gold-sheen" onPointerEnter={(e) => replay(e.currentTarget)}>فَفِرُّوا إِلَى اللَّهِ</ArabicText>

          <div className="flex items-center gap-2 min-w-0">
            {/* Home has the command line and the tabs on a phone; the header keeps pen, profile, gear. */}
            <div className="phone-hide min-w-0"><CommandBar tabs={LISTED} colorOf={accentOf} onGo={switchTab} /></div>
            {/* A phone reaches it from the bar's Me. */}
            <span className="phone-hide"><ProfileButton /></span>
            <InstallButton />
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Settings"
              aria-label="Settings"
              className="icon-button"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6 1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.14.35.4.64.73.82H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Phones get the tabs at the bottom instead (BottomNav). */}
        <div className="shell hidden sm:block">
          <TabStrip tabs={strip} fixed={FIXED.length} onMove={moveInStrip} active={activeTab} colorOf={accentOf} onSelect={switchTab} onAll={() => setSectionsOpen(true)} onHover={openTab} hint={activeTab === HOME} />
        </div>
      </header>

      <InstallBanner />

      {!TABS.find((tab) => tab.id === activeTab)?.ownsHealth && <BackendBanner status={status} />}

      {/* The tabpanel role sits on the inner element, not on <main>: overriding
          main's own role would leave the page with no main landmark to skip to. */}
      <main id="main" tabIndex={-1} className="shell pt-4 pb-8 sm:pt-5 glass pane-fill rounded-[var(--radius-lg)] focus:outline-none">
        <div role="tabpanel" id="tabpanel" aria-labelledby={`tab-${activeTab}`}>
          {/* The last few tabs stay alive, hidden (React's Activity): a switch
              back shows the panel as it was, with no fetch, no fade and no
              cards rising again (TabPane). A switch used to tear the panel down
              and build it again, blank until its code and data came and then
              animated in. A word arriving on a tab is NOT a new panel: the
              panels follow the word themselves; see each one's "a word
              arriving" block. In TABS order, so a switch never moves a panel
              in the page and loses its scroll. */}
          {TABS.filter((tab) => alive.includes(tab.id)).map((tab) => (
            <Activity key={tab.id} mode={tab.id === activeTab ? 'visible' : 'hidden'}>
              <TabPane
                tab={tab}
                handoff={handoffs[tab.id]}
                accent={accentOf(tab.id)}
                onGo={switchTab}
                onVisit={said[tab.id].onVisit}
                onProgress={said[tab.id].onProgress}
              />
            </Activity>
          ))}
        </div>
      </main>

      {/* No list of sources at the foot any more: each answer carries its own
          badge, beside the claim it backs, and the whole list is in Settings.
          The same thirteen names under every tab only repeated them. */}
      <footer className="app-footer mt-16 py-8">
        {/* The colophon, only as wide as its words, so the backdrop still shows around it. */}
        <div className="glass rounded-[var(--radius-lg)] w-fit mx-auto px-8 py-4">
          <ArabicText as="p">وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ</ArabicText>
        </div>
        <FooterNote where={activeTab} accent={accent} />
      </footer>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} onGo={switchTab} />
      <SectionsMenu
        open={sectionsOpen}
        onClose={() => setSectionsOpen(false)}
        pinned={pinned}
        onPin={(id) => moveInStrip(id, pinned.includes(id) ? null : pinned.length)}
        onHover={openTab}
        groups={GROUPS}
        tabs={LISTED}
        colorOf={accentOf}
        onGo={switchTab}
        here={activeTab}
        dock={dock}
        onDock={placeInDock}
        size={DOCK.length}
      >
        {/* The tools phones hide from the top bar, kept one tap inside More. */}
        <section className="sm:hidden space-y-2">
          <h3 className="type-small text-[var(--text-faint)]">Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            {TOOLS.filter((tool) => tool.phone).map(tools.now).map((tool) => (
              <button
                key={tool.id}
                type="button"
                aria-current={tool.tab && tool.tab === activeTab ? 'page' : undefined}
                aria-describedby={tool.hint ? `${tool.id}-hint` : undefined}
                onClick={() => { if (!tools.staysOpen(tool)) setSectionsOpen(false); tools.run[tool.id]() }}
                className="tap min-h-11 rounded-[var(--radius-sm)] border border-[var(--border)] type-body font-medium"
              >
                {tool.label}
              </button>
            ))}
          </div>
          {TOOLS.filter((tool) => tool.phone && tool.hint).map((tool) => (
            <p key={tool.id} id={`${tool.id}-hint`} className="type-small text-[var(--text-faint)]">{tool.hint}</p>
          ))}
        </section>
      </SectionsMenu>
      <BottomNav tabs={LISTED} dock={dock} active={activeTab} colorOf={accentOf} onSelect={switchTab} onAll={() => setSectionsOpen(true)}
        onAsk={() => setSheet('ask')} onMe={() => setSheet('me')} onHover={openTab} />
      {sheet === 'ask' && <AskSheet tabs={LISTED} colorOf={accentOf} onGo={switchTab} onClose={() => setSheet(null)} />}
      {sheet === 'me' && <ProfileDialog onClose={() => setSheet(null)} />}
      {/* Drawn last so it sits over the page, and once for the whole app. */}
      <CursorLight />
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  )
}
