'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Renders a printable document (and its modal overlay) directly under <body>.
 * The print stylesheet (globals.css) then prints only this document — no navigation, buttons or page behind it.
 */
export function PrintPortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(<div className="print-portal">{children}</div>, document.body);
}
