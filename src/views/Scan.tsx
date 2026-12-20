import { BarcodeDetector } from 'barcode-detector/ponyfill';
import { useEffect, useRef, useState } from 'preact/hooks';
import { lookupBarcode } from '../api';
import type { Food } from '../store';

const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e'] as const;

export function Scan({ onPick }: { onPick: (f: Food) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState('Starting camera…');
  const [manual, setManual] = useState('');
  const busy = useRef(false);

  const lookup = async (code: string) => {
    if (busy.current) return;
    busy.current = true;
    setStatus(`Looking up ${code}…`);
    try {
      const food = await lookupBarcode(code);
      if (food) {
        setStatus('Point the camera at a barcode');
        onPick({ ...food, source: 'barcode' });
      } else {
        setStatus(`${code} isn't in Open Food Facts. Take a label photo in Photo / AI instead.`);
      }
    } catch (e) {
      setStatus((e as Error).message);
    } finally {
      setTimeout(() => (busy.current = false), 1500);
    }
  };

  useEffect(() => {
    const detector = new BarcodeDetector({ formats: [...FORMATS] });
    let stream: MediaStream | null = null;
    let timer = 0;
    let stopped = false;

    const tick = async () => {
      const v = video.current;
      if (!stopped && v && v.readyState >= 2 && !busy.current) {
        try {
          const [hit] = await detector.detect(v);
          if (hit?.rawValue) lookup(hit.rawValue);
        } catch {
          /* frame not ready */
        }
      }
      if (!stopped) timer = window.setTimeout(tick, 250);
    };

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((s) => {
        if (stopped) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (video.current) {
          video.current.srcObject = s;
          video.current.play().catch(() => {});
        }
        setStatus('Point the camera at a barcode');
        tick();
      })
      .catch(() => setStatus('No camera access. Use "Photo of barcode" or type the number.'));

    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const fromPhoto = async (file: File | undefined) => {
    if (!file) return;
    setStatus('Reading barcode…');
    try {
      const detector = new BarcodeDetector({ formats: [...FORMATS] });
      const [hit] = await detector.detect(await createImageBitmap(file));
      if (hit?.rawValue) lookup(hit.rawValue);
      else setStatus('No barcode found in that photo. Try closer and sharper.');
    } catch {
      setStatus('Could not read that photo.');
    }
  };

  return (
    <div>
      <div class="viewfinder">
        <video ref={video} playsInline muted />
        <div class="aim" />
      </div>
      <p class="muted small pad">{status}</p>
      <label class="btn ghost block">
        Photo of barcode
        <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => fromPhoto(e.currentTarget.files?.[0])} />
      </label>
      <form
        class="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (manual.trim()) lookup(manual.trim());
        }}
      >
        <input
          class="grow"
          type="text"
          inputMode="numeric"
          placeholder="or type the barcode number"
          enterKeyHint="search"
          value={manual}
          onInput={(e) => setManual(e.currentTarget.value)}
        />
        <button class="btn primary">Find</button>
      </form>
    </div>
  );
}
