// Color de cada producto, tomado de pinol.com.mx y ajustado para que el texto se lea
// (contraste de al menos 4.5:1, revisado en productTheme.test.js).
// bg/bgDeep/onBg: bloque sólido del producto (franja del teléfono) y su texto
// accent/onAccent: botones y su ícono o texto
// glow: color vivo de la luz sobre blanco: orbes, puntos, partículas y resplandor de la ficha
//   (en fragancias finas es el dorado; un negro sobre blanco se vería como sombra sucia)
export const PRODUCT_THEMES = {
  "pinol-original": {
    bg: "#1B5E20",
    bgDeep: "#0B3D12",
    onBg: "#FFFFFF",
    accent: "#2E7D32",
    onAccent: "#FFFFFF",
    glow: "#2ECC71",
  },
  "pinol-cocina": {
    bg: "#F07F2D",
    bgDeep: "#E8691F",
    onBg: "#2B1200",
    accent: "#C2410C",
    onAccent: "#FFFFFF",
    glow: "#F07F2D",
  },
  "pinol-vidrios": {
    bg: "#1F78C1",
    bgDeep: "#0B5E9C",
    onBg: "#FFFFFF",
    accent: "#0B63A8",
    onAccent: "#FFFFFF",
    glow: "#2B8FE0",
  },
  "pinol-aromas": {
    bg: "#C93B80",
    bgDeep: "#A8296A",
    onBg: "#FFFFFF",
    accent: "#B8306F",
    onAccent: "#FFFFFF",
    glow: "#E0559A",
  },
  "pinol-aromatherapy": {
    bg: "#62C3C2",
    bgDeep: "#45B3B1",
    onBg: "#0B3B3A",
    accent: "#0F766E",
    onAccent: "#FFFFFF",
    glow: "#45B3B1",
  },
  "pinol-fragancias-finas": {
    bg: "#0A0A0A",
    bgDeep: "#3A0F22",
    onBg: "#F2D488",
    accent: "#C9A24A",
    onAccent: "#0A0A0A",
    glow: "#C9A24A",
  },
  "pinol-repelente": {
    bg: "#EF9433",
    bgDeep: "#E8821F",
    onBg: "#2B1200",
    accent: "#2E7D32",
    onAccent: "#FFFFFF",
    glow: "#EF9433",
  },
  "pinol-jabon-blanca-color": {
    bg: "#C42C80",
    bgDeep: "#A11E68",
    onBg: "#FFFFFF",
    accent: "#B02273",
    onAccent: "#FFFFFF",
    glow: "#D93A92",
  },
  "pinol-jabon-oscura-mezclilla": {
    bg: "#1F2F4F",
    bgDeep: "#0F1A30",
    onBg: "#FFFFFF",
    accent: "#7AC943",
    onAccent: "#0E1A2E",
    glow: "#4A6FB5",
  },
}
