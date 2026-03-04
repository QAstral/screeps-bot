export function tick(room: Room): void {
    const spawn = room.find(FIND_MY_SPAWNS)[0];
    if (!spawn) return;
    if (spawn.spawning) return;

    const creeps = room.find(FIND_MY_CREEPS);
    if (creeps.length > 0) return;

    const body: BodyPartConstant[] = [WORK, CARRY, MOVE];

    const name = `noob_${room.name}_${Game.time}`;

    spawn.spawnCreep(body, name, { memory: {
        role: "noob",
        sourceId: undefined
    } });
}