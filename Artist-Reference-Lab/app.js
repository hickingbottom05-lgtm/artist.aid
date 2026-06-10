const acceptedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const acceptedExtensions = new Set(["jpg", "jpeg", "png", "webp"]);
const maxCanvasPixels = 12000000;
const maxCanvasSide = 4096;

const canvas = document.getElementById("referenceCanvas");
const context = canvas.getContext("2d");
const imageLayerCanvas = document.createElement("canvas");
const imageLayerContext = imageLayerCanvas.getContext("2d");
const emptyState = document.getElementById("emptyState");
const imageUpload = document.getElementById("imageUpload");
const errorMessage = document.getElementById("errorMessage");
const uploadButtonText = document.getElementById("uploadButtonText");
const currentImageInfo = document.getElementById("currentImageInfo");
const previewWrap = document.querySelector(".preview-wrap");
const controlPanel = document.querySelector(".control-panel");
const zoomOutButton = document.getElementById("zoomOutButton");
const zoomInButton = document.getElementById("zoomInButton");
const fitZoomButton = document.getElementById("fitZoomButton");
const actualSizeButton = document.getElementById("actualSizeButton");
const zoomDisplay = document.getElementById("zoomDisplay");
const mirrorButton = document.getElementById("mirrorButton");
const rotateLeftButton = document.getElementById("rotateLeftButton");
const rotateRightButton = document.getElementById("rotateRightButton");
const brightnessSlider = document.getElementById("brightnessSlider");
const brightnessValue = document.getElementById("brightnessValue");
const contrastSlider = document.getElementById("contrastSlider");
const contrastValue = document.getElementById("contrastValue");
const grayscaleToggle = document.getElementById("grayscaleToggle");
const resetButton = document.getElementById("resetButton");
const downloadButton = document.getElementById("downloadButton");
const valueModeButtons = Array.from(document.querySelectorAll(".value-mode-button"));
const shapeModeButtons = Array.from(document.querySelectorAll(".shape-mode-button"));
const detailStrengthSlider = document.getElementById("detailStrengthSlider");
const detailStrengthValue = document.getElementById("detailStrengthValue");
const defaultDetailStrength = 50;
const envelopeSimplificationSlider = document.getElementById("envelopeSimplificationSlider");
const envelopeSimplificationValue = document.getElementById("envelopeSimplificationValue");
const defaultEnvelopeSimplification = 50;
const gridModeButtons = Array.from(document.querySelectorAll(".grid-mode-button"));
const gridColorButtons = Array.from(document.querySelectorAll(".grid-color-button"));
const gridSizeSlider = document.getElementById("gridSizeSlider");
const gridSizeValue = document.getElementById("gridSizeValue");
const gridOpacitySlider = document.getElementById("gridOpacitySlider");
const gridOpacityValue = document.getElementById("gridOpacityValue");
const defaultGridSize = 80;
const defaultGridOpacity = 55;
const defaultGridColor = "black";
const drawModeToggle = document.getElementById("drawModeToggle");
const markupToolButtons = Array.from(document.querySelectorAll(".markup-tool-button"));
const markupColorButtons = Array.from(document.querySelectorAll(".markup-color-button"));
const lineThicknessSlider = document.getElementById("lineThicknessSlider");
const lineThicknessValue = document.getElementById("lineThicknessValue");
const guidelineOpacitySlider = document.getElementById("guidelineOpacitySlider");
const guidelineOpacityValue = document.getElementById("guidelineOpacityValue");
const hideOriginalToggle = document.getElementById("hideOriginalToggle");
const imageOpacitySlider = document.getElementById("imageOpacitySlider");
const imageOpacityValue = document.getElementById("imageOpacityValue");
const undoGuidelineButton = document.getElementById("undoGuidelineButton");
const clearGuidelinesButton = document.getElementById("clearGuidelinesButton");
const toggleGuidelinesButton = document.getElementById("toggleGuidelinesButton");
const deleteSelectedLineButton = document.getElementById("deleteSelectedLineButton");
const paletteSizeButtons = Array.from(document.querySelectorAll(".palette-size-button"));
const extractPaletteButton = document.getElementById("extractPaletteButton");
const paintMediumSelect = document.getElementById("paintMediumSelect");
const paletteSwatches = document.getElementById("paletteSwatches");
const toolSections = Array.from(document.querySelectorAll(".tool-section"));
const toolSectionHeaders = Array.from(document.querySelectorAll(".tool-section-header"));
const collapseAllButton = document.getElementById("collapseAllButton");
const expandAllButton = document.getElementById("expandAllButton");
const startTutorialButton = document.getElementById("startTutorialButton");
const helpPopup = document.getElementById("helpPopup");
const helpTitle = document.getElementById("helpTitle");
const helpText = document.getElementById("helpText");
const helpCloseButton = document.getElementById("helpCloseButton");
const tutorialControls = document.getElementById("tutorialControls");
const tutorialBackButton = document.getElementById("tutorialBackButton");
const tutorialNextButton = document.getElementById("tutorialNextButton");
const tutorialCloseButton = document.getElementById("tutorialCloseButton");
const defaultMarkupTool = "freehand";
const defaultMarkupColor = "red";
const defaultLineThickness = 4;
const defaultGuidelineOpacity = 85;
const defaultImageOpacity = 100;
const defaultPaletteSize = 5;
const defaultPaintMedium = "oil";
let activeHelpTarget = null;
let activeTutorialIndex = null;
let helpReturnFocus = null;

const helpTopics = {
  upload: {
    title: "Image Upload",
    text:
      "Upload a JPG, PNG, or WebP reference image. Once loaded, the tools below can help you study values, edges, shapes, grids, guidelines, colors, and paint mixing.",
    section: "upload",
    selector: '[data-tool-section="upload"]',
  },
  adjustments: {
    title: "Basic Image Adjustments",
    text:
      "Use these controls to mirror, rotate, brighten, add contrast, grayscale, reset, or download the processed reference. These are useful for checking proportions and simplifying what you see.",
    section: "adjustments",
    selector: '[data-tool-section="adjustments"]',
  },
  value: {
    title: "Value Simplifier",
    text:
      "Break the image into 2-5 value groups. This helps you see big light and shadow masses before worrying about details.",
    section: "value",
    selector: '[data-tool-section="value"]',
  },
  shape: {
    title: "Shape / Edge Simplifier",
    text:
      "Use edge and shape modes to simplify visual information. This helps you study contours, structure, and important boundaries.",
    section: "shape",
    selector: '[data-tool-section="shape"]',
  },
  envelope: {
    title: "Envelope Mode",
    text:
      "Envelope Mode helps you see the large outside shape and major angle changes of the subject. Use it as a drawing aid for blocking in portraits, figures, and objects. It is not perfect subject detection.",
    section: "shape",
    selector: '[data-shape-mode="envelope"]',
  },
  grid: {
    title: "Grid Overlays",
    text: "Turn on grids or guide patterns to compare spacing, placement, angles, and proportions.",
    section: "grid",
    selector: '[data-tool-section="grid"]',
  },
  guidelines: {
    title: "Guideline / Markup Tool",
    text:
      "Draw freehand, straight, or curved construction lines over the reference. Use this for envelope lines, face mapping, rhythms, landmarks, and proportion checks.",
    section: "guidelines",
    selector: '[data-tool-section="guidelines"]',
  },
  hideOriginal: {
    title: "Hide Original Image",
    text: "Hide the photo so you can study only your guides, grid, or simplified structure.",
    section: "guidelines",
    selector: 'label[for="hideOriginalToggle"]',
  },
  imageOpacity: {
    title: "Image Opacity",
    text: "Lower the image opacity so your guidelines and construction marks are easier to see.",
    section: "guidelines",
    selector: 'label[for="imageOpacitySlider"]',
  },
  palette: {
    title: "Color Palette Extractor",
    text:
      "Extract key colors from the processed image. Swatches include HEX, RGB, value labels, and temperature labels.",
    section: "palette",
    selector: '[data-tool-section="palette"]',
  },
  mixing: {
    title: "Paint Mixing Suggestions",
    text:
      "Choose a medium to get approximate starting mixes for each swatch. These are not exact formulas, but they help you begin mixing.",
    section: "palette",
    selector: 'label[for="paintMediumSelect"]',
  },
  download: {
    title: "Download Processed Image",
    text:
      "Download the current processed reference image. This is useful if you want to save a simplified version for drawing or painting practice.",
    section: "export",
    selector: "#downloadButton",
  },
};

const tutorialSteps = [
  "upload",
  "adjustments",
  "value",
  "shape",
  "envelope",
  "grid",
  "guidelines",
  "hideOriginal",
  "palette",
  "mixing",
  "download",
];
const defaultZoomLevel = 1;
const minZoomLevel = 0.25;
const maxZoomLevel = 4;
const zoomStep = 0.25;

const imageState = {
  originalImage: null,
  fileName: "",
  sourceWidth: 0,
  sourceHeight: 0,
  rotation: 0,
  mirrored: false,
  brightness: 0,
  contrast: 0,
  grayscale: false,
  valueMode: "normal",
  shapeMode: "off",
  detailStrength: defaultDetailStrength,
  envelopeSimplification: defaultEnvelopeSimplification,
  gridMode: "off",
  gridSize: defaultGridSize,
  gridOpacity: defaultGridOpacity,
  gridColor: defaultGridColor,
  drawMode: false,
  markupTool: defaultMarkupTool,
  markupColor: defaultMarkupColor,
  lineThickness: defaultLineThickness,
  guidelineOpacity: defaultGuidelineOpacity,
  hideOriginalImage: false,
  imageOpacity: defaultImageOpacity,
  imageOpacityBeforeHide: defaultImageOpacity,
  guidelinesVisible: true,
  guidelineStrokes: [],
  paletteSize: defaultPaletteSize,
  paletteColors: [],
  paintMedium: defaultPaintMedium,
  zoomLevel: defaultZoomLevel,
  zoomMode: "fit",
  activeGuidelineStroke: null,
  selectedGuidelineIndex: null,
  activeLineEdit: null,
  activePointerId: null,
  showSelectionOverlay: true,
};

