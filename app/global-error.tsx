'use client';
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return <html lang="en"><body style={{ background: '#070b12', color: '#fff', fontFamily: 'sans-serif', minHeight: '100vh', display: 'grid', placeContent: 'center', textAlign: 'center', gap: 16 }}><h1>Something went wrong · حصل خطأ</h1><button onClick={reset} style={{ padding: '10px 20px', cursor: 'pointer' }}>Retry · إعادة المحاولة</button></body></html>;
}
