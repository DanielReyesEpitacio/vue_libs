import {
  type ApplicationEvent,
  DefaultRealtimeEventBus,
  type RealtimeAdapter,
  type RealtimeDataFormater,
  type RealtimeEventBus,
  RealtimeEventBusAdapter,
  type RealtimeHandler,
  RealtimeListenerRegistry,
  type RealtimeMiddleware,
  RealtimeOrchestrator,
  type RealtimeRoutesProvider,
} from '@/shared/realtime/src/core_original.ts'

export interface RealtimeApi<T> {
  handler: RealtimeHandler
  listenerRegistry: RealtimeListenerRegistry<T>
}

export function createRealtime<
  TRawRealtimeData,
  TAppEventData extends ApplicationEvent,
  AppEvents,
>(config: {
  eventBusAdapterProvider: (baseEventBus: RealtimeEventBus) => AppEvents
  adapter: RealtimeAdapter<TRawRealtimeData>
  formater: RealtimeDataFormater<TRawRealtimeData, TAppEventData>
  routesProvider: RealtimeRoutesProvider<AppEvents, TAppEventData>
  middlewares?: RealtimeMiddleware<TAppEventData>[]
}): RealtimeApi<AppEvents> {
  const eventBus = new DefaultRealtimeEventBus()
  const eventBusAdapter = config.eventBusAdapterProvider(eventBus)

  const orchestrator = new RealtimeOrchestrator(
    eventBusAdapter as RealtimeEventBusAdapter,
    config.adapter,
    config.formater,
    config.routesProvider.getRoutes(),
    config.middlewares,
  )

  return {
    handler: {
      start: () => {
        orchestrator.init()
      },
      stop: () => {
        orchestrator.stop()
      },
    },
    listenerRegistry: new RealtimeListenerRegistry<AppEvents>(eventBusAdapter),
  }
}
