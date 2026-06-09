# ⚡ REALTIME - Event Orchestration Framework
## Sistema de control de eventos en tiempo real para aplicaciones Web Frontend.

> Con amor, para toda la comunidad.
>
> **Autor:** Daniel Reyes Epitacio

Este mini-framework proporciona una arquitectura robusta, desacoplada y tipada para gestionar eventos en tiempo real (WebSockets, Server-Sent Events, etc.) en aplicaciones modernas, eliminando el "espagueti" de listeners y centralizando la lógica de negocio.

---

## 📑 Índice de Contenidos
- [Filosofía](#-filosofía)
- [Ventajas y Comparativa](#-ventajas-y-comparativa)
- [Ejemplos Comparativos (Tradicional vs Realtime)](#-ejemplos-comparativos-tradicional-vs-realtime)
- [Conceptos Clave](#-conceptos-clave)
- [Guía de Implementación](#-guía-de-implementación)
- [Referencia de API](#-referencia-de-api)
- [Middlewares y Guardas](#-middlewares-y-guardas)

---

## 🧠 Filosofía
La mayoría de las implementaciones de tiempo real terminan con lógica de sockets dispersa por toda la aplicación. **Realtime Framework** propone:
1.  **Adaptabilidad**: No importa si usas Socket.io, Pusher o WebSockets puros.
2.  **Normalización**: Los datos crudos del servidor se transforman inmediatamente a eventos de aplicación.
3.  **Enrutamiento**: Los eventos se dirigen a manejadores específicos mediante un sistema de rutas.
4.  **Seguridad y Flujo**: Control total mediante Middlewares (globales) y Guardas (por ruta).

---

## 🚀 Ventajas y Comparativa

| Característica | Enfoque Tradicional | Realtime Framework |
| :--- | :--- | :--- |
| **Acoplamiento** | Alto (Socket.io en componentes) | Nulo (Abstracción por Adaptador) |
| **Transformación** | Manual en cada listener | Centralizada (Formatter) |
| **Validación** | If/else dispersos | Guardas reutilizables |
| **Trazabilidad** | Difícil de seguir | Flujo de orquestación claro |
| **Mantenibilidad** | Baja al crecer el proyecto | Alta (Arquitectura modular) |
| **Testing** | Difícil (requiere mocks de sockets en UI) | Fácil (se testean adaptadores y formateadores por separado) |

---

## 💡 Ejemplos Comparativos (Tradicional vs Realtime)

### ❌ Enfoque Tradicional (Socket.io en Componentes)
Este es el problema común: la lógica de comunicación está mezclada con la lógica de la UI.

```typescript
// ChatComponent.vue
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

// El componente sabe DEMASIADO: conoce la URL, el evento "msg_v2" y la estructura cruda
socket.on('msg_v2', (data) => {
  // Transformación manual en cada componente
  const message = {
    id: data.u_id,
    text: data.content,
    date: new Date(data.ts)
  };
  
  if (userStore.isBlocked(message.userId)) return; // Lógica de negocio mezclada
  
  messages.value.push(message);
});
```
**Problemas:**
1.  Si el backend cambia `u_id` por `userId`, hay que buscar y reemplazar en todos los componentes.
2.  Duplicación de lógica de filtrado/validación.
3.  Imposible de testear la lógica de datos sin montar el componente y el socket.

---

### ✅ Enfoque con Realtime Framework
Separamos las responsabilidades. El componente solo se suscribe a lo que necesita.

**1. El Formateador (Normalización única):**
```typescript
const chatFormatter: RealtimeDataFormater<RawData, AppEvent> = (raw) => ({
  eventName: "NEW_MESSAGE",
  payload: {
    id: raw.u_id,
    text: raw.content,
    date: new Date(raw.ts)
  }
});
```

**2. La Guarda (Seguridad reutilizable):**
```typescript
const notBlocked: RealtimeRouteGuard<Message> = async (event) => {
  return !userStore.isBlocked(event.payload.userId);
};
```

**3. El Componente (Limpio y agnóstico):**
```typescript
// ChatComponent.vue
import { realtime } from '@/shared/realtime';

realtime.listenerRegistry.subscribe((bus) => {
  bus.onMessageAdded((msg) => {
    messages.value.push(msg); // Solo recibe datos listos para usar
  });
});
```

**Beneficios:**
- **UI Limpia**: El componente no sabe si usas Sockets, Firebase o Polling.
- **Single Source of Truth**: Si el contrato del backend cambia, solo editas el `Formatter`.
- **Seguridad Centralizada**: Las guardas protegen tus rutas sin ensuciar la UI.

---

## 🧩 Conceptos Clave

-   **Adapter (`RealtimeAdapter`)**: El puente con la tecnología de transporte (Socket.io, etc).
-   **Formatter (`RealtimeDataFormater`)**: Convierte el payload crudo (`TRawData`) en un evento de aplicación (`ApplicationEvent`).
-   **Orchestrator**: El motor que recibe datos, los formatea, pasa por middlewares y los entrega a la ruta correcta.
-   **EventBusAdapter**: Un bus de eventos interno que permite a los componentes suscribirse de forma tipada sin conocer el origen de los datos.

---

## 🛠 Guía de Implementación

### 1. Definir el Adaptador de Transporte
```typescript
class MySocketAdapter implements RealtimeAdapter<any> {
  private socket = io("url");
  connect() { this.socket.connect(); }
  disconnect() { this.socket.disconnect(); }
  on(cb: (data: any) => void) { this.socket.on("message", cb); }
  getStatus() { return "connected"; }
}
```

### 2. Configurar el Formateador y Rutas
```typescript
const myFormatter: RealtimeDataFormater<RawPayload, AppEvent> = (raw) => ({
  eventName: raw.type,
  payload: raw.data
});

const routesProvider: RealtimeRoutesProvider<AppEvents, AppEvent> = {
  getRoutes: () => [
    {
      eventName: "USER_JOINED",
      handler: (bus, event) => bus().emitUserEvent(event.payload)
    }
  ]
};
```

### 3. Crear la Instancia
```typescript
const realtime = createRealtime({
  adapter: new MySocketAdapter(),
  formater: myFormatter,
  routesProvider: routesProvider,
  eventBusAdapterProvider: (bus) => new MyAppBusAdapter(bus)
});

realtime.handler.start();
```

---

## 📖 Referencia de API

### `createRealtime<Raw, AppEvent, AppEvents>(config)`
Función principal para inicializar el sistema.
-   **`adapter`**: Implementación de `RealtimeAdapter`.
-   **`formater`**: Función de mapeo de datos.
-   **`routesProvider`**: Proveedor de la tabla de ruteo.
-   **`middlewares`**: (Opcional) Array de funciones que se ejecutan antes que las rutas.

### `RealtimeApi` (Resultado)
-   **`handler`**: Controla el ciclo de vida (`start()`, `stop()`).
-   **`listenerRegistry`**: Permite a la UI suscribirse a los eventos procesados de forma segura.

---

## 🛡 Middlewares y Guardas

### Middlewares (Globales)
Ideales para logs, métricas o filtrado global.
```typescript
const logMiddleware: RealtimeMiddleware<AppEvent> = async (ctx, next) => {
  console.log("Evento recibido:", ctx.eventName);
  return await next(); // Continuar al siguiente middleware o ruta
};
```

### Guardas (Por Ruta)
Ideales para validaciones de estado o permisos antes de ejecutar el handler.
```typescript
const isUserAdmin: RealtimeRouteGuard<AppEvent> = async (data) => {
  return data.role === "admin";
};

// En la ruta:
{ eventName: "DELETE_POST", guards: [isUserAdmin], handler: ... }
```

