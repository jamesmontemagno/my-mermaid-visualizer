export function contrastRatio(a, b) {
  const luminance = (hex) => {
    const raw = hex.replace("#", "");
    const expanded = raw.length === 3 ? [...raw].map((c) => c + c).join("") : raw;
    const channels = [0, 2, 4].map((offset) => {
      const value = Number.parseInt(expanded.slice(offset, offset + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

export function textColorFor(hex) {
  return contrastRatio(hex, "#000000") >= contrastRatio(hex, "#ffffff")
    ? "#000000"
    : "#ffffff";
}

export function diagramBackground(settings) {
  const mode = settings.backgroundMode || "custom";
  if (mode === "custom") return settings.backgroundColor;
  const light = mode === "light" || (mode === "match" && settings.uiTheme === "light");
  return light ? "#ffffff" : "#0b1120";
}

export function adjustColor(hex, amount) {
  const normalized = hex.replace("#", "");
  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map((s) => s + s)
          .join("")
      : normalized;

  const channels = [
    Number.parseInt(expanded.slice(0, 2), 16),
    Number.parseInt(expanded.slice(2, 4), 16),
    Number.parseInt(expanded.slice(4, 6), 16),
  ].map((c) => Math.max(0, Math.min(255, Math.round(c + amount))));

  return `#${channels.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

export function buildThemeVariables(settings) {
  const primary = settings.primaryColor;
  const primaryTextColor = textColorFor(primary);
  const background = diagramBackground(settings);
  const foreground = textColorFor(background);
  return {
    primaryColor: primary,
    primaryTextColor,
    primaryBorderColor: primaryTextColor,
    secondaryColor: primary,
    secondaryTextColor: primaryTextColor,
    secondaryBorderColor: primaryTextColor,
    tertiaryColor: background,
    tertiaryTextColor: foreground,
    lineColor: foreground,
    textColor: foreground,
    background,
    mainBkg: primary,
    clusterBkg: background,
    clusterBorder: foreground,
    nodeBorder: primaryTextColor,
    edgeLabelBackground: background,
    actorBkg: primary,
    actorBorder: primaryTextColor,
    actorTextColor: primaryTextColor,
    actorLineColor: foreground,
    signalColor: foreground,
    signalTextColor: foreground,
    labelBoxBkgColor: primary,
    labelBoxBorderColor: primaryTextColor,
    labelTextColor: primaryTextColor,
    loopTextColor: foreground,
    noteBkgColor: primary,
    noteBorderColor: primaryTextColor,
    noteTextColor: primaryTextColor,
    activationBkgColor: primary,
    activationBorderColor: primaryTextColor,
    fontSize: `${settings.fontSize}px`,
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
  };
}