function prepareToolSectionHeaders() {
  toolSections.forEach((section) => {
    const header = section.querySelector(".tool-section-header");

    if (!header || header.querySelector("[data-section-badge]")) {
      return;
    }

    const title = header.firstElementChild;
    const caret = header.querySelector(".section-caret");
    const meta = document.createElement("span");
    const badge = document.createElement("span");

    title?.classList.add("section-title");
    meta.className = "section-meta";
    badge.className = "section-badge";
    badge.dataset.sectionBadge = "";

    meta.append(badge);

    if (caret) {
      meta.append(caret);
    }

    header.append(meta);
  });
}

function createHelpButton(helpKey, extraClass = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `help-button ${extraClass}`.trim();
  button.dataset.helpKey = helpKey;
  button.setAttribute("aria-label", `Help: ${helpTopics[helpKey].title}`);
  button.textContent = "?";
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    helpReturnFocus = button;
    showHelp(helpKey, button);
  });
  return button;
}

function wrapLabelWithHelp(label, helpKey) {
  if (!label || label.closest(".inline-help-wrap")) {
    return;
  }

  const wrapper = document.createElement("span");
  wrapper.className = "inline-help-wrap";
  label.before(wrapper);
  wrapper.append(label, createHelpButton(helpKey));
}

function prepareHelpButtons() {
  ["upload", "adjustments", "value", "shape", "grid", "guidelines", "palette", "download"].forEach(
    (helpKey) => {
      const section = getToolSection(helpTopics[helpKey].section);

      if (!section || section.querySelector(`.section-help-button[data-help-key="${helpKey}"]`)) {
        return;
      }

      section.append(createHelpButton(helpKey, "section-help-button"));
    },
  );

  const envelopeButton = document.querySelector('[data-shape-mode="envelope"]');

  if (envelopeButton && !envelopeButton.parentElement.querySelector('[data-help-key="envelope"]')) {
    envelopeButton.after(createHelpButton("envelope"));
  }

  wrapLabelWithHelp(document.querySelector('label[for="hideOriginalToggle"]'), "hideOriginal");
  wrapLabelWithHelp(document.querySelector('label[for="imageOpacitySlider"]'), "imageOpacity");
  wrapLabelWithHelp(document.querySelector('label[for="paintMediumSelect"]'), "mixing");
}

const stageOneControls = [
  mirrorButton,
  rotateLeftButton,
  rotateRightButton,
  brightnessSlider,
  contrastSlider,
  grayscaleToggle,
  zoomOutButton,
  zoomInButton,
  fitZoomButton,
  actualSizeButton,
  ...valueModeButtons,
  ...shapeModeButtons,
  detailStrengthSlider,
  envelopeSimplificationSlider,
  ...gridModeButtons,
  gridSizeSlider,
  gridOpacitySlider,
  ...gridColorButtons,
  drawModeToggle,
  ...markupToolButtons,
  ...markupColorButtons,
  lineThicknessSlider,
  guidelineOpacitySlider,
  hideOriginalToggle,
  imageOpacitySlider,
  undoGuidelineButton,
  clearGuidelinesButton,
  toggleGuidelinesButton,
  deleteSelectedLineButton,
  ...paletteSizeButtons,
  extractPaletteButton,
  paintMediumSelect,
  resetButton,
  downloadButton,
];

function hasLoadedImage() {
  return Boolean(imageState.originalImage);
}

function updateEmptyStateVisibility() {
  const shouldShowEmptyState = !hasLoadedImage();
  previewWrap.classList.toggle("has-image", !shouldShowEmptyState);
  previewWrap.classList.toggle("no-image", shouldShowEmptyState);
  emptyState.hidden = !shouldShowEmptyState;
  emptyState.classList.toggle("is-hidden", !shouldShowEmptyState);
}

function setControlsEnabled(isEnabled) {
  stageOneControls.forEach((control) => {
    control.disabled = !isEnabled;
  });
  updateGridControlAvailability(isEnabled);
  updateMarkupControlAvailability(isEnabled);
  updateEnvelopeControlAvailability(isEnabled);
  updateEmptyStateVisibility();
}

function setError(message) {
  errorMessage.textContent = message;
}

function clampZoom(level) {
  return Math.max(minZoomLevel, Math.min(maxZoomLevel, level));
}

function updateZoomDisplay() {
  const percent = Math.round(imageState.zoomLevel * 100);
  zoomDisplay.textContent = `${percent}%`;
}

function applyCanvasZoom() {
  if (!hasLoadedImage() || !canvas.width || !canvas.height) {
    updateZoomDisplay();
    return;
  }

  canvas.style.width = `${Math.max(1, Math.round(canvas.width * imageState.zoomLevel))}px`;
  canvas.style.height = `${Math.max(1, Math.round(canvas.height * imageState.zoomLevel))}px`;
  updateZoomDisplay();
}

function setZoom(level, mode = "manual") {
  imageState.zoomLevel = clampZoom(level);
  imageState.zoomMode = mode;
  applyCanvasZoom();
}

function fitToView() {
  if (!hasLoadedImage() || !canvas.width || !canvas.height) {
    return;
  }

  const availableWidth = Math.max(1, previewWrap.clientWidth - 36);
  const availableHeight = Math.max(1, previewWrap.clientHeight - 36);
  const fitLevel = Math.min(availableWidth / canvas.width, availableHeight / canvas.height);
  setZoom(fitLevel, "fit");
}

function resetZoom() {
  imageState.zoomMode = "fit";

  if (hasLoadedImage() && canvas.width && canvas.height) {
    fitToView();
  } else {
    imageState.zoomLevel = defaultZoomLevel;
    updateZoomDisplay();
  }
}

function zoomIn() {
  setZoom(imageState.zoomLevel + zoomStep);
}

function zoomOut() {
  setZoom(imageState.zoomLevel - zoomStep);
}

function getFileExtension(fileName) {
  return fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";
}

function isAcceptedImageFile(file) {
  return acceptedTypes.has(file.type) || acceptedExtensions.has(getFileExtension(file.name));
}

function resetAdjustments() {
  imageState.rotation = 0;
  imageState.mirrored = false;
  imageState.brightness = 0;
  imageState.contrast = 0;
  imageState.grayscale = false;
  imageState.valueMode = "normal";
  imageState.shapeMode = "off";
  imageState.detailStrength = defaultDetailStrength;
  imageState.envelopeSimplification = defaultEnvelopeSimplification;
  imageState.gridMode = "off";
  imageState.gridSize = defaultGridSize;
  imageState.gridOpacity = defaultGridOpacity;
  imageState.gridColor = defaultGridColor;
  imageState.drawMode = false;
  imageState.markupTool = defaultMarkupTool;
  imageState.markupColor = defaultMarkupColor;
  imageState.lineThickness = defaultLineThickness;
  imageState.guidelineOpacity = defaultGuidelineOpacity;
  imageState.hideOriginalImage = false;
  imageState.imageOpacity = defaultImageOpacity;
  imageState.imageOpacityBeforeHide = defaultImageOpacity;
  imageState.guidelinesVisible = true;
  imageState.guidelineStrokes = [];
  imageState.paletteSize = defaultPaletteSize;
  imageState.paletteColors = [];
  imageState.paintMedium = defaultPaintMedium;
  imageState.zoomLevel = defaultZoomLevel;
  imageState.zoomMode = "fit";
  imageState.activeGuidelineStroke = null;
  imageState.selectedGuidelineIndex = null;
  imageState.activeLineEdit = null;
  imageState.activePointerId = null;
  imageState.showSelectionOverlay = true;

  brightnessSlider.value = "0";
  contrastSlider.value = "0";
  grayscaleToggle.checked = false;
  detailStrengthSlider.value = String(defaultDetailStrength);
  envelopeSimplificationSlider.value = String(defaultEnvelopeSimplification);
  gridSizeSlider.value = String(defaultGridSize);
  gridOpacitySlider.value = String(defaultGridOpacity);
  lineThicknessSlider.value = String(defaultLineThickness);
  guidelineOpacitySlider.value = String(defaultGuidelineOpacity);
  hideOriginalToggle.checked = false;
  imageOpacitySlider.value = String(defaultImageOpacity);
  brightnessValue.textContent = "0";
  contrastValue.textContent = "0";
  detailStrengthValue.textContent = String(defaultDetailStrength);
  envelopeSimplificationValue.textContent = String(defaultEnvelopeSimplification);
  gridSizeValue.textContent = String(defaultGridSize);
  gridOpacityValue.textContent = String(defaultGridOpacity);
  lineThicknessValue.textContent = String(defaultLineThickness);
  guidelineOpacityValue.textContent = String(defaultGuidelineOpacity);
  imageOpacityValue.textContent = `${defaultImageOpacity}%`;
  paintMediumSelect.value = defaultPaintMedium;
  updateValueModeButtons();
  updateShapeModeButtons();
  updateGridModeButtons();
  updateGridColorButtons();
  updateGridControlAvailability();
  updateEnvelopeControlAvailability();
  updateMarkupControls();
  updatePaletteSizeButtons();
  renderPaletteSwatches();
  updateToolSectionStates();
  resetZoom();
}

function getToolSection(name) {
  return toolSections.find((section) => section.dataset.toolSection === name);
}

function setToolSectionOpen(name, isOpen) {
  const section = getToolSection(name);

  if (!section) {
    return;
  }

  section.classList.toggle("collapsed", !isOpen);
  section.querySelector(".tool-section-header")?.setAttribute("aria-expanded", String(isOpen));
}

function isToolSectionOpen(name) {
  return !getToolSection(name)?.classList.contains("collapsed");
}

function setToolSectionActive(name, isActive) {
  const section = getToolSection(name);

  if (!section) {
    return;
  }

  section.classList.toggle("active-tool-section", isActive);
}

function setSectionBadge(name, label) {
  const badge = getToolSection(name)?.querySelector("[data-section-badge]");

  if (!badge) {
    return;
  }

  badge.textContent = label || "";
}

function clearHelpHighlight() {
  document.querySelectorAll(".tutorial-highlight").forEach((element) => {
    element.classList.remove("tutorial-highlight");
  });
}

function closeHelp() {
  const returnTarget = helpReturnFocus;
  helpPopup.hidden = true;
  activeHelpTarget = null;
  activeTutorialIndex = null;
  helpReturnFocus = null;
  tutorialControls.hidden = true;
  clearHelpHighlight();

  if (returnTarget && typeof returnTarget.focus === "function") {
    returnTarget.focus({ preventScroll: true });
  }
}

