const _noob = require("../role/noob")

export function tick(room: Room): void {
    const creeps = room.find(FIND_MY_CREEPS);
    for (const creep of creeps) {
        if (creep.memory.role === "noob") {
            _noob.tick(creep);
        }
    }
}