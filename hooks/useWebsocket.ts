// hooks/useWebSocket.ts
import { api, Track } from '@/constants/api';
import { useEffect, useRef, useState } from 'react';

interface WebSocketData {
    jpg: string;
    frame_w: number;
    frame_h: number;
    timestamp: number;
    tracks: Track[];
}

export const useWebSocket = (cameraId: string) => {
    const [data, setData] = useState<WebSocketData | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        const connect = () => {
            const ws = new WebSocket(api.getWebSocketUrl(cameraId));

            ws.onopen = () => {
                console.log(`WebSocket connected to ${cameraId}`);
                setIsConnected(true);
            };

            ws.onmessage = (event) => {
                try {
                    const parsed = JSON.parse(event.data);
                    setData(parsed);
                } catch (error) {
                    console.error('Failed to parse WebSocket data:', error);
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                setIsConnected(false);
            };

            ws.onclose = () => {
                console.log('WebSocket disconnected, reconnecting...');
                setIsConnected(false);
                setTimeout(connect, 2000);
            };

            wsRef.current = ws;
        };

        connect();

        return () => {
            wsRef.current?.close();
        };
    }, [cameraId]);

    return { data, isConnected };
};