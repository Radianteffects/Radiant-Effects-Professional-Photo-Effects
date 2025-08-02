import { useCallback } from "react";

interface TextOverlay {
  id: string;
  text: string;
  x: number; // percentage
  y: number; // percentage
  fontSize: number;
  fontFamily: string;
  color: string;
  rotation: number;
  alignment: 'left' | 'center' | 'right';
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  opacity: number;
  shadow: boolean;
  background: boolean;
  backgroundColor: string;
}

export function useTextCanvas() {
  const renderTextOverlays = useCallback((
    canvas: HTMLCanvasElement,
    textOverlays: TextOverlay[]
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx || textOverlays.length === 0) return;

    textOverlays.forEach(overlay => {
      ctx.save();

      // Calculate actual position from percentage
      const x = (overlay.x / 100) * canvas.width;
      const y = (overlay.y / 100) * canvas.height;

      // Set up text styling
      const fontWeight = overlay.fontWeight === 'bold' ? 'bold' : 'normal';
      const fontStyle = overlay.fontStyle === 'italic' ? 'italic' : 'normal';
      ctx.font = `${fontStyle} ${fontWeight} ${overlay.fontSize}px ${overlay.fontFamily}`;
      ctx.fillStyle = overlay.color;
      ctx.globalAlpha = overlay.opacity / 100;

      // Set text alignment
      ctx.textAlign = overlay.alignment;
      ctx.textBaseline = 'middle';

      // Apply rotation if needed
      if (overlay.rotation !== 0) {
        ctx.translate(x, y);
        ctx.rotate((overlay.rotation * Math.PI) / 180);
        ctx.translate(-x, -y);
      }

      // Add text shadow if enabled
      if (overlay.shadow) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
      }

      // Add background if enabled
      if (overlay.background) {
        const metrics = ctx.measureText(overlay.text);
        const textWidth = metrics.width;
        const textHeight = overlay.fontSize;
        
        let bgX = x;
        if (overlay.alignment === 'center') {
          bgX = x - textWidth / 2;
        } else if (overlay.alignment === 'right') {
          bgX = x - textWidth;
        }

        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.fillStyle = overlay.backgroundColor;
        ctx.fillRect(bgX - 8, y - textHeight / 2 - 4, textWidth + 16, textHeight + 8);
        ctx.restore();
      }

      // Render the text
      ctx.fillText(overlay.text, x, y);

      ctx.restore();
    });
  }, []);

  const addTextInteractivity = useCallback((
    canvas: HTMLCanvasElement,
    textOverlays: TextOverlay[],
    onUpdateOverlay: (id: string, updates: Partial<TextOverlay>) => void
  ) => {
    let isDragging = false;
    let draggedOverlay: string | null = null;
    let dragOffset = { x: 0, y: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = ((e.clientX - rect.left) / canvas.width) * 100;
      const clickY = ((e.clientY - rect.top) / canvas.height) * 100;

      // Find which text overlay was clicked (check in reverse order for topmost)
      for (let i = textOverlays.length - 1; i >= 0; i--) {
        const overlay = textOverlays[i];
        const distance = Math.sqrt(
          Math.pow(clickX - overlay.x, 2) + Math.pow(clickY - overlay.y, 2)
        );
        
        // Simple hit detection based on text size
        const hitRadius = overlay.fontSize / 4;
        
        if (distance < hitRadius) {
          isDragging = true;
          draggedOverlay = overlay.id;
          dragOffset = {
            x: clickX - overlay.x,
            y: clickY - overlay.y
          };
          canvas.style.cursor = 'grabbing';
          break;
        }
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !draggedOverlay) return;

      const rect = canvas.getBoundingClientRect();
      const newX = ((e.clientX - rect.left) / canvas.width) * 100 - dragOffset.x;
      const newY = ((e.clientY - rect.top) / canvas.height) * 100 - dragOffset.y;

      // Constrain to canvas bounds
      const constrainedX = Math.max(5, Math.min(95, newX));
      const constrainedY = Math.max(5, Math.min(95, newY));

      onUpdateOverlay(draggedOverlay, { x: constrainedX, y: constrainedY });
    };

    const handleMouseUp = () => {
      isDragging = false;
      draggedOverlay = null;
      canvas.style.cursor = 'default';
    };

    // Add event listeners
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseleave', handleMouseUp);

    // Touch events for mobile
    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      const mouseEvent = new MouseEvent('mousedown', {
        clientX: touch.clientX,
        clientY: touch.clientY
      });
      handleMouseDown(mouseEvent);
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      const mouseEvent = new MouseEvent('mousemove', {
        clientX: touch.clientX,
        clientY: touch.clientY
      });
      handleMouseMove(mouseEvent);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      handleMouseUp();
    };

    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchmove', handleTouchMove);
    canvas.addEventListener('touchend', handleTouchEnd);

    // Return cleanup function
    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mouseleave', handleMouseUp);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  return {
    renderTextOverlays,
    addTextInteractivity
  };
}