/**
 * Front door of the Item page doll (docs/blueprint.md, Module map). A
 * neighbour imports from here only, never from parts/.
 *
 * ItemPage draws one Item: a surah today, a hadith book or a Grow world
 * later. Each tab builds its items in the one shape below and hands them
 * here; no tab draws its own version of this page.
 *
 *   Item = {
 *     id: 'quran/1',                       '<tab>/<key>'
 *     title: { en, ar },
 *     facts: [{ label, value }],           short numbers under the title
 *     start: { label, open },              the one main action
 *     gets: [{ id, label, say, open }],    what the item opens into
 *     parts: { label, list: [{ id, label, name, done, open }] },  name: what a screen reader says
 *     next: [{ id, title: { en, ar }, say, open }],
 *   }
 *
 * `open` is whatever the tab wants back: ItemPage never reads it, it hands it
 * to the tab's onOpen. So the page knows nothing of URLs or of any one tab.
 */
export { default as ItemPage } from './parts/ItemPage'
