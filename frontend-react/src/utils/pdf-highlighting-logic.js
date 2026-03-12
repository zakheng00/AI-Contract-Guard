/**
 * PDF Highlighting Logic
 * Utilities for highlighting text regions in PDFs based on risk analysis results
 */

/**
 * Extract page number and text coordinates from risk data
 * @param {Object} risk - Risk object with location information
 * @returns {Object} - Page number and coordinates for highlighting
 */
export function extractHighlightCoordinates(risk) {
  if (!risk.location) {
    return null;
  }

  const { page, x, y, width, height } = risk.location;
  return {
    page: page || 1,
    bbox: { x, y, width, height },
  };
}

/**
 * Scroll to specific page and position in PDF viewer
 * @param {number} pageNumber - Target page number
 * @param {Object} coordinates - Optional x, y coordinates
 */
export function scrollToPdfLocation(pageNumber, coordinates = {}) {
  // This would integrate with react-pdf viewer
  // Implementation depends on specific viewer library
  const event = new CustomEvent('scrollToPdf', {
    detail: { pageNumber, coordinates },
  });
  window.dispatchEvent(event);
}

/**
 * Generate highlight regions array for a specific page
 * @param {Array} risks - Array of risk objects
 * @param {number} pageNumber - Current page number
 * @returns {Array} - Highlight regions for the page
 */
export function getHighlightsForPage(risks, pageNumber) {
  if (!risks || !Array.isArray(risks)) {
    return [];
  }

  return risks
    .filter((risk) => risk.location?.page === pageNumber)
    .map((risk) => ({
      id: risk.clause_name,
      bbox: risk.location,
      color: getRiskColor(risk.status),
      severity: risk.status,
    }));
}

/**
 * Get color for risk level
 * @param {string} status - Risk status (Pass, Warning, Risk)
 * @returns {string} - RGB color string
 */
export function getRiskColor(status) {
  switch (status) {
    case 'Pass':
      return 'rgb(34, 197, 94, 0.2)'; // Green with opacity
    case 'Warning':
      return 'rgb(234, 179, 8, 0.2)'; // Yellow with opacity
    case 'Risk':
      return 'rgb(239, 68, 68, 0.2)'; // Red with opacity
    default:
      return 'rgb(59, 130, 246, 0.2)'; // Blue with opacity
  }
}

/**
 * Convert PDF coordinates to viewport coordinates
 * @param {number} pdfX - X coordinate in PDF space
 * @param {number} pdfY - Y coordinate in PDF space
 * @param {number} scale - Current zoom scale
 * @returns {Object} - Converted coordinates
 */
export function convertPdfToViewport(pdfX, pdfY, scale = 1) {
  return {
    x: pdfX * scale,
    y: pdfY * scale,
  };
}

/**
 * Create annotation markup for text region
 * @param {Array} risks - Risk objects
 * @param {number} pageNumber - Current page
 * @returns {string} - SVG or canvas markup
 */
export function createAnnotationMarkup(risks, pageNumber) {
  const highlights = getHighlightsForPage(risks, pageNumber);

  if (highlights.length === 0) return '';

  const svgElements = highlights
    .map(
      (highlight, idx) =>
        `<rect 
          key="${idx}"
          x="${highlight.bbox.x}" 
          y="${highlight.bbox.y}" 
          width="${highlight.bbox.width}" 
          height="${highlight.bbox.height}"
          fill="${highlight.color}"
          opacity="0.3"
          stroke="${highlight.color.replace('0.2', '0.8')}"
          stroke-width="1"
        />`
    )
    .join('\n');

  return `<svg>${svgElements}</svg>`;
}
