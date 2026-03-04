  /src
    main.ts                 # Game.loop + вызов kernel.tick()

    /kernel
      index.ts               # scheduler + CPU/bucket gates + порядок подсистем
      profiler.ts           # опционально: профилирование/метрики CPU

    /empire
      index.ts             # глобальные решения: экспансия/рынок/межкомнатная логистика
      intel.ts              # глобальная разведка/кэш видимых данных
      directives.ts         # “миссии” верхнего уровня (атака/захват/ремоуты)

    /room
      index.ts             # room-level orchestrator
      memory.ts         # типизированная схема памяти комнаты + init/upgrade

    /manager
      spawn.ts       # состав армии/экономики по колонии + очереди спавна
      economy.ts     # добыча, апгрейд, строительство (планирование)
      logistics.ts   # перенос энергии/ресов, приоритеты, routing
      defense.ts     # статическая оборона, тревоги, реакция
      combat.ts      # создает/ведет squads, выбирает цели и миссии

    /combat
      /squad
        index.ts              # модель сквада: состав, состояние, цель, waypoint
        planner.ts       # формирование сквадов под миссию (duo/tri/quad/etc.)
        micro.ts         # микроконтроль: формации, фокус, хил, отступление
      target.ts     # выбор приоритетов (towers/healers/spawns/etc.)
      movement.ts           # групповое движение/формации/avoidance

    /role
      noob.ts               # most basic unit.
      miner.ts              # “исполнитель”: добыча по назначению менеджера
      hauler.ts
      upgrader.ts
      builder.ts
      scout.ts
      soldier.ts            # простой исполнитель; умность в squadMicro

    /service
      pathing.ts            # path cache, cost matrices, reuse
      cache.ts              # общий кэш по tick
      utils.ts              # мелкие хелперы без игровой логики
      constants.ts

    /type
      screeps.d.ts          # если нужно дополнить типы
      memory.d.ts           # глобальный тип Memory