'use client';

import { useEffect, useRef } from 'react';
import { SnowEngine } from '../engine';

export default function SnowfallCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = new SnowEngine(canvasRef.current);
    return () => engine.destroy();
  }, []);

  return <canvas ref={canvasRef} className="snow-canvas" aria-hidden="true" />;
}
