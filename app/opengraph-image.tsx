import { ImageResponse } from 'next/og';
export const alt = 'Mazen Ahmed Omar, Mechatronics Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() {
  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: '#070b12', color: '#edf6ff' }}>
    <div style={{ display: 'flex', gap: 12, marginBottom: 40 }}>{['#ffb23e', '#2de2c8', '#8b9bff'].map(c => <div key={c} style={{ width: 120, height: 8, borderRadius: 4, background: c }} />)}</div>
    <div style={{ fontSize: 84, fontWeight: 800, display: 'flex' }}>Mazen Ahmed Omar</div>
    <div style={{ fontSize: 40, color: '#2de2c8', marginTop: 16, display: 'flex' }}>Mechatronics Engineer</div>
    <div style={{ fontSize: 28, color: '#8b9caf', marginTop: 24, display: 'flex' }}>Robotics · Embedded Systems · Automation</div>
  </div>, size);
}
