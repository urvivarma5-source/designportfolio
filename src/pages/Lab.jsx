import ClaySheet from '../components/ClaySheet'
import Field from '../components/Field'
import ObjectSheet from '../components/ObjectSheet'
import Room from '../components/Room'
import Scatter from '../components/Scatter'
import Shelf from '../components/Shelf'

// The landing-page directions, each on its own route so they can be compared
// without any of them taking over the home page. None of this ships; delete
// the routes in App.jsx and this file once one of them wins.
//
//   /lab/scatter   objects loose on white, after aryabhushan.com
//   /lab/shelf     one long bench you scroll sideways, after the zine shelf
//   /lab/room      the four floating shelves, which is what Home renders
//   /lab/objects   a contact sheet of the 3D object set, for working on it
//   /lab/field     the voxel objects around the name, which is the live direction
//   /lab/clay      the parked smooth-solid models, for comparison only
//
// See DESIGN.md §12.
const VIEWS = { scatter: Scatter, shelf: Shelf, room: Room, objects: ObjectSheet, field: Field, clay: ClaySheet }

export default function Lab({ view }) {
  const View = VIEWS[view]
  return <View />
}
