import { IconSymbol } from '@/components/ui/icon-symbol';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';

const CameraDetails = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cameraId = id || 'cam1';

  const [frameUri, setFrameUri] = useState<string | null>(null);
  const [tracks, setTracks] = useState<any[]>([]);
  const [frameW, setFrameW] = useState(0);
  const [frameH, setFrameH] = useState(0);
  const [connected, setConnected] = useState(false);
  const [containerW, setContainerW] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);
  const lastFrameRef = useRef<string | null>(null);

  const WS_URL = `ws://192.168.0.10:8000/ws/${cameraId}`; // change to your LAN IP

  useEffect(() => {
    let closed = false;
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = event => {
      try {
        const data = JSON.parse(event.data);
        if (data.jpg) {
          const uri = `data:image/jpeg;base64,${data.jpg}`;
          if (uri !== lastFrameRef.current) {
            lastFrameRef.current = uri;
            setFrameUri(uri);
          }
        }
        if (data.frame_w && data.frame_h) {
          setFrameW(data.frame_w);
          setFrameH(data.frame_h);
        }
        if (Array.isArray(data.tracks)) {
          setTracks(data.tracks);
        }
      } catch (e) {
        console.warn('Bad WS frame', e);
      }
    };

    return () => {
      closed = true;
      ws.close();
    };
  }, [cameraId]);

  const scale = containerW && frameW ? containerW / frameW : 1;
  const imageHeight = frameH * scale;

  const colorHex = (rgb?: number[]) => {
    if (!rgb) return '#7cf251';
    const [r, g, b] = rgb.map(n => Math.max(0, Math.min(255, n)));
    return `#${r.toString(16).padStart(2, '0')}${g
      .toString(16)
      .padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };

  const globalIds = Array.from(new Set(tracks.map(t => t.global_id)));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#1a1a1a' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View
          style={{
            paddingHorizontal: 20,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginVertical: 10,
          }}>
          <Text
            style={{
              color: '#f25151',
              fontSize: 22,
              fontWeight: 'bold',
            }}>
            Camera: {cameraId}
          </Text>
          <View
            style={{
              backgroundColor: connected
                ? 'rgba(124,242,81,0.1)'
                : 'rgba(255,68,68,0.1)',
              borderRadius: 999,
              padding: 6,
              borderWidth: 1,
              borderColor: connected ? '#7cf251' : '#ff4444',
            }}>
            <IconSymbol
              name='livephoto'
              size={22}
              color={connected ? '#7cf251' : '#ff4444'}
            />
          </View>
        </View>

        {/* Video */}
        <View
          onLayout={e => setContainerW(e.nativeEvent.layout.width)}
          style={{
            marginHorizontal: 20,
            backgroundColor: '#000',
            borderRadius: 12,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: 'rgba(242,81,81,0.3)',
          }}>
          {frameUri ? (
            <Image
              source={{ uri: frameUri }}
              style={{ width: '100%', height: imageHeight }}
              resizeMode='contain'
            />
          ) : (
            <View
              style={{
                height: 260,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Text style={{ color: '#f3b3b3' }}>Connecting...</Text>
            </View>
          )}

          {/* Overlay */}
          {!!frameUri && frameW > 0 && (
            <View
              pointerEvents='none'
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: imageHeight,
              }}>
              <Svg width='100%' height={imageHeight}>
                {tracks.map((t, i) => {
                  const [x, y, w, h] = (t.bbox || [0, 0, 0, 0]).map(Number);
                  const color = colorHex(t.color?.rgb);
                  const X = x * scale;
                  const Y = y * scale;
                  const W = w * scale;
                  const H = h * scale;

                  const trail =
                    t.history?.filter((p: any) => p.camera_id === cameraId) ||
                    [];
                  const pts = trail.map((p: any) => ({
                    x: p.foot[0] * scale,
                    y: p.foot[1] * scale,
                  }));

                  return (
                    <React.Fragment key={`bbox-${i}`}>
                      <Rect
                        x={X}
                        y={Y}
                        width={W}
                        height={H}
                        stroke={color}
                        strokeWidth={2}
                        fill='none'
                      />
                      <Circle cx={X + W / 2} cy={Y + H} r={5} fill={color} />
                      {pts.length > 1 &&
                        pts.slice(1).map((p: any, j: any) => {
                          const q = pts[j];
                          return (
                            <Line
                              key={`L${j}`}
                              x1={q.x}
                              y1={q.y}
                              x2={p.x}
                              y2={p.y}
                              stroke={color}
                              strokeWidth={2}
                            />
                          );
                        })}
                      <SvgText
                        x={X + 4}
                        y={Y + 16}
                        fill='#fff'
                        fontSize='12'
                        fontWeight='600'>
                        G{t.global_id ?? '?'}
                      </SvgText>
                    </React.Fragment>
                  );
                })}
              </Svg>
            </View>
          )}
        </View>

        {/* Stats */}
        <View
          style={{
            marginTop: 16,
            backgroundColor: '#1f1f1f',
            marginHorizontal: 20,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: 'rgba(242,81,81,0.25)',
            padding: 16,
          }}>
          <Text
            style={{
              color: '#f3b3b3',
              fontSize: 18,
              fontWeight: 'bold',
              marginBottom: 6,
            }}>
            Camera Insights
          </Text>
          <Text style={{ color: '#f3b3b3', fontSize: 16 }}>
            Active Global IDs:{' '}
            <Text style={{ color: '#7cf251', fontWeight: '600' }}>
              [{globalIds.join(', ') || 'None'}]
            </Text>
          </Text>
          <Text style={{ color: '#f3b3b3', fontSize: 16 }}>
            Resolution:{' '}
            <Text style={{ color: '#cfcfcf' }}>
              {frameW && frameH ? `${frameW}x${frameH}` : 'N/A'}
            </Text>
          </Text>
          <Text style={{ color: '#f3b3b3', fontSize: 16 }}>
            Connection:{' '}
            <Text style={{ color: connected ? '#7cf251' : '#ff4444' }}>
              {connected ? 'Connected' : 'Disconnected'}
            </Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CameraDetails;
