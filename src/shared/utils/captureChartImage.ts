export async function captureChartToPng(
  container: HTMLElement | null,
  scale = 2
): Promise<string | undefined> {
  if (!container) return undefined;

  const svg = container.querySelector("svg") as SVGSVGElement | null;
  if (!svg) return undefined;

  const rect = svg.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  if (width < 10 || height < 10) return undefined;

  const cloned = svg.cloneNode(true) as SVGSVGElement;
  cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  cloned.setAttribute("width", String(width));
  cloned.setAttribute("height", String(height));
  cloned.setAttribute("viewBox", cloned.getAttribute("viewBox") || `0 0 ${width} ${height}`);

  // Copiar estilos computados clave a textos y trazos para que no se pierdan fuera del DOM
  const origEls = svg.querySelectorAll("text, tspan, path, line, rect, circle, polygon");
  const clonedEls = cloned.querySelectorAll("text, tspan, path, line, rect, circle, polygon");

  origEls.forEach((orig, idx) => {
    const target = clonedEls[idx] as SVGElement | undefined;
    if (!target) return;
    const cs = window.getComputedStyle(orig);

    if (target.tagName === "text" || target.tagName === "tspan") {
      if (cs.fill && cs.fill !== "none") target.setAttribute("fill", cs.fill);
      if (cs.fontSize) target.setAttribute("font-size", cs.fontSize);
      if (cs.fontWeight) target.setAttribute("font-weight", cs.fontWeight);
      target.setAttribute("font-family", "Helvetica, Arial, sans-serif");
    } else {
      if (cs.stroke && cs.stroke !== "none" && !target.getAttribute("stroke")) {
        target.setAttribute("stroke", cs.stroke);
      }
      if (cs.fill && cs.fill !== "none" && !target.getAttribute("fill")) {
        target.setAttribute("fill", cs.fill);
      }
    }
  });

  const xml = new XMLSerializer().serializeToString(cloned);
  const svgBlob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  const blobUrl = URL.createObjectURL(svgBlob);

  try {
    return await new Promise<string | undefined>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = width * scale;
        canvas.height = height * scale;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(blobUrl);
          resolve(undefined);
          return;
        }

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, width, height);

        URL.revokeObjectURL(blobUrl);
        resolve(canvas.toDataURL("image/png", 0.95));
      };
      img.onerror = () => {
        URL.revokeObjectURL(blobUrl);
        resolve(undefined);
      };
      img.src = blobUrl;
    });
  } catch {
    URL.revokeObjectURL(blobUrl);
    return undefined;
  }
}