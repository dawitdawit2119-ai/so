import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { prepareForHtml2Canvas } from "@/shared/utils/chartExportUtils";

const PRESERVE_COLOR_SELECTORS =
  ".chart-container, .recharts-wrapper, .recharts-surface, svg, .color-preserve";

const prepareCloneForCapture = (originalNode: HTMLElement) => {
  const dashboardClone = originalNode.cloneNode(true) as HTMLElement;

  dashboardClone
    .querySelectorAll("[data-export-exclude]")
    .forEach((el) => el.remove());

  dashboardClone
    .querySelectorAll(PRESERVE_COLOR_SELECTORS)
    .forEach((el) => el.classList.add("keep-color"));

  const styleTag = document.createElement("style");
  styleTag.textContent = `
    * {
      color: #000 !important;
      background-color: #fff !important;
      border-color: #d1d5db !important;
    }
    .keep-color,
    .keep-color * {
      color: unset !important;
      background-color: unset !important;
      border-color: unset !important;
      fill: unset !important;
      stroke: unset !important;
    }
    .keep-color svg,
    .keep-color svg * {
      fill: unset !important;
      stroke: unset !important;
    }
  `;
  dashboardClone.appendChild(styleTag);

  dashboardClone.style.position = "absolute";
  dashboardClone.style.top = "-10000px";
  dashboardClone.style.left = "0";
  dashboardClone.style.width = `${originalNode.offsetWidth}px`;
  dashboardClone.style.zIndex = "10000";
  document.body.appendChild(dashboardClone);

  return dashboardClone;
};

export const exportDashboardToPdf = async (
  element: HTMLElement,
  filename: string,
) => {
  const dashboardClone = prepareCloneForCapture(element);

  // Patch oklch CSS vars and inline SVG presentation attribute CSS variables
  // so html2canvas can render Recharts SVG fills correctly.
  const patch = prepareForHtml2Canvas(dashboardClone);

  try {
    const canvas = await html2canvas(dashboardClone, {
      useCORS: true,
      backgroundColor: "#ffffff",
      scale: 2,
      logging: false,
    });

    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const imgData = canvas.toDataURL("image/png");

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(filename);
  } finally {
    patch.restore();
    if (dashboardClone.parentNode) {
      dashboardClone.parentNode.removeChild(dashboardClone);
    }
  }
};

export const printDashboard = (element: HTMLElement) => {
  const style = document.createElement("style");
  style.innerHTML = `
    @media print {
      body * { visibility: hidden; }
      #okr-dashboard-print-container,
      #okr-dashboard-print-container * { visibility: visible; }
      #okr-dashboard-print-container {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
      }
      .chart-container { page-break-inside: avoid; }
    }
  `;
  document.head.appendChild(style);

  const printContainer = document.createElement("div");
  printContainer.id = "okr-dashboard-print-container";

  const clone = element.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll("[data-export-exclude]")
    .forEach((el) => el.remove());
  printContainer.appendChild(clone);
  document.body.appendChild(printContainer);

  window.print();

  setTimeout(() => {
    printContainer.remove();
    style.remove();
  }, 500);
};
