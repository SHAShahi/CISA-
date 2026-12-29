# Five interactive worlds for learning CISA

One interactive site for each domain of the CISA exam. Open `index.html`, or visit the live site.

| Folder | Domain | Site |
|---|---|---|
| `domain-1` | Auditing process | The Florence audit |
| `domain-2` | Governance and management of IT | The full material |
| `domain-3` | Acquisition, development and implementation | Build the Vasa |
| `domain-4` | Operations and business resilience | Inside the data center |
| `domain-5` | Protection of information assets | The walls of Constantinople |

## How it works

Plain HTML, CSS and JavaScript, with no build step. The simulations are in each `sim.js`, the notes in `text.js` and the 3D scenes in `world.js`. The 3D uses [three.js](https://threejs.org) (MIT license, in `lib`). The Domain 4 rooms were path-traced in Blender.

Built with Claude. Not affiliated with or endorsed by ISACA. CISA is a registered trademark of ISACA.
