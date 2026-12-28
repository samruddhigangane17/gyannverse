'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface CanvasPillLabelProps {
  title: string;
  subtitle: string;
  accentHex?: string;
  highlighted?: boolean;
  position: [number, number, number];
  scaleWidth?: number;
}

export function CanvasPillLabel({
  title,
  subtitle,
  accentHex = '#D8B978',
  highlighted = false,
  position,
  scaleWidth = 2.65,
}: CanvasPillLabelProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 560;
    canvas.height = 148;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const x = 16;
      const y = 16;
      const w = canvas.width - 32;
      const h = canvas.height - 32;
      const r = h / 2;

      // Soft drop shadow
      ctx.save();
      ctx.shadowColor = highlighted
        ? accentHex
        : 'rgba(5, 7, 18, 0.75)';
      ctx.shadowBlur = highlighted ? 22 : 16;

      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, 'rgba(18, 17, 38, 0.88)');
      grad.addColorStop(1, 'rgba(10, 12, 26, 0.92)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();

      ctx.lineWidth = highlighted ? 3.5 : 2;
      ctx.strokeStyle = highlighted ? '#FDE68A' : 'rgba(216, 185, 120, 0.65)';
      ctx.stroke();

      // Element-colored glowing dot badge on left
      const badgeX = x + 64;
      const badgeY = y + h / 2;
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 24, 0, Math.PI * 2);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.22;
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 12, 0, Math.PI * 2);
      ctx.fillStyle = accentHex;
      ctx.fill();

      // Title
      ctx.font = '700 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = highlighted ? '#FFFBEB' : '#F8FAFC';
      ctx.fillText(title, canvas.width / 2 + 24, badgeY - 14);

      // Subtitle
      ctx.font = '500 22px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(`• ${subtitle} •`, canvas.width / 2 + 24, badgeY + 22);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [title, subtitle, accentHex, highlighted]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite
      position={position}
      renderOrder={12}
      scale={[scaleWidth, scaleWidth * (148 / 560), 1]}
    >
      <spriteMaterial
        map={texture}
        transparent
        depthWrite={false}
        depthTest={false}
      />
    </sprite>
  );
}
