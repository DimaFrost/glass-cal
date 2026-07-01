import { ReactElement } from 'react';
import { createPortal } from 'react-dom';

/**
 * Render a dragging element into document.body.
 *
 * Glass cards use backdrop-filter, which makes them the containing block for
 * position:fixed descendants — the drag clone would be offset by the card's
 * position. Portaling the clone to <body> keeps its coordinates viewport-based.
 */
export function portalWhenDragging(isDragging: boolean, node: ReactElement): ReactElement {
  return isDragging ? createPortal(node, document.body) : node;
}
