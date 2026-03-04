/// <reference path="../type/memory.d.ts" />
export function tick(): void {
    if (!Memory.intel) {
        Memory.intel = {};
    }

    for (const roomName in Game.rooms) {
        const room = Game.rooms[roomName];

        if (!Memory.intel[room.name]) {
            Memory.intel[room.name] = {};
        }

        Memory.intel[room.name].lastSeen = Game.time;
    }
}