function clampToViewport(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function placeHelpPopup(target) {
  const targetRect = target.getBoundingClientRect();
  const popupRect = helpPopup.getBoundingClientRect();
  const gap = 10;
  const maxLeft = Math.max(gap, window.innerWidth - popupRect.width - gap);
  const maxTop = Math.max(gap, window.innerHeight - popupRect.height - gap);
  let left = targetRect.right + gap;
  let top = targetRect.top;

  if (left + popupRect.width > window.innerWidth - gap) {
    left = targetRect.left - popupRect.width - gap;
  }

  if (left < gap) {
    left = Math.min(window.innerWidth - popupRect.width - gap, gap);
    top = targetRect.bottom + gap;
  }

  if (top + popupRect.height > window.innerHeight - gap) {
    top = window.innerHeight - popupRect.height - gap;
  }

  helpPopup.style.left = `${clampToViewport(left, gap, maxLeft)}px`;
  helpPopup.style.top = `${clampToViewport(top, gap, maxTop)}px`;
}

function getHelpTarget(helpKey) {
  const topic = helpTopics[helpKey];
  return document.querySelector(topic.selector) || getToolSection(topic.section);
}

function showHelp(helpKey, preferredTarget = null, isTutorial = false) {
  const topic = helpTopics[helpKey];

  if (!topic) {
    return;
  }

  if (!isTutorial) {
    activeTutorialIndex = null;
  }

  if (topic.section) {
    setToolSectionOpen(topic.section, true);
  }

  const target = preferredTarget || getHelpTarget(helpKey);

  if (!target) {
    return;
  }

  clearHelpHighlight();
  activeHelpTarget = target;
  helpTitle.textContent = topic.title;
  helpText.textContent = topic.text;
  tutorialControls.hidden = !isTutorial;
  helpPopup.hidden = false;
  target.classList.add("tutorial-highlight");
  target.scrollIntoView({ block: "nearest", inline: "nearest" });
  requestAnimationFrame(() => {
    placeHelpPopup(target);
    (isTutorial ? tutorialNextButton : helpCloseButton).focus({ preventScroll: true });
  });

  if (isTutorial) {
    tutorialBackButton.disabled = activeTutorialIndex === 0;
    tutorialNextButton.textContent =
      activeTutorialIndex === tutorialSteps.length - 1 ? "Done" : "Next";
  }
}

function showTutorialStep(index) {
  activeTutorialIndex = Math.max(0, Math.min(tutorialSteps.length - 1, index));
  showHelp(tutorialSteps[activeTutorialIndex], null, true);
}

function startTutorial() {
  helpReturnFocus = startTutorialButton;
  showTutorialStep(0);
}

function repositionActiveHelp() {
  if (!helpPopup.hidden && activeHelpTarget) {
    placeHelpPopup(activeHelpTarget);
  }
}

function getValueModeLabel() {
  return imageState.valueMode === "normal" ? "" : `${imageState.valueMode} Values`;
}

function getShapeModeLabel() {
  const labels = {
    "edge-map": "Edge Map",
    "soft-contours": "Soft Contours",
    "posterized-shapes": "Posterized",
    envelope: "Envelope",
  };

  return labels[imageState.shapeMode] || "";
}

function getGridModeLabel() {
  const labels = {
    "square-grid": "Square Grid",
    "rule-of-thirds": "Thirds",
    "diagonal-guides": "Diagonals",
  };

  return labels[imageState.gridMode] || "";
}

function getGuidelineBadgeLabel() {
  if (imageState.hideOriginalImage) {
    return "Image Hidden";
  }

  if (imageState.imageOpacity < defaultImageOpacity) {
    return "Image Faded";
  }

  if (imageState.drawMode) {
    return "Draw On";
  }

  if (!imageState.guidelinesVisible && imageState.guidelineStrokes.length > 0) {
    return "Hidden";
  }

  if (imageState.guidelineStrokes.length > 0) {
    return `${imageState.guidelineStrokes.length} Guide${imageState.guidelineStrokes.length === 1 ? "" : "s"}`;
  }

  return "";
}

function getPaletteBadgeLabel() {
  return imageState.paletteColors.length > 0 ? `${imageState.paletteColors.length} Colors` : "";
}

function getAdjustmentBadgeLabel() {
  return imageState.mirrored ||
    imageState.rotation !== 0 ||
    imageState.brightness !== 0 ||
    imageState.contrast !== 0 ||
    imageState.grayscale
    ? "Adjusted"
    : "";
}

function updateUploadStatus() {
  const hasImage = hasLoadedImage();
  uploadButtonText.textContent = hasImage ? "Change Image" : "Upload image";
  currentImageInfo.hidden = !hasImage;

  if (hasImage) {
    const name = imageState.fileName || "image";
    currentImageInfo.textContent = `Current: ${name} - ${imageState.sourceWidth} x ${imageState.sourceHeight}`;
  } else {
    currentImageInfo.textContent = "";
  }
}

function updateToolSectionStates() {
  setSectionBadge("upload", hasLoadedImage() ? "Loaded" : "");
  setSectionBadge("adjustments", getAdjustmentBadgeLabel());
  setSectionBadge("value", getValueModeLabel());
  setSectionBadge("shape", getShapeModeLabel());
  setSectionBadge("grid", getGridModeLabel());
  setSectionBadge("guidelines", getGuidelineBadgeLabel());
  setSectionBadge("palette", getPaletteBadgeLabel());

  setToolSectionActive("adjustments", Boolean(getAdjustmentBadgeLabel()));
  setToolSectionActive("value", imageState.valueMode !== "normal");
  setToolSectionActive("shape", imageState.shapeMode !== "off");
  setToolSectionActive("grid", imageState.gridMode !== "off");
  setToolSectionActive(
    "guidelines",
    imageState.drawMode ||
      imageState.hideOriginalImage ||
      imageState.imageOpacity < defaultImageOpacity ||
      imageState.guidelineStrokes.length > 0 ||
      imageState.selectedGuidelineIndex !== null,
  );
  setToolSectionActive("palette", imageState.paletteColors.length > 0);
  updateUploadStatus();
}

function collapseAllToolSections() {
  toolSections.forEach((section) => {
    const name = section.dataset.toolSection;
    const shouldStayOpen = name === "upload" || (name === "guidelines" && imageState.drawMode);
    setToolSectionOpen(name, shouldStayOpen);
  });
  updateToolSectionStates();
}

function expandAllToolSections() {
  toolSections.forEach((section) => {
    setToolSectionOpen(section.dataset.toolSection, true);
  });
  updateToolSectionStates();
}

function getRotatedCanvasSize(width, height) {
  const normalizedRotation = ((imageState.rotation % 360) + 360) % 360;
  return normalizedRotation === 90 || normalizedRotation === 270
    ? { width: height, height: width }
    : { width, height };
}

function getSafeCanvasScale(width, height) {
  const sideScale = Math.min(1, maxCanvasSide / width, maxCanvasSide / height);
  const pixelScale = Math.min(1, Math.sqrt(maxCanvasPixels / (width * height)));
  return Math.min(sideScale, pixelScale);
}

function getCanvasBaseSize() {
  const scale = getSafeCanvasScale(imageState.sourceWidth, imageState.sourceHeight);
  return {
    width: Math.max(1, Math.round(imageState.sourceWidth * scale)),
    height: Math.max(1, Math.round(imageState.sourceHeight * scale)),
  };
}

function clampChannel(value) {
  return Math.max(0, Math.min(255, value));
}

function getValueLevelCount() {
  return imageState.valueMode === "normal" ? null : Number(imageState.valueMode);
}

function quantizeValue(value, levelCount) {
  if (!levelCount || levelCount < 2) {
    return value;
  }

  const step = 255 / (levelCount - 1);
  return Math.round(value / step) * step;
}

function applyValueSimplification(red, green, blue) {
  const levelCount = getValueLevelCount();

  if (!levelCount) {
    return { red, green, blue };
  }

  const luminance = 0.299 * red + 0.587 * green + 0.114 * blue;
  const value = quantizeValue(luminance, levelCount);

  return {
    red: value,
    green: value,
    blue: value,
  };
}

function applyImageAdjustments(renderContext = context, width = canvas.width, height = canvas.height) {
  if (!width || !height) {
    return;
  }

  const imageData = renderContext.getImageData(0, 0, width, height);
  const pixels = imageData.data;
  const brightness = imageState.brightness;
  const contrastFactor =
    (259 * (imageState.contrast + 255)) / (255 * (259 - imageState.contrast));

  for (let index = 0; index < pixels.length; index += 4) {
    let red = contrastFactor * (pixels[index] - 128) + 128 + brightness;
    let green = contrastFactor * (pixels[index + 1] - 128) + 128 + brightness;
    let blue = contrastFactor * (pixels[index + 2] - 128) + 128 + brightness;

    if (imageState.grayscale) {
      const gray = 0.299 * red + 0.587 * green + 0.114 * blue;
      red = gray;
      green = gray;
      blue = gray;
    }

    const simplified = applyValueSimplification(red, green, blue);
    red = simplified.red;
    green = simplified.green;
    blue = simplified.blue;

    pixels[index] = clampChannel(red);
    pixels[index + 1] = clampChannel(green);
    pixels[index + 2] = clampChannel(blue);
  }

  renderContext.putImageData(imageData, 0, 0);
}

function getLuminanceAt(pixels, width, x, y) {
  const index = (y * width + x) * 4;
  return 0.299 * pixels[index] + 0.587 * pixels[index + 1] + 0.114 * pixels[index + 2];
}

function getEdgeMagnitude(sourcePixels, width, height, x, y) {
  const left = getLuminanceAt(sourcePixels, width, Math.max(0, x - 1), y);
  const right = getLuminanceAt(sourcePixels, width, Math.min(width - 1, x + 1), y);
  const top = getLuminanceAt(sourcePixels, width, x, Math.max(0, y - 1));
  const bottom = getLuminanceAt(sourcePixels, width, x, Math.min(height - 1, y + 1));
  return Math.hypot(right - left, bottom - top);
}

function getDetailAmount() {
  return imageState.detailStrength / 100;
}

function applyEdgeMap(imageData) {
  const { width, height, data } = imageData;
  const sourcePixels = new Uint8ClampedArray(data);
  const detail = getDetailAmount();
  const threshold = 92 - detail * 74;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const edge = getEdgeMagnitude(sourcePixels, width, height, x, y);
      const value = edge >= threshold ? 0 : 255;
      data[index] = value;
      data[index + 1] = value;
      data[index + 2] = value;
    }
  }
}

