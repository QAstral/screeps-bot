const _room = require("../room")

export function tick(): void {
    for (const name in Game.rooms) {
        const r = Game.rooms[name]
        if (r.controller?.my) {
            _room.tick(r)
        }
    }
}
