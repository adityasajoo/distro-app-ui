// src/lib/ws.ts
export type LiveMsg = Record<string, any>;
type Listener = (data: LiveMsg) => void;

export class LiveSocket {
    private url: string;
    private ws?: WebSocket;
    private listeners = new Set<Listener>();
    private hb?: number;
    private reconn?: number;
    private backoff = 1000;

    constructor(url: string) {
        this.url = url;
    }

    connect() {
        try {
            this.ws = new WebSocket(this.url);

            this.ws.onopen = () => {
                this.backoff = 1000;
                this.startHeartbeat();
            };

            this.ws.onmessage = (ev) => {
                try {
                    const data = JSON.parse(ev.data);
                    this.listeners.forEach((l) => l(data));
                } catch { }
            };

            this.ws.onerror = () => {
                this.scheduleReconnect();
            };

            this.ws.onclose = () => {
                this.stopHeartbeat();
                this.scheduleReconnect();
            };
        } catch {
            this.scheduleReconnect();
        }
    }

    private startHeartbeat() {
        this.stopHeartbeat();
        this.hb = setInterval(() => {
            try {
                this.ws?.send(JSON.stringify({ type: 'ping', t: Date.now() }));
            } catch { }
        }, 15000) as unknown as number;
    }

    private stopHeartbeat() {
        if (this.hb) clearInterval(this.hb);
        this.hb = undefined;
    }

    private scheduleReconnect() {
        if (this.reconn) return;
        const delay = Math.min(this.backoff, 10000);
        this.reconn = setTimeout(() => {
            this.reconn = undefined;
            this.backoff *= 2;
            this.connect();
        }, delay) as unknown as number;
    }

    subscribe(fn: Listener) {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }

    close() {
        this.stopHeartbeat();
        if (this.reconn) clearTimeout(this.reconn);
        this.ws?.close();
    }
}
