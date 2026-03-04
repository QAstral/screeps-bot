const _memory = require("./memory")
const _spawn = require("../manager/spawn")
const _creep = require("../manager/creep")

export function tick(room: Room): void {
    _memory.init(room)
    _spawn.tick(room)
    _creep.tick(room)
}
