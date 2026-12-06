import "server-only";
import { readOffer } from "./offer";

export async function readPublicOffer() {
  try {
    return await readOffer();
  } catch (error) {
    console.error("Lecture des places indisponible", error instanceof Error ? error.name : "Erreur de stockage");
    return null;
  }
}
