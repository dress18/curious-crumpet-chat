// Placeholder replies. Swap this for a server-side AI call later; the UI only awaits a string.
const REPLIES = [
  "¡Qué rico! Pronto podré darte recetas y recomendaciones de verdad. 🍲",
  "Buena pregunta. Cuando me conecten a la IA te responderé con detalle. 🥑",
  "Anotado. Por ahora soy una demo, pero ya me imagino ese plato. 🌮",
];

export async function getBotReply(_message: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 900));
  return REPLIES[Math.floor(Math.random() * REPLIES.length)] ?? REPLIES[0]!;
}