function applySoftContours(imageData) {
  const { width, height, data } = imageData;
  const sourcePixels = new Uint8ClampedArray(data);
  const detail = getDetailAmount();
  const threshold = 110 - detail * 76;
  const softness = 60 - detail * 28;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const edge = getEdgeMagnitude(sourcePixels, width, height, x, y);
      const edgeStrength = Math.max(0, Math.min(1, (edge - threshold) / softness));
      const luminance = getLuminanceAt(sourcePixels, width, x, y);
      const value = clampChannel(luminance * 0.82 + 235 * (1 - edgeStrength) - 120 * edgeStrength);
      data[index] = value;
      data[index + 1] = value;
      data[index + 2] = value;
    }
  }
}

function getPosterizedShapeValue(sourcePixels, width, height, x, y, radius) {
  let total = 0;
  let count = 0;

  for (let offsetY = -radius; offsetY <= radius; offsetY += 1) {
    for (let offsetX = -radius; offsetX <= radius; offsetX += 1) {
      const sampleX = Math.max(0, Math.min(width - 1, x + offsetX));
      const sampleY = Math.max(0, Math.min(height - 1, y + offsetY));
      total += getLuminanceAt(sourcePixels, width, sampleX, sampleY);
      count += 1;
    }
  }

  return total / count;
}

function applyPosterizedShapes(imageData) {
  const { width, height, data } = imageData;
  const sourcePixels = new Uint8ClampedArray(data);
  const detail = getDetailAmount();
  const radius = Math.max(1, Math.round(5 - detail * 4));
  const levels = Math.max(3, Math.round(3 + detail * 5));

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const smoothedValue = getPosterizedShapeValue(sourcePixels, width, height, x, y, radius);
      const value = quantizeValue(smoothedValue, levels);
      data[index] = value;
      data[index + 1] = value;
      data[index + 2] = value;
    }
  }
}

function getEnvelopeSimplificationAmount() {
  return imageState.envelopeSimplification / 100;
}

function applyEnvelopeMode(imageData) {
  const { width, height, data } = imageData;
  const sourcePixels = new Uint8ClampedArray(data);
  const simplification = getEnvelopeSimplificationAmount();
  const radius = Math.max(1, Math.round(1 + simplification * 5));
  const threshold = 34 + simplification * 88;
  const backgroundValue = 246;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const center = getLuminanceAt(sourcePixels, width, x, y);
      const right = getLuminanceAt(sourcePixels, width, Math.min(width - 1, x + radius), y);
      const bottom = getLuminanceAt(sourcePixels, width, x, Math.min(height - 1, y + radius));
      const edge = Math.hypot(right - center, bottom - center);
      const isEnvelopeLine = edge >= threshold;
      const value = isEnvelopeLine ? 24 : backgroundValue;

      data[index] = value;
      data[index + 1] = value;
      data[index + 2] = value;
      data[index + 3] = 255;
    }
  }
}

function applyShapeSimplification(renderContext = context, width = canvas.width, height = canvas.height) {
  if (imageState.shapeMode === "off" || !width || !height) {
    return;
  }

  const imageData = renderContext.getImageData(0, 0, width, height);

  if (imageState.shapeMode === "edge-map") {
    applyEdgeMap(imageData);
  }

  if (imageState.shapeMode === "soft-contours") {
    applySoftContours(imageData);
  }

  if (imageState.shapeMode === "posterized-shapes") {
    applyPosterizedShapes(imageData);
  }

  if (imageState.shapeMode === "envelope") {
    applyEnvelopeMode(imageData);
  }

  renderContext.putImageData(imageData, 0, 0);
}

function getGridColor() {
  const colors = {
    black: "0, 0, 0",
    white: "255, 255, 255",
    red: "210, 38, 38",
    blue: "36, 91, 204",
  };

  return colors[imageState.gridColor] || colors.black;
}

function getGridStrokeStyle() {
  return `rgba(${getGridColor()}, ${imageState.gridOpacity / 100})`;
}

function prepareGridStroke(lineWidth = 1) {
  context.save();
  context.strokeStyle = getGridStrokeStyle();
  context.lineWidth = lineWidth;
  context.lineCap = "butt";
}

function finishGridStroke() {
  context.restore();
}

function drawLine(startX, startY, endX, endY) {
  context.beginPath();
  context.moveTo(startX, startY);
  context.lineTo(endX, endY);
  context.stroke();
}

function drawSquareGrid() {
  const spacing = Math.max(8, imageState.gridSize);

  prepareGridStroke(1);

  for (let x = spacing; x < canvas.width; x += spacing) {
    drawLine(Math.round(x) + 0.5, 0, Math.round(x) + 0.5, canvas.height);
  }

  for (let y = spacing; y < canvas.height; y += spacing) {
    drawLine(0, Math.round(y) + 0.5, canvas.width, Math.round(y) + 0.5);
  }

  finishGridStroke();
}

function drawRuleOfThirds() {
  prepareGridStroke(2);
  drawLine(canvas.width / 3, 0, canvas.width / 3, canvas.height);
  drawLine((canvas.width * 2) / 3, 0, (canvas.width * 2) / 3, canvas.height);
  drawLine(0, canvas.height / 3, canvas.width, canvas.height / 3);
  drawLine(0, (canvas.height * 2) / 3, canvas.width, (canvas.height * 2) / 3);
  finishGridStroke();
}

function drawDiagonalGuides() {
  prepareGridStroke(2);
  drawLine(0, 0, canvas.width, canvas.height);
  drawLine(canvas.width, 0, 0, canvas.height);
  drawLine(canvas.width / 2, 0, canvas.width / 2, canvas.height);
  drawLine(0, canvas.height / 2, canvas.width, canvas.height / 2);
  finishGridStroke();
}

function drawGridOverlay() {
  if (imageState.gridMode === "off" || !canvas.width || !canvas.height) {
    return;
  }

  if (imageState.gridMode === "square-grid") {
    drawSquareGrid();
  }

  if (imageState.gridMode === "rule-of-thirds") {
    drawRuleOfThirds();
  }

  if (imageState.gridMode === "diagonal-guides") {
    drawDiagonalGuides();
  }
}

function getMarkupColor() {
  const colors = {
    red: "210, 38, 38",
    blue: "36, 91, 204",
    black: "0, 0, 0",
    white: "255, 255, 255",
  };

  return colors[imageState.markupColor] || colors.red;
}

function getMarkupStrokeStyle(stroke) {
  const colors = {
    red: "210, 38, 38",
    blue: "36, 91, 204",
    black: "0, 0, 0",
    white: "255, 255, 255",
  };
  const color = colors[stroke.color] || getMarkupColor();
  return `rgba(${color}, ${stroke.opacity / 100})`;
}

function getCanvasPointerPosition(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function transformBasePointToCanvas(point) {
  const baseSize = getCanvasBaseSize();
  const angle = (imageState.rotation * Math.PI) / 180;
  const baseX = point.x * baseSize.width - baseSize.width / 2;
  const baseY = point.y * baseSize.height - baseSize.height / 2;
  const rotatedX = baseX * Math.cos(angle) - baseY * Math.sin(angle);
  const rotatedY = baseX * Math.sin(angle) + baseY * Math.cos(angle);
  const mirroredX = imageState.mirrored ? -rotatedX : rotatedX;

  return {
    x: canvas.width / 2 + mirroredX,
    y: canvas.height / 2 + rotatedY,
  };
}

function transformCanvasPointToBase(point) {
  const baseSize = getCanvasBaseSize();
  const angle = (imageState.rotation * Math.PI) / 180;
  let x = point.x - canvas.width / 2;
  const y = point.y - canvas.height / 2;

  if (imageState.mirrored) {
    x = -x;
  }

  const baseX = x * Math.cos(-angle) - y * Math.sin(-angle);
  const baseY = x * Math.sin(-angle) + y * Math.cos(-angle);

  return {
    x: Math.max(0, Math.min(1, (baseX + baseSize.width / 2) / baseSize.width)),
    y: Math.max(0, Math.min(1, (baseY + baseSize.height / 2) / baseSize.height)),
  };
}

function createGuidelineStroke(point) {
  const points = imageState.markupTool === "freehand" ? [point] : [point, point];

  return {
    type: imageState.markupTool === "curved" ? "curve" : imageState.markupTool,
    tool: imageState.markupTool,
    color: imageState.markupColor,
    thickness: imageState.lineThickness,
    opacity: imageState.guidelineOpacity,
    points,
    controlPoint:
      imageState.markupTool === "curved"
        ? createCurvedGuidelineControlPoint(point, point)
        : null,
  };
}

function resetActiveGuidelineInteraction() {
  imageState.activeGuidelineStroke = null;
  imageState.activeLineEdit = null;
  imageState.activePointerId = null;
}

function releaseCanvasPointer(pointerId) {
  if (!canvas.releasePointerCapture) {
    return;
  }

  try {
    canvas.releasePointerCapture(pointerId);
  } catch {
    // Some browsers release capture automatically after cancel/leave.
  }
}

function isEditableStraightLine(stroke) {
  return stroke?.tool === "straight" && stroke.points.length >= 2;
}

function isSelectableCurvedLine(stroke) {
  return stroke?.tool === "curved" && stroke.points.length >= 2 && stroke.controlPoint;
}

function isSelectableGuideline(stroke) {
  return isEditableStraightLine(stroke) || isSelectableCurvedLine(stroke);
}

function createCurvedGuidelineControlPoint(start, end) {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const distance = Math.hypot(deltaX, deltaY);

  if (!distance) {
    return { ...start };
  }

  const bowAmount = Math.min(0.18, distance * 0.28);
  const normalX = -deltaY / distance;
  const normalY = deltaX / distance;

  return {
    x: Math.max(0, Math.min(1, (start.x + end.x) / 2 + normalX * bowAmount)),
    y: Math.max(0, Math.min(1, (start.y + end.y) / 2 + normalY * bowAmount)),
  };
}

function getQuadraticPoint(start, control, end, amount) {
  const inverse = 1 - amount;

  return {
    x: inverse * inverse * start.x + 2 * inverse * amount * control.x + amount * amount * end.x,
    y: inverse * inverse * start.y + 2 * inverse * amount * control.y + amount * amount * end.y,
  };
}

function drawCurvedGuideline(stroke) {
  const start = transformBasePointToCanvas(stroke.points[0]);
  const end = transformBasePointToCanvas(stroke.points[stroke.points.length - 1]);
  const control = transformBasePointToCanvas(stroke.controlPoint);

  context.moveTo(start.x, start.y);
  context.quadraticCurveTo(control.x, control.y, end.x, end.y);
}

function drawGuidelineStroke(stroke) {
  if (stroke.points.length < 1) {
    return;
  }

  const points = stroke.points.map(transformBasePointToCanvas);
  context.save();
  context.strokeStyle = getMarkupStrokeStyle(stroke);
  context.lineWidth = stroke.thickness;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);

  if (stroke.tool === "curved" && points.length > 1 && stroke.controlPoint) {
    drawCurvedGuideline(stroke);
  } else if (stroke.tool === "straight" && points.length > 1) {
    context.lineTo(points[points.length - 1].x, points[points.length - 1].y);
  } else {
    points.slice(1).forEach((point) => {
      context.lineTo(point.x, point.y);
    });
  }

  context.stroke();
  context.restore();
}

