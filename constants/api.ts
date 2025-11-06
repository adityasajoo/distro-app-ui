// src/constants/server.ts
export const SERVER = 'http://192.168.0.10:5555'
export const WS_URL = SERVER.replace(/^http/i, 'ws'); // ws://192.168.1.8:8000

const API_BASE_URL = 'http://192.168.1.10:5555'; // Update with your server IP

export interface Track {
    track_id: number;
    global_id: number;
    bbox: number[];
    confidence: number;
    color?: {
        rgb: number[];
        bgr: number[];
    };
    history?: any[];
    recent_cameras?: string[];
    world_xy?: number[];
}

export interface CameraState {
    timestamp: number;
    frame_w: number;
    frame_h: number;
    tracks: Track[];
    age_s: number;
    frame_jpg?: string;
}

export interface SystemSummary {
    active_people: number;
    total_tracked_people: number;
    active_cameras: number;
    total_cameras: number;
    camera_stats: {
        [key: string]: {
            active: boolean;
            people_count: number;
            track_count: number;
            age: number;
        };
    };
    total_alerts: number;
    recent_alerts: number;
}

export const api = {
    getSummary: async (): Promise<SystemSummary> => {
        const response = await fetch(`${API_BASE_URL}/api/summary`);
        return response.json();
    },

    getStreamUrl: (cameraId: string) => {
        return `${API_BASE_URL}/stream/${cameraId}`;
    },

    getWebSocketUrl: (cameraId: string) => {
        return `ws://${API_BASE_URL.replace('http://', '').replace('https://', '')}/ws/${cameraId}`;
    },
};