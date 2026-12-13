type Display = Pick<Screen, 'width' | 'height' | 'availWidth' | 'availHeight' | 'colorDepth'> & {
  orientation?: Pick<ScreenOrientation, 'type' | 'angle'> | null
}

interface BrowserSnapshot {
  screen: Display
  innerWidth: number
  innerHeight: number
  devicePixelRatio: number
  visualViewport?: Pick<VisualViewport, 'width' | 'height' | 'scale'> | null
  navigator: Pick<Navigator, 'vendor' | 'languages' | 'language' | 'platform' | 'userAgent'>
}

function size(width: number, height: number) {
  return `${Math.round(width)} × ${Math.round(height)} CSS px`;
}

export function getDeviceReport({ screen, innerWidth, innerHeight, devicePixelRatio, visualViewport, navigator }: BrowserSnapshot) {
  const angle = screen.orientation?.angle;
  return {
    Screen: {
      'Screen size': size(screen.width, screen.height),
      'Available area': size(screen.availWidth, screen.availHeight),
      'Orientation': screen.orientation?.type || null,
      'Orientation angle': angle == null ? null : `${angle}°`,
      'Color depth': `${screen.colorDepth} bits`,
      'Pixel ratio': `${devicePixelRatio} dppx`,
      'Window size': size(innerWidth, innerHeight),
      'Visible viewport': visualViewport ? size(visualViewport.width, visualViewport.height) : null,
      'Viewport scale': visualViewport ? `${Math.round(visualViewport.scale * 100)}%` : null,
    },
    Device: {
      'Browser vendor': navigator.vendor || null,
      'Languages': navigator.languages?.join(', ') || navigator.language || null,
      'Platform': navigator.platform || null,
      'User agent': navigator.userAgent || null,
    },
  };
}