function drawSelectionHandles() {
  if (
    !imageState.showSelectionOverlay ||
    !imageState.guidelinesVisible ||
    imageState.selectedGuidelineIndex === null
  ) {
    return;
  }

  const stroke = imageState.guidelineStrokes[imageState.selectedGuidelineIndex];

  if (!isSelectableGuideline(stroke)) {
    return;
  }

  if (isSelectableCurvedLine(stroke)) {
    drawCurveEditingHandles(stroke);
    return;
  }

  drawStraightLineEditingHandles(stroke);
}

function prepareEditingHandleStyle() {
  context.save();
  context.strokeStyle = "rgba(20, 108, 104, 0.95)";
  context.fillStyle = "rgba(255, 255, 255, 0.95)";
  context.lineWidth = 2;
}

function drawEditingHandle(point, radius = 7) {
  context.beginPath();
  context.arc(point.x, point.y, radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
}

function drawStraightLineEditingHandles(stroke) {
  const start = transformBasePointToCanvas(stroke.points[0]);
  const end = transformBasePointToCanvas(stroke.points[stroke.points.length - 1]);

  prepareEditingHandleStyle();
  context.setLineDash([7, 5]);
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.setLineDash([]);

  [start, end].forEach((point) => {
    drawEditingHandle(point);
  });

  context.restore();
}

function drawCurveEditingHandles(stroke) {
  const start = transformBasePointToCanvas(stroke.points[0]);
  const end = transformBasePointToCanvas(stroke.points[stroke.points.length - 1]);
  const control = transformBasePointToCanvas(stroke.controlPoint);

  prepareEditingHandleStyle();

  context.save();
  context.strokeStyle = "rgba(20, 108, 104, 0.55)";
  context.setLineDash([4, 5]);
  drawLine(start.x, start.y, control.x, control.y);
  drawLine(control.x, control.y, end.x, end.y);
  context.restore();

  context.setLineDash([7, 5]);
  context.beginPath();
  drawCurvedGuideline(stroke);
  context.stroke();
  context.setLineDash([]);

  drawEditingHandle(start);
  drawEditingHandle(end);

  context.fillStyle = "rgba(20, 108, 104, 0.95)";
  context.strokeStyle = "rgba(255, 255, 255, 0.95)";
  drawEditingHandle(control, 8);

  context.restore();
}

function drawGuidelinesOverlay() {
  if (!imageState.guidelinesVisible) {
    return;
  }

  imageState.guidelineStrokes.forEach(drawGuidelineStroke);

  if (imageState.activeGuidelineStroke) {
    drawGuidelineStroke(imageState.activeGuidelineStroke);
  }

  drawSelectionHandles();
}

function getDistanceBetweenPoints(pointA, pointB) {
  return Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y);
}

function getDistanceToLineSegment(point, start, end) {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const lengthSquared = deltaX * deltaX + deltaY * deltaY;

  if (!lengthSquared) {
    return getDistanceBetweenPoints(point, start);
  }

  const ratio = Math.max(
    0,
    Math.min(1, ((point.x - start.x) * deltaX + (point.y - start.y) * deltaY) / lengthSquared),
  );
  const projected = {
    x: start.x + ratio * deltaX,
    y: start.y + ratio * deltaY,
  };

  return getDistanceBetweenPoints(point, projected);
}

function getDistanceToCurvedGuideline(point, stroke) {
  const start = transformBasePointToCanvas(stroke.points[0]);
  const end = transformBasePointToCanvas(stroke.points[stroke.points.length - 1]);
  const control = transformBasePointToCanvas(stroke.controlPoint);
  let shortestDistance = Infinity;
  let previousPoint = start;

  for (let step = 1; step <= 24; step += 1) {
    const curvePoint = getQuadraticPoint(start, control, end, step / 24);
    shortestDistance = Math.min(
      shortestDistance,
      getDistanceToLineSegment(point, previousPoint, curvePoint),
    );
    previousPoint = curvePoint;
  }

  return shortestDistance;
}

function hitTestCurveHandle(canvasPoint, stroke, handleRadius) {
  const start = transformBasePointToCanvas(stroke.points[0]);
  const end = transformBasePointToCanvas(stroke.points[stroke.points.length - 1]);
  const control = transformBasePointToCanvas(stroke.controlPoint);

  if (getDistanceBetweenPoints(canvasPoint, start) <= handleRadius) {
    return "curve-start";
  }

  if (getDistanceBetweenPoints(canvasPoint, end) <= handleRadius) {
    return "curve-end";
  }

  if (getDistanceBetweenPoints(canvasPoint, control) <= handleRadius + 2) {
    return "curve-control";
  }

  return null;
}

function hitTestGuidelineLine(canvasPoint) {
  if (!imageState.guidelinesVisible) {
    return null;
  }

  for (let index = imageState.guidelineStrokes.length - 1; index >= 0; index -= 1) {
    const stroke = imageState.guidelineStrokes[index];

    if (!isSelectableGuideline(stroke)) {
      continue;
    }

    const start = transformBasePointToCanvas(stroke.points[0]);
    const end = transformBasePointToCanvas(stroke.points[stroke.points.length - 1]);
    const handleRadius = Math.max(10, stroke.thickness + 8);

    if (isSelectableCurvedLine(stroke)) {
      const curveHandleType = hitTestCurveHandle(canvasPoint, stroke, handleRadius);

      if (curveHandleType) {
        return { index, editType: curveHandleType };
      }
    }

    if (
      isEditableStraightLine(stroke) &&
      getDistanceBetweenPoints(canvasPoint, start) <= handleRadius
    ) {
      return { index, editType: "start" };
    }

    if (
      isEditableStraightLine(stroke) &&
      getDistanceBetweenPoints(canvasPoint, end) <= handleRadius
    ) {
      return { index, editType: "end" };
    }

    const lineTolerance = Math.max(8, stroke.thickness + 6);

    if (
      isSelectableCurvedLine(stroke) &&
      getDistanceToCurvedGuideline(canvasPoint, stroke) <= lineTolerance
    ) {
      return { index, editType: "move" };
    }

    if (
      isEditableStraightLine(stroke) &&
      getDistanceToLineSegment(canvasPoint, start, end) <= lineTolerance
    ) {
      return { index, editType: "move" };
    }
  }

  return null;
}

function selectGuidelineLine(index) {
  imageState.selectedGuidelineIndex = index;
  updateMarkupControlAvailability();
  renderImage();
}

function startSelectedLineMove(hit, basePoint) {
  const stroke = imageState.guidelineStrokes[hit.index];
  imageState.activeLineEdit = {
    index: hit.index,
    editType: hit.editType,
    startPoint: basePoint,
    originalPoints: stroke.points.map((point) => ({ ...point })),
    originalControlPoint: stroke.controlPoint ? { ...stroke.controlPoint } : null,
  };
}

function updateCurveStartPoint(stroke, basePoint) {
  stroke.points[0] = basePoint;
}

function updateCurveEndPoint(stroke, basePoint) {
  stroke.points[stroke.points.length - 1] = basePoint;
}

function updateCurveControlPoint(stroke, basePoint) {
  stroke.controlPoint = basePoint;
}

function moveSelectedGuidelineLine(basePoint) {
  if (!imageState.activeLineEdit) {
    return;
  }

  const edit = imageState.activeLineEdit;
  const stroke = imageState.guidelineStrokes[edit.index];

  if (!isSelectableGuideline(stroke)) {
    return;
  }

  if (edit.editType === "start" && isEditableStraightLine(stroke)) {
    stroke.points[0] = basePoint;
  }

  if (edit.editType === "end" && isEditableStraightLine(stroke)) {
    stroke.points[stroke.points.length - 1] = basePoint;
  }

  if (edit.editType === "curve-start" && isSelectableCurvedLine(stroke)) {
    updateCurveStartPoint(stroke, basePoint);
  }

  if (edit.editType === "curve-end" && isSelectableCurvedLine(stroke)) {
    updateCurveEndPoint(stroke, basePoint);
  }

  if (edit.editType === "curve-control" && isSelectableCurvedLine(stroke)) {
    updateCurveControlPoint(stroke, basePoint);
  }

  if (edit.editType === "move") {
    const deltaX = basePoint.x - edit.startPoint.x;
    const deltaY = basePoint.y - edit.startPoint.y;
    stroke.points = edit.originalPoints.map((point) => ({
      x: Math.max(0, Math.min(1, point.x + deltaX)),
      y: Math.max(0, Math.min(1, point.y + deltaY)),
    }));

    if (stroke.controlPoint && edit.originalControlPoint) {
      stroke.controlPoint = {
        x: Math.max(0, Math.min(1, edit.originalControlPoint.x + deltaX)),
        y: Math.max(0, Math.min(1, edit.originalControlPoint.y + deltaY)),
      };
    }
  }

  renderImage();
}

