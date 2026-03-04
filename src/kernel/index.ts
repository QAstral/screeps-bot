const _intel = require("../empire/intel")
const _empire = require("../empire")

export function tick(): void {
    _intel.tick()
    _empire.tick()
}
