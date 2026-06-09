import { createApp } from 'vue'
import AppOld from './App_old.vue'
import router from './router'

import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'unfonts.css';
import {
  ApplicationRealtimeEventBusAdapter,
  type AppPayloadEvent,
  createRealtime,
  type RawPayload,
  type RealtimeAdapter,
  type RealtimeAdapterStatus,
  type RealtimeDataFormater,
  type RealtimeEventBus, type RealtimeMiddleware,
  type RealtimeRoute,
  type RealtimeRoutesProvider,
} from '@/shared/realtime/src/core.ts'
import App from '@/App.vue'

// --- Mock Adapter ---
class MockRealtimeAdapter implements RealtimeAdapter<RawPayload> {
  private intervalId?: number;
  private listeners: ((data: RawPayload) => void)[] = [];
  private status: RealtimeAdapterStatus = "disconnected";

  connect(): void {
    this.status = "connected";
    console.log("[MockAdapter] connected");
    let counter = 0;
    this.intervalId = setInterval(() => {
      const payload: RawPayload = { key: `event-${counter++}` };
      this.listeners.forEach(fn => fn(payload));
    }, 5000);
  }

  disconnect(): void {
    this.status = "disconnected";
    console.log("[MockAdapter] disconnected");
    if (this.intervalId) clearInterval(this.intervalId);
  }

  on(callback: (data: RawPayload) => void): void {
    this.listeners.push(callback);
  }

  getStatus(): RealtimeAdapterStatus {
    return this.status;
  }
}

// --- Formatter ---
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const mockFormatter: RealtimeDataFormater<RawPayload, AppPayloadEvent> = (raw) => ({
  eventName: "test"
});

// --- EventBusAdapter Provider ---
const appBusAdapterProvider = (baseBus: RealtimeEventBus) => new ApplicationRealtimeEventBusAdapter(baseBus);

// --- Routes ---
class MockRoutes implements RealtimeRoutesProvider<ApplicationRealtimeEventBusAdapter,AppPayloadEvent> {
  getRoutes(): RealtimeRoute<ApplicationRealtimeEventBusAdapter,AppPayloadEvent>[] {
    return [
      {
        eventName: "test",
        handler: (eventBus, data) => {
          const bus = eventBus();
          console.log("[Route] Normalized event received:", data);
          bus.emitTestEvent({ id: Math.random(), text: "from route" });
        },
        guards:[
          async (ctx)=>{
          console.log("Gaurd ejecutandose",ctx);
            return false;
          }
        ]
      }
    ];
  }
}

const logMiddleware:RealtimeMiddleware<AppPayloadEvent> = async(ctx,next) => {
  console.log("loger",ctx);
  return await next();
}

const stopperLoger: RealtimeMiddleware<AppPayloadEvent> = async (ctx, next)=>{
  console.log("Detengo propagacion")
  //return {type:"stop"};
  return await next();
}

const testLogger:RealtimeMiddleware<AppPayloadEvent> = async (ctx,next)=>{
  console.log("Logger no deberia ejecutarse")
  return await next();
}

// --- Crear Realtime ---
const testApi = createRealtime<RawPayload, AppPayloadEvent, ApplicationRealtimeEventBusAdapter>({
  adapter: new MockRealtimeAdapter(),
  formater: mockFormatter,
  eventBusAdapterProvider: appBusAdapterProvider,
  routesProvider: new MockRoutes(),
  middlewares:[logMiddleware,stopperLoger,testLogger]
});

// --- Subscribir listeners ---
testApi.listenerRegistry.subscribe((bus) => {
  bus.onTestAdded(data => console.log("[Listener 1] Event received:", data));
});

testApi.listenerRegistry.subscribe((bus) => {
  bus.onTestAdded(data => console.log("[Listener 2] Event received:", data));
});

// --- Iniciar ---
testApi.handler.start();

// --- Para detener después de 10s por ejemplo ---
setTimeout(() => {
  testApi.handler.stop();
  console.log("Stopped test realtime");
}, 10000);

const vuetify = createVuetify({
  components,
  directives,
  defaults: {
    VBtn:{
      density:'comfortable',
      variant:'outlined',
      color:'primary'
    },
    VTextField:{
      density:'compact',
      variant:'outlined',
    },
    VCard:{
      variant:'outlined',
      color:'primary'
    }
  },
})

const app = createApp(App)

app.use(vuetify)
app.use(router)

app.mount('#app')
