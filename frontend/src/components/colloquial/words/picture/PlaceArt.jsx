/**
 * The drawings of places behind WordPicture's spots, beside the body, the everyday scenes and
 * the things (BodyArt, SceneArt, ThingArt): a masjid, a market stall, a kitchen, a farm, a
 * landscape, a beach, an airport, a classroom, a street, a hospital room and a tool wall. Plain
 * shapes in theme colours so they read in light and dark. The spots' places are
 * lib/colloquial/sceneBoards.js, drawn to the same viewBox; move a part there and move its spot here.
 */
import faith from './place/FaithArt'
import farm from './place/FarmArt'
import market from './place/MarketArt'
import nature from './place/NatureArt'
import room from './place/RoomArt'
import shop from './place/ShopArt'
import town from './place/TownArt'
import work from './place/WorkArt'
import zoo from './place/ZooArt'

const ART = { ...faith, ...farm, ...market, ...nature, ...room, ...shop, ...town, ...work, ...zoo }

// Nothing for a board it does not draw.
export default function PlaceArt({ art }) {
  const Art = ART[art]
  return Art ? <Art /> : null
}
