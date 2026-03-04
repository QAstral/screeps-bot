const _kernel = require("./kernel/index")

module.exports.loop = function () {
    _kernel.tick()
}
