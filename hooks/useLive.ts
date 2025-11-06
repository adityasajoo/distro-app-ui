import { WS_URL } from '@/constants/api';
import { LiveMsg, LiveSocket } from '@/lib/ws';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

export type Track = {
    gid: string | number;
    camId: string;
    bbox?: number[];
    world_xy?: number[] | null;
    confidence?: number;
    ts?: number;
};

export type LiveState = {
    camerasOnline: number;
    people: number;
    alerts: number;
    tracks: Track[];
    perCamera: Record<string, { tracks: Track[] }>;
};

const initial: LiveState = {
    camerasOnline: 0,
    people: 0,
    alerts: 0,
    tracks: [],
    perCamera: {},
};

export function useLive(path = '/ws') {
    const [state, setState] = useState<LiveState>(initial);
    //@ts-ignore
    const sockRef = useRef<LiveSocket>();

    const url = useMemo(() => `${WS_URL}${path}`, [path]);

    useEffect(() => {
        const sock = new LiveSocket(url);
        sockRef.current = sock;

        const unsub = sock.subscribe((data: LiveMsg) => {
            const camId = data.camera_id || data.camId;
            const tracksRaw: any[] = data.tracks || [];
            const mapped: Track[] = tracksRaw.map((t) => ({
                gid: t.global_id ?? t.gid ?? t.track_id ?? '?',
                camId: camId ?? 'unknown',
                bbox: t.bbox,
                world_xy: t.world_xy ?? null,
                confidence: t.confidence,
                ts: data.timestamp ?? Date.now() / 1000,
            }));

            setState((prev) => {
                const perCamera = { ...prev.perCamera };
                if (camId) perCamera[camId] = { tracks: mapped };
                const merged = Object.values(perCamera).flatMap((x) => x.tracks);
                return {
                    camerasOnline: data.cameras ?? prev.camerasOnline,
                    people: data.people ?? data.active_people ?? prev.people,
                    alerts: Array.isArray(data.alerts)
                        ? data.alerts.length
                        : data.alerts ?? prev.alerts,
                    tracks: merged,
                    perCamera,
                };
            });
        });

        sock.connect();
        const sub = AppState.addEventListener('change', (s) =>
            s === 'active' ? sock.connect() : sock.close()
        );

        return () => {
            unsub();
            sock.close();
            sub.remove();
        };
    }, [url]);

    return state;
}
