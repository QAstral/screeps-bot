/// <reference path="../type/memory.d.ts" />
export function tick(creep: Creep): void {
  const free = creep.store.getFreeCapacity(RESOURCE_ENERGY)

  if (free > 0) {
      const src = creep.memory.sourceId
          ? Game.getObjectById(creep.memory.sourceId as Id<Source>)
          : creep.room.find(FIND_SOURCES)[0]
      if (!src) return
      if (!creep.memory.sourceId) creep.memory.sourceId = src.id
      if (creep.harvest(src) === ERR_NOT_IN_RANGE) creep.moveTo(src)
      return
  }

  const spawn = creep.room.find(FIND_MY_SPAWNS)[0]
  if (!spawn) return
  if (creep.transfer(spawn, RESOURCE_ENERGY) === ERR_NOT_IN_RANGE) creep.moveTo(spawn)
}