function deleteSelectedGuidelineLine() {
  if (imageState.selectedGuidelineIndex === null) {
    return;
  }

  const stroke = imageState.guidelineStrokes[imageState.selectedGuidelineIndex];

  if (!isSelectableGuideline(stroke)) {
    return;
  }

  imageState.guidelineStrokes.splice(imageState.selectedGuidelineIndex, 1);
  imageState.selectedGuidelineIndex = null;
  imageState.activeLineEdit = null;
  updateMarkupControlAvailability();
  renderImage();
}

function startGuidelineStroke(event) {
  if (!hasLoadedImage() || !imageState.drawMode) {
    return;
  }

  if (event.button !== undefined && event.button !== 0) {
    return;
  }

  if (
    imageState.activePointerId !== null ||
    imageState.activeGuidelineStroke ||
    imageState.activeLineEdit
  ) {
    return;
  }

  event.preventDefault();
  imageState.activePointerId = event.pointerId;
  const canvasPoint = getCanvasPointerPosition(event);
  const point = transformCanvasPointToBase(canvasPoint);
  const hit = hitTestGuidelineLine(canvasPoint);

  if (hit) {
    imageState.selectedGuidelineIndex = hit.index;
    startSelectedLineMove(hit, point);
    updateMarkupControlAvailability();
    renderImage();
    return;
  }

  if (imageState.markupTool === "select") {
    imageState.selectedGuidelineIndex = null;
    imageState.activePointerId = null;
    updateMarkupControlAvailability();
    renderImage();
    return;
  }

  imageState.selectedGuidelineIndex = null;
  imageState.activeLineEdit = null;
  imageState.activeGuidelineStroke = createGuidelineStroke(point);

  if (canvas.setPointerCapture) {
    canvas.setPointerCapture(event.pointerId);
  }

  renderImage();
}

function updateGuidelineStroke(event) {
  if (imageState.activePointerId !== event.pointerId) {
    return;
  }

  if (imageState.activeLineEdit && imageState.drawMode) {
    event.preventDefault();
    moveSelectedGuidelineLine(transformCanvasPointToBase(getCanvasPointerPosition(event)));
    return;
  }

  if (!imageState.activeGuidelineStroke || !imageState.drawMode) {
    return;
  }

  event.preventDefault();
  const point = transformCanvasPointToBase(getCanvasPointerPosition(event));

  if (imageState.activeGuidelineStroke.tool === "straight") {
    imageState.activeGuidelineStroke.points[1] = point;
  } else if (imageState.activeGuidelineStroke.tool === "curved") {
    imageState.activeGuidelineStroke.points[1] = point;
    imageState.activeGuidelineStroke.controlPoint = createCurvedGuidelineControlPoint(
      imageState.activeGuidelineStroke.points[0],
      point,
    );
  } else {
    imageState.activeGuidelineStroke.points.push(point);
  }

  renderImage();
}

function finishGuidelineStroke(event) {
  if (imageState.activePointerId !== event.pointerId) {
    return;
  }

  if (imageState.activeLineEdit) {
    event.preventDefault();
    moveSelectedGuidelineLine(transformCanvasPointToBase(getCanvasPointerPosition(event)));
    imageState.activeLineEdit = null;
    imageState.activePointerId = null;
    releaseCanvasPointer(event.pointerId);
    renderImage();
    return;
  }

  if (!imageState.activeGuidelineStroke) {
    return;
  }

  event.preventDefault();
  updateGuidelineStroke(event);

  const points = imageState.activeGuidelineStroke.points;
  const start = points[0];
  const end = points[points.length - 1];
  const hasLength = getDistanceBetweenPoints(start, end) > 0.003;

  if (points.length > 1 && hasLength) {
    imageState.guidelineStrokes.push(imageState.activeGuidelineStroke);
  }

  imageState.activeGuidelineStroke = null;
  imageState.activePointerId = null;
  releaseCanvasPointer(event.pointerId);
  renderImage();
}

function undoGuidelineStroke() {
  imageState.guidelineStrokes.pop();
  imageState.selectedGuidelineIndex = null;
  resetActiveGuidelineInteraction();
  updateMarkupControlAvailability();
  renderImage();
}

function clearGuidelines() {
  imageState.guidelineStrokes = [];
  imageState.selectedGuidelineIndex = null;
  resetActiveGuidelineInteraction();
  updateMarkupControlAvailability();
  renderImage();
}

function getEffectiveImageOpacity() {
  return imageState.hideOriginalImage ? 0 : imageState.imageOpacity / 100;
}

function drawOriginalImageToContext(renderContext, width, height, baseSize = getCanvasBaseSize()) {
  renderContext.save();
  renderContext.translate(width / 2, height / 2);

  if (imageState.mirrored) {
    renderContext.scale(-1, 1);
  }

  renderContext.rotate((imageState.rotation * Math.PI) / 180);
  renderContext.drawImage(
    imageState.originalImage,
    -baseSize.width / 2,
    -baseSize.height / 2,
    baseSize.width,
    baseSize.height,
  );
  renderContext.restore();
}

