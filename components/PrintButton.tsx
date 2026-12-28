'use client';
import PixelIcon from './PixelIcon';

export default function PrintButton() {
  return <button type="button" onClick={() => window.print()}><PixelIcon emoji="🖨" size="1em" /> Εκτύπωση</button>;
}
