'use client';
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <main style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', textAlign: 'center', gap: 16, padding: 24 }}><h1>Something went wrong · حصل خطأ</h1><p>Please try again. · جرّب تاني من فضلك.</p><button className="button-primary" onClick={reset} style={{ justifySelf: 'center', border: 0, cursor: 'pointer' }}>Retry · إعادة المحاولة</button></main>;
}