function drawTransformedImage() {
  const baseSize = getCanvasBaseSize();
  const rotatedSize = getRotatedCanvasSize(baseSize.width, baseSize.height);

  if (canvas.width !== rotatedSize.width) {
    canvas.width = rotatedSize.width;
  }

  if (canvas.height !== rotatedSize.height) {
    canvas.height = rotatedSize.height;
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#f4f1eb";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const effectiveOpacity = getEffectiveImageOpacity();

  if (effectiveOpacity <= 0) {
    return;
  }

  if (imageLayerCanvas.width !== canvas.width) {
    imageLayerCanvas.width = canvas.width;
  }

  if (imageLayerCanvas.height !== canvas.height) {
    imageLayerCanvas.height = canvas.height;
  }

  imageLayerContext.clearRect(0, 0, imageLayerCanvas.width, imageLayerCanvas.height);
  drawOriginalImageToContext(imageLayerContext, imageLayerCanvas.width, imageLayerCanvas.height);
  applyImageAdjustments(imageLayerContext, imageLayerCanvas.width, imageLayerCanvas.height);
  applyShapeSimplification(imageLayerContext, imageLayerCanvas.width, imageLayerCanvas.height);

  context.save();
  context.globalAlpha = effectiveOpacity;
  context.drawImage(imageLayerCanvas, 0, 0);
  context.restore();
}

function renderImage() {
  if (!hasLoadedImage()) {
    updateEmptyStateVisibility();
    return;
  }

  drawTransformedImage();
  drawGridOverlay();
  drawGuidelinesOverlay();
  canvas.style.display = "block";
  updateEmptyStateVisibility();

  if (imageState.zoomMode === "fit") {
    fitToView();
  } else {
    applyCanvasZoom();
  }

  updateToolSectionStates();
}

function createPaletteSourceImageData() {
  const baseSize = getCanvasBaseSize();
  const sampleScale = Math.min(1, 360 / Math.max(baseSize.width, baseSize.height));
  const sampleBaseSize = {
    width: Math.max(1, Math.round(baseSize.width * sampleScale)),
    height: Math.max(1, Math.round(baseSize.height * sampleScale)),
  };
  const rotatedSize = getRotatedCanvasSize(sampleBaseSize.width, sampleBaseSize.height);
  const paletteCanvas = document.createElement("canvas");
  const paletteContext = paletteCanvas.getContext("2d");

  paletteCanvas.width = rotatedSize.width;
  paletteCanvas.height = rotatedSize.height;
  paletteContext.fillStyle = "#ffffff";
  paletteContext.fillRect(0, 0, paletteCanvas.width, paletteCanvas.height);
  drawOriginalImageToContext(
    paletteContext,
    paletteCanvas.width,
    paletteCanvas.height,
    sampleBaseSize,
  );
  applyImageAdjustments(paletteContext, paletteCanvas.width, paletteCanvas.height);
  applyShapeSimplification(paletteContext, paletteCanvas.width, paletteCanvas.height);

  return paletteContext.getImageData(0, 0, paletteCanvas.width, paletteCanvas.height);
}

function getColorDistance(colorA, colorB) {
  return Math.hypot(colorA.red - colorB.red, colorA.green - colorB.green, colorA.blue - colorB.blue);
}

function createColorBucket(red, green, blue) {
  return {
    count: 0,
    redTotal: 0,
    greenTotal: 0,
    blueTotal: 0,
    red,
    green,
    blue,
  };
}

function addColorToBucket(bucket, red, green, blue) {
  bucket.count += 1;
  bucket.redTotal += red;
  bucket.greenTotal += green;
  bucket.blueTotal += blue;
}

function getBucketColor(bucket) {
  return {
    red: Math.round(bucket.redTotal / bucket.count),
    green: Math.round(bucket.greenTotal / bucket.count),
    blue: Math.round(bucket.blueTotal / bucket.count),
    count: bucket.count,
  };
}

function extractDominantColors(colorCount) {
  if (!hasLoadedImage()) {
    setError("Upload a reference image before extracting a palette.");
    return [];
  }

  setError("");
  const imageData = createPaletteSourceImageData();
  const { width, height, data } = imageData;
  const sampleLimit = 28000;
  const stride = Math.max(1, Math.floor((width * height) / sampleLimit));
  const quantizeStep = 24;
  const buckets = new Map();

  for (let pixelIndex = 0; pixelIndex < width * height; pixelIndex += stride) {
    const dataIndex = pixelIndex * 4;
    const alpha = data[dataIndex + 3];

    if (alpha < 32) {
      continue;
    }

    const red = data[dataIndex];
    const green = data[dataIndex + 1];
    const blue = data[dataIndex + 2];
    const key = [
      Math.round(red / quantizeStep),
      Math.round(green / quantizeStep),
      Math.round(blue / quantizeStep),
    ].join("-");

    if (!buckets.has(key)) {
      buckets.set(key, createColorBucket(red, green, blue));
    }

    addColorToBucket(buckets.get(key), red, green, blue);
  }

  const candidates = Array.from(buckets.values())
    .filter((bucket) => bucket.count > 0)
    .sort((bucketA, bucketB) => bucketB.count - bucketA.count)
    .map(getBucketColor);
  const colors = [];
  const minimumDistance = colorCount > 8 ? 34 : 42;

  candidates.forEach((candidate) => {
    if (colors.length >= colorCount) {
      return;
    }

    const isTooSimilar = colors.some((color) => getColorDistance(color, candidate) < minimumDistance);

    if (!isTooSimilar) {
      colors.push(candidate);
    }
  });

  candidates.forEach((candidate) => {
    if (colors.length >= colorCount) {
      return;
    }

    if (!colors.includes(candidate)) {
      colors.push(candidate);
    }
  });

  return colors.slice(0, colorCount);
}

function rgbToHex(red, green, blue) {
  return `#${[red, green, blue]
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

function getColorLuminance({ red, green, blue }) {
  return 0.299 * red + 0.587 * green + 0.114 * blue;
}

function getColorValueLabel(color) {
  const luminance = getColorLuminance(color);

  if (luminance >= 178) {
    return "Light";
  }

  if (luminance <= 92) {
    return "Dark";
  }

  return "Midtone";
}

function getColorTemperatureLabel({ red, green, blue }) {
  const maxChannel = Math.max(red, green, blue);
  const minChannel = Math.min(red, green, blue);
  const saturation = maxChannel - minChannel;

  if (saturation < 34) {
    return "Neutral";
  }

  if (red >= blue + 18 && (red >= green || green >= blue + 24)) {
    return "Warm";
  }

  if (blue >= red + 18 || green >= red + 28) {
    return "Cool";
  }

  return "Neutral";
}

function getHueDegrees({ red, green, blue }) {
  const r = red / 255;
  const g = green / 255;
  const b = blue / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (!delta) {
    return 0;
  }

  if (max === r) {
    return ((g - b) / delta + (g < b ? 6 : 0)) * 60;
  }

  if (max === g) {
    return ((b - r) / delta + 2) * 60;
  }

  return ((r - g) / delta + 4) * 60;
}

function getColorSaturation({ red, green, blue }) {
  return Math.max(red, green, blue) - Math.min(red, green, blue);
}

function getDigitalMixSuggestion() {
  return {
    mix: "Use the sampled color directly or adjust value/saturation digitally.",
    note: "Use layers or adjustment controls for variations.",
  };
}

function getWatercolorMixSuggestion(color) {
  const hue = getHueDegrees(color);
  const saturation = getColorSaturation(color);
  const valueLabel = getColorValueLabel(color);

  if (saturation < 34) {
    return {
      mix: "Approximate starting mix: Ultramarine Blue + Burnt Umber in a diluted wash.",
      note: "Use water to lighten the wash.",
    };
  }

  if (valueLabel === "Dark") {
    return {
      mix: "Approximate starting mix: Burnt Umber + Ultramarine Blue, with Ivory Black only if needed.",
      note: "Add a tiny amount of black only if needed.",
    };
  }

  if (hue >= 35 && hue < 75) {
    return {
      mix: "Approximate starting mix: Yellow Ochre + Cadmium Yellow, diluted with water.",
      note: "Use water to lighten the wash.",
    };
  }

  if (hue < 35 || hue >= 345) {
    return {
      mix: "Approximate starting mix: Cadmium Red + Alizarin Crimson, softened with Burnt Sienna.",
      note: "Add Burnt Sienna to mute.",
    };
  }

  if (hue >= 75 && hue < 165) {
    return {
      mix: "Approximate starting mix: Phthalo Blue + Cadmium Yellow, muted with Burnt Sienna.",
      note: "Add Burnt Umber to mute.",
    };
  }

  if (hue >= 165 && hue < 255) {
    return {
      mix: "Approximate starting mix: Ultramarine Blue or Phthalo Blue in a diluted wash.",
      note: "Add Burnt Sienna to mute.",
    };
  }

  return {
    mix: "Approximate starting mix: Alizarin Crimson + Ultramarine Blue, diluted as needed.",
    note: "Use water to lighten the wash.",
  };
}

function getTraditionalMixSuggestion(color, medium) {
  const hue = getHueDegrees(color);
  const saturation = getColorSaturation(color);
  const valueLabel = getColorValueLabel(color);
  const temperatureLabel = getColorTemperatureLabel(color);
  const white = valueLabel === "Light" ? "Titanium White + " : "";

  if (medium === "watercolor") {
    return getWatercolorMixSuggestion(color);
  }

  if (saturation < 34) {
    return {
      mix: `Approximate starting mix: ${white}Ivory Black, or Ultramarine Blue + Burnt Umber for a richer gray.`,
      note: valueLabel === "Light" ? "Add white to lighten." : "Add Ultramarine Blue to cool.",
    };
  }

  if (valueLabel === "Dark") {
    return {
      mix: "Approximate starting mix: Burnt Umber + Ultramarine Blue, with Ivory Black sparingly.",
      note: "Add a tiny amount of black only if needed.",
    };
  }

  if (hue >= 35 && hue < 75) {
    return {
      mix: `Approximate starting mix: ${white}Yellow Ochre + Cadmium Yellow, with Burnt Sienna if orange/earthy.`,
      note: temperatureLabel === "Warm" ? "Add Burnt Umber to mute." : "Add Yellow Ochre to warm.",
    };
  }

  if (hue < 35 || hue >= 345) {
    return {
      mix: `Approximate starting mix: ${white}Cadmium Red + Alizarin Crimson, with Burnt Sienna to mute.`,
      note: valueLabel === "Light" ? "Add white to lighten." : "Add Burnt Umber to mute.",
    };
  }

  if (hue >= 75 && hue < 165) {
    return {
      mix: `Approximate starting mix: ${white}Phthalo Blue + Cadmium Yellow, muted with Burnt Sienna or Burnt Umber.`,
      note: "Add Burnt Umber to mute.",
    };
  }

  if (hue >= 165 && hue < 255) {
    return {
      mix: `Approximate starting mix: ${white}Ultramarine Blue or Phthalo Blue, muted with Burnt Umber.`,
      note: valueLabel === "Light" ? "Add white to lighten." : "Add Burnt Sienna to mute.",
    };
  }

  return {
    mix: `Approximate starting mix: ${white}Alizarin Crimson + Ultramarine Blue, adjusted with Burnt Umber.`,
    note: "Add Ultramarine Blue to cool.",
  };
}

function getPaintMixSuggestion(color) {
  if (imageState.paintMedium === "digital") {
    return getDigitalMixSuggestion(color);
  }

  return getTraditionalMixSuggestion(color, imageState.paintMedium);
}

function renderPaletteSwatches() {
  paletteSwatches.innerHTML = "";

  if (!imageState.paletteColors.length) {
    const emptyNote = document.createElement("p");
    emptyNote.className = "helper-note";
    emptyNote.textContent = hasLoadedImage()
      ? "Extract a palette to see mixing suggestions."
      : "Upload a reference image to extract a palette.";
    paletteSwatches.append(emptyNote);
    updateToolSectionStates();
    return;
  }

  imageState.paletteColors.forEach((color) => {
    const hex = rgbToHex(color.red, color.green, color.blue);
    const suggestion = getPaintMixSuggestion(color);
    const swatch = document.createElement("article");
    const preview = document.createElement("div");
    const details = document.createElement("div");
    const code = document.createElement("p");
    const rgb = document.createElement("p");
    const labels = document.createElement("p");
    const mix = document.createElement("div");
    const mixTitle = document.createElement("p");
    const mixText = document.createElement("p");
    const mixNote = document.createElement("p");

    swatch.className = "palette-swatch";
    preview.className = "palette-color-preview";
    preview.style.backgroundColor = hex;
    details.className = "palette-color-details";
    code.className = "palette-color-code";
    rgb.className = "palette-color-meta";
    labels.className = "palette-color-meta";
    mix.className = "palette-mix";
    mixTitle.className = "palette-mix-title";
    mixText.className = "palette-mix-text";
    mixNote.className = "palette-mix-text";

    code.textContent = hex;
    rgb.textContent = `RGB ${color.red}, ${color.green}, ${color.blue}`;
    labels.textContent = `${getColorValueLabel(color)} - ${getColorTemperatureLabel(color)}`;
    mixTitle.textContent = "Mixing Suggestion";
    mixText.textContent = suggestion.mix;
    mixNote.textContent = suggestion.note;

    mix.append(mixTitle, mixText, mixNote);
    details.append(code, rgb, labels, mix);
    swatch.append(preview, details);
    paletteSwatches.append(swatch);
  });

  updateToolSectionStates();
}

function clearPalette() {
  imageState.paletteColors = [];
  renderPaletteSwatches();
}

function updatePaletteMixSuggestions() {
  renderPaletteSwatches();
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file could not be opened as an image."));
    };

    image.src = url;
  });
}

async function handleUpload(event) {
  const [file] = event.target.files;
  setError("");

  if (!file) {
    return;
  }

  if (!isAcceptedImageFile(file)) {
    setError("Please choose a JPG, PNG, or WebP image.");
    imageUpload.value = "";
    return;
  }

  setControlsEnabled(false);

  try {
    const image = await loadImage(file);
    imageState.originalImage = image;
    imageState.fileName = file.name;
    imageState.sourceWidth = image.naturalWidth;
    imageState.sourceHeight = image.naturalHeight;

    resetAdjustments();
    renderImage();
    setControlsEnabled(true);
  } catch (error) {
    setError(error.message);
    setControlsEnabled(hasLoadedImage());
  }
}

function updateSliderState() {
  if (!hasLoadedImage()) {
    return;
  }

  imageState.brightness = Number(brightnessSlider.value);
  imageState.contrast = Number(contrastSlider.value);
  brightnessValue.textContent = String(imageState.brightness);
  contrastValue.textContent = String(imageState.contrast);
  renderImage();
}

function downloadCanvas() {
  if (!hasLoadedImage()) {
    return;
  }

  imageState.showSelectionOverlay = false;
  renderImage();

  const link = document.createElement("a");
  link.download = "artist-reference-lab-export.png";
  link.href = canvas.toDataURL("image/png");
  document.body.append(link);
  link.click();
  link.remove();

  imageState.showSelectionOverlay = true;
  renderImage();
}

function updateValueModeButtons() {
  valueModeButtons.forEach((button) => {
    const isSelected = button.dataset.valueMode === imageState.valueMode;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function updateShapeModeButtons() {
  shapeModeButtons.forEach((button) => {
    const isSelected = button.dataset.shapeMode === imageState.shapeMode;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function updateGridModeButtons() {
  gridModeButtons.forEach((button) => {
    const isSelected = button.dataset.gridMode === imageState.gridMode;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function updateGridColorButtons() {
  gridColorButtons.forEach((button) => {
    const isSelected = button.dataset.gridColor === imageState.gridColor;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function updatePaletteSizeButtons() {
  paletteSizeButtons.forEach((button) => {
    const isSelected = Number(button.dataset.paletteSize) === imageState.paletteSize;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function updateGridControlAvailability(controlsAreEnabled = hasLoadedImage()) {
  gridSizeSlider.disabled = !controlsAreEnabled || imageState.gridMode !== "square-grid";
}

function updateEnvelopeControlAvailability(controlsAreEnabled = hasLoadedImage()) {
  envelopeSimplificationSlider.disabled = !controlsAreEnabled || imageState.shapeMode !== "envelope";
}

function updateMarkupControls() {
  drawModeToggle.textContent = imageState.drawMode ? "Guideline Tool On" : "Guideline Tool Off";
  drawModeToggle.classList.toggle("is-active", imageState.drawMode);
  canvas.classList.toggle("is-drawing-enabled", imageState.drawMode);
  hideOriginalToggle.checked = imageState.hideOriginalImage;
  imageOpacitySlider.value = String(imageState.imageOpacity);
  imageOpacityValue.textContent = `${imageState.imageOpacity}%`;
  toggleGuidelinesButton.textContent = imageState.guidelinesVisible
    ? "Hide Guidelines"
    : "Show Guidelines";

  markupToolButtons.forEach((button) => {
    const isSelected = button.dataset.markupTool === imageState.markupTool;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });

  markupColorButtons.forEach((button) => {
    const isSelected = button.dataset.markupColor === imageState.markupColor;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });

  updateMarkupControlAvailability();
}

function updateMarkupControlAvailability(controlsAreEnabled = hasLoadedImage()) {
  const selectedStroke =
    imageState.selectedGuidelineIndex === null
      ? null
      : imageState.guidelineStrokes[imageState.selectedGuidelineIndex];
  deleteSelectedLineButton.disabled = !controlsAreEnabled || !isSelectableGuideline(selectedStroke);
}

imageUpload.addEventListener("change", handleUpload);

toolSectionHeaders.forEach((header) => {
  header.addEventListener("click", () => {
    const section = header.closest(".tool-section");

    if (!section) {
      return;
    }

    const sectionName = section.dataset.toolSection;
    const nextOpenState = section.classList.contains("collapsed");
    setToolSectionOpen(sectionName, nextOpenState);
    updateToolSectionStates();
  });
});

collapseAllButton.addEventListener("click", collapseAllToolSections);
expandAllButton.addEventListener("click", expandAllToolSections);
startTutorialButton.addEventListener("click", startTutorial);
helpCloseButton.addEventListener("click", closeHelp);
tutorialCloseButton.addEventListener("click", closeHelp);

tutorialBackButton.addEventListener("click", () => {
  if (activeTutorialIndex === null) {
    return;
  }

  showTutorialStep(activeTutorialIndex - 1);
});

tutorialNextButton.addEventListener("click", () => {
  if (activeTutorialIndex === null) {
    return;
  }

  if (activeTutorialIndex >= tutorialSteps.length - 1) {
    closeHelp();
    return;
  }

  showTutorialStep(activeTutorialIndex + 1);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeHelp();
  }
});

window.addEventListener("scroll", repositionActiveHelp);
window.addEventListener("resize", repositionActiveHelp);
controlPanel.addEventListener("scroll", repositionActiveHelp);
previewWrap.addEventListener("scroll", repositionActiveHelp);

zoomInButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  zoomIn();
});

zoomOutButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  zoomOut();
});

fitZoomButton.addEventListener("click", () => {
  fitToView();
});

actualSizeButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  setZoom(defaultZoomLevel);
});

window.addEventListener("resize", () => {
  if (imageState.zoomMode === "fit") {
    fitToView();
  }
});

mirrorButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  imageState.mirrored = !imageState.mirrored;
  renderImage();
});

rotateLeftButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  imageState.rotation = (imageState.rotation - 90 + 360) % 360;
  renderImage();
});

rotateRightButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  imageState.rotation = (imageState.rotation + 90) % 360;
  renderImage();
});

brightnessSlider.addEventListener("input", updateSliderState);
contrastSlider.addEventListener("input", updateSliderState);

grayscaleToggle.addEventListener("change", () => {
  if (!hasLoadedImage()) {
    return;
  }

  imageState.grayscale = grayscaleToggle.checked;
  renderImage();
});

valueModeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!hasLoadedImage()) {
      return;
    }

    imageState.valueMode = button.dataset.valueMode;
    updateValueModeButtons();
    renderImage();
  });
});

shapeModeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!hasLoadedImage()) {
      return;
    }

    imageState.shapeMode = button.dataset.shapeMode;
    updateShapeModeButtons();
    updateEnvelopeControlAvailability();
    renderImage();
  });
});

detailStrengthSlider.addEventListener("input", () => {
  imageState.detailStrength = Number(detailStrengthSlider.value);
  detailStrengthValue.textContent = String(imageState.detailStrength);

  if (!hasLoadedImage()) {
    return;
  }

  renderImage();
});

envelopeSimplificationSlider.addEventListener("input", () => {
  imageState.envelopeSimplification = Number(envelopeSimplificationSlider.value);
  envelopeSimplificationValue.textContent = String(imageState.envelopeSimplification);

  if (!hasLoadedImage()) {
    return;
  }

  renderImage();
});

gridModeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!hasLoadedImage()) {
      return;
    }

    imageState.gridMode = button.dataset.gridMode;
    updateGridModeButtons();
    updateGridControlAvailability();
    renderImage();
  });
});

gridSizeSlider.addEventListener("input", () => {
  imageState.gridSize = Number(gridSizeSlider.value);
  gridSizeValue.textContent = String(imageState.gridSize);

  if (!hasLoadedImage()) {
    return;
  }

  renderImage();
});

gridOpacitySlider.addEventListener("input", () => {
  imageState.gridOpacity = Number(gridOpacitySlider.value);
  gridOpacityValue.textContent = String(imageState.gridOpacity);

  if (!hasLoadedImage()) {
    return;
  }

  renderImage();
});

gridColorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!hasLoadedImage()) {
      return;
    }

    imageState.gridColor = button.dataset.gridColor;
    updateGridColorButtons();
    renderImage();
  });
});

paletteSizeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!hasLoadedImage()) {
      return;
    }

    imageState.paletteSize = Number(button.dataset.paletteSize);
    updatePaletteSizeButtons();
  });
});

extractPaletteButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    setError("Upload a reference image before extracting a palette.");
    return;
  }

  imageState.paletteColors = extractDominantColors(imageState.paletteSize);
  renderPaletteSwatches();
});

paintMediumSelect.addEventListener("change", () => {
  imageState.paintMedium = paintMediumSelect.value;
  updatePaletteMixSuggestions();
});

drawModeToggle.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  imageState.drawMode = !imageState.drawMode;
  resetActiveGuidelineInteraction();
  updateMarkupControls();
  renderImage();
});

markupToolButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!hasLoadedImage()) {
      return;
    }

    imageState.markupTool = button.dataset.markupTool;
    resetActiveGuidelineInteraction();
    imageState.selectedGuidelineIndex = null;
    updateMarkupControls();
    renderImage();
  });
});

markupColorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!hasLoadedImage()) {
      return;
    }

    imageState.markupColor = button.dataset.markupColor;
    updateMarkupControls();
  });
});

lineThicknessSlider.addEventListener("input", () => {
  imageState.lineThickness = Number(lineThicknessSlider.value);
  lineThicknessValue.textContent = String(imageState.lineThickness);
});

guidelineOpacitySlider.addEventListener("input", () => {
  imageState.guidelineOpacity = Number(guidelineOpacitySlider.value);
  guidelineOpacityValue.textContent = String(imageState.guidelineOpacity);
});

hideOriginalToggle.addEventListener("change", () => {
  if (!hasLoadedImage()) {
    return;
  }

  imageState.hideOriginalImage = hideOriginalToggle.checked;
  if (imageState.hideOriginalImage) {
    imageState.imageOpacityBeforeHide =
      imageState.imageOpacity > 0 ? imageState.imageOpacity : imageState.imageOpacityBeforeHide;
    imageState.imageOpacity = 0;
  } else {
    imageState.imageOpacity = imageState.imageOpacityBeforeHide || defaultImageOpacity;
  }

  updateMarkupControls();
  renderImage();
});

imageOpacitySlider.addEventListener("input", () => {
  imageState.imageOpacity = Number(imageOpacitySlider.value);
  imageState.hideOriginalImage = imageState.imageOpacity === 0;

  if (imageState.imageOpacity > 0) {
    imageState.imageOpacityBeforeHide = imageState.imageOpacity;
  }

  updateMarkupControls();
  renderImage();
});

undoGuidelineButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  undoGuidelineStroke();
});

clearGuidelinesButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  clearGuidelines();
});

toggleGuidelinesButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  imageState.guidelinesVisible = !imageState.guidelinesVisible;
  imageState.selectedGuidelineIndex = null;
  resetActiveGuidelineInteraction();
  updateMarkupControls();
  renderImage();
});

deleteSelectedLineButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  deleteSelectedGuidelineLine();
});

canvas.addEventListener("pointerdown", startGuidelineStroke);
canvas.addEventListener("pointermove", updateGuidelineStroke);
canvas.addEventListener("pointerup", finishGuidelineStroke);
canvas.addEventListener("pointerleave", finishGuidelineStroke);
canvas.addEventListener("pointercancel", finishGuidelineStroke);

resetButton.addEventListener("click", () => {
  if (!hasLoadedImage()) {
    return;
  }

  resetAdjustments();
  renderImage();
});

downloadButton.addEventListener("click", downloadCanvas);

prepareToolSectionHeaders();
prepareHelpButtons();
updateValueModeButtons();
updateShapeModeButtons();
updateGridModeButtons();
updateGridColorButtons();
updatePaletteSizeButtons();
updateGridControlAvailability();
updateMarkupControls();
renderPaletteSwatches();
updateToolSectionStates();
updateEmptyStateVisibility();
setControlsEnabled(false);
