declare global {
  interface CreepMemory {
    role?: string
    sourceId?: string
  }
  interface RoomMemory {
    [key: string]: unknown
  }
  interface Memory {
    intel?: {
      [roomName: string]: {
        lastSeen?: number
      }
    }
  }
}

export {}
