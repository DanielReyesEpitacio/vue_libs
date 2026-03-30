
export abstract class RealtimeEventBusAdapter {
  constructor(protected eventBus: RealtimeEventBus) {
  }
}

export interface TestEven{
  id:number,
  text:string,
}


export class ApplicationRealtimeEventBusAdapter extends RealtimeEventBusAdapter{


  emitTestEvent(data:TestEven){
    this.eventBus.fireEvent<TestEven>("test",data);
  }

  onTestAdded(callback: (data:TestEven)=>void):void{
    this.eventBus.addEventListener("test", callback);
  }

  unsubscribeTestAdded(callback: (data:TestEven)=>void):void{
    this.eventBus.removeEventListener("test", callback);
  }
}

//Contrato minimo que debe tener el appeventdata
//que fluirá por la aplicacion
export type ApplicationEvent = {
  eventName:string
}

//Funcion que convierte el objeto enviado por el provedor a uno normalizado para la app
export type RealtimeDataFormater<TRawData,DNormalizedData extends ApplicationEvent> = (rawData:TRawData)=>DNormalizedData;

export type EventBusProvider<TAppEvents> = ()=>TAppEvents;

export type RealtimeRouteGuard<T> = (data:T) => Promise<boolean>;

export type RealtimeRoute<AppEvents,AppEventPayload> = {
  eventName: string;
  handler: (eventBus: EventBusProvider<AppEvents>, data:ApplicationEvent)=>void; //Convertir a inteface para no modificar la firma despues
  guards?:RealtimeRouteGuard<AppEventPayload>[];
}

export interface RealtimeRoutesProvider<AppEvents,AppEventPayload> {
  getRoutes(): RealtimeRoute<AppEvents,AppEventPayload>[];
}

export type RealtimeAdapterStatus =
  "connected" |
  "disconnected" |
  "connecting" |
  "disconnecting";

export interface RealtimeAdapter<TEventRawData> {
  connect():void;
  disconnect():void;
  on(callback: (data: TEventRawData) => void):void;
  getStatus():RealtimeAdapterStatus
}

export interface RealtimeEventBus{
  addEventListener<TEventPayload>(key:string,callback:(data:TEventPayload)=>void):void;
  removeEventListener<TEventPayload>(key:string, callback:(data:TEventPayload)=>void):void;
  fireEvent<TEventPayload>(eventName:string, data:TEventPayload):void;
}

export class DefaultRealtimeEventBus implements RealtimeEventBus {
  private listeners = new Map<string, Array<(data: unknown,scope?:unknown) => void>>()

  addEventListener<TEventPayload>(key: string, callback: (data: TEventPayload,scope?:unknown) => void): void {
    const eventListener = this.listeners.get(key) || [];
    eventListener.push(callback as (data:unknown,scope:unknown)=>void);
    this.listeners.set(key, eventListener);
  }

  fireEvent<TEventPayload>(eventName: string, data: TEventPayload,scope?:unknown): void {
    const eventListener = this.listeners.get(eventName)
    if(!eventListener)return;
    for(const listener of eventListener) {
      listener(data,scope);
    }
  }

  removeEventListener<TEventPayload>(key: string, callback: (data: TEventPayload) => void): void {
    const eventListener = this.listeners.get(key);
    if(!eventListener)return;
    const index = eventListener.indexOf(callback as (data: unknown)=>void);
    if(index !== -1){
      eventListener.splice(index, 1);
    }

    if(eventListener.length === 0){
      this.listeners.delete(key);
    }
  }
}



export class RealtimeOrchestrator<
  TEventRawData,
  TAppEventData extends ApplicationEvent,
  TAppEvents> {
  constructor(
    private eventBus: RealtimeEventBusAdapter,
    private adapter: RealtimeAdapter<TEventRawData>,
    private formatter: RealtimeDataFormater<TEventRawData, TAppEventData>,
    private routes : Array<RealtimeRoute<TAppEvents,TAppEventData>>,
    private middlewares : Array<RealtimeMiddleware<TAppEventData>> = [
    ],
  ) {}

  private async handleEvent(rawData: TEventRawData): Promise<void> {
    const normalizedEventData = this.formatter.call(this.eventBus, rawData)

    const pipe = this.compose(this.middlewares)

    const result = await pipe(normalizedEventData);
    if(result.type === "stop")return;

    const matchedRoute = this.routes.find((r) => r.eventName == normalizedEventData.eventName)

    if (!matchedRoute) {
      return
    }

    let cont = true;

    for(const guard of (matchedRoute.guards || [])) {
      cont = cont && await guard(normalizedEventData);
    }

    if(!cont)return;

    //capturar este tipo de errores que no garantizan que sea correcto.
    matchedRoute.handler(()=> this.eventBus as TAppEvents, normalizedEventData)
  }

  public init(): void {
    if (this.adapter.getStatus() == 'disconnected') {
      this.adapter.connect()
    }
    this.adapter.on(this.handleEvent.bind(this))

  }

  public stop(): void {
    this.adapter.disconnect()
  }

  private compose<T>(
    middlewares : RealtimeMiddleware<T>[],
  ):(ctx:T)=>Promise<RealtimeMiddlewareResult>{
    return async (ctx:T) => {
      let index = -1;

      const dispatch = async (i: number): Promise<RealtimeMiddlewareResult> => {
        if (i <= index) {
          throw new Error("next() called multiple times");
        }

        index = i;

        const fn = middlewares[i];
        if (!fn) return { type: "continue" };

        const result = await fn(ctx, () => dispatch(i + 1));

        if (result.type === "stop") {
          return result;
        }

        return result;
      };

      return dispatch(0);
    }
  }
}
export interface RealtimeHandler {
  start():void;
  stop():void;
}

export class RealtimeListenerRegistry<T> {

  constructor(private eventBus:T) {
  }

  subscribe(fn : (handler:T,scope:unknown)=>void,scope?:unknown): void {
    fn(this.eventBus,scope)
  }

  unSubscribe(fn : (handler:T)=>void): void {
    fn(this.eventBus)
  }
}

export interface RealtimeApi<T> {
  handler:RealtimeHandler,
  listenerRegistry:RealtimeListenerRegistry<T>
}

export function createRealtime<
  TRawRealtimeData,
  TAppEventData extends ApplicationEvent,
  AppEvents,

>(config: {
  eventBusAdapterProvider: (baseEventBus: RealtimeEventBus) => AppEvents
  adapter: RealtimeAdapter<TRawRealtimeData>
  formater: RealtimeDataFormater<TRawRealtimeData, TAppEventData>
  routesProvider: RealtimeRoutesProvider<AppEvents,TAppEventData>
  middlewares? : RealtimeMiddleware<TAppEventData>[],
}): RealtimeApi<AppEvents> {
  const eventBus = new DefaultRealtimeEventBus()
  const eventBusAdapter = config.eventBusAdapterProvider(eventBus)

  const orchestrator = new RealtimeOrchestrator(
    eventBusAdapter as RealtimeEventBusAdapter,
    config.adapter,
    config.formater,
    config.routesProvider.getRoutes(),
    config.middlewares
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

export interface RawPayload {
  key: string
}

export interface AppPayloadEvent {
  eventName: string
}

export type RealtimeMiddlewareResult = | {type:"continue"}
  | {type:"stop"}

export type RealtimeMiddleware<T> = (
  ctx:T,
  next :()=> Promise<RealtimeMiddlewareResult>
) => Promise<RealtimeMiddlewareResult>
