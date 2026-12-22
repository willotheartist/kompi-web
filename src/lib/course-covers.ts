// Course covers: a set of Kompi artwork to pick from, or an uploaded image.
// Safe to import from client components.
import { PUBLIC_SITE_URL } from "./urls";

export type CoverId = "knot" | "portrait" | "record" | "tennis" | "move" | "style" | "camera" | "scene" | "coast";

/**
 * `object` covers are cut-out artwork on a flat colour, `photo` covers fill the frame.
 * `dark` marks covers that need white text.
 */
export const COURSE_COVERS: Record<CoverId, { label: string; kind: "object" | "photo"; bg: string; dark: boolean }> = {
  knot: { label: "Chrome", kind: "object", bg: "#224DF6", dark: true },
  portrait: { label: "Portrait", kind: "photo", bg: "#B9AFA8", dark: true },
  record: { label: "Record", kind: "object", bg: "#FFDA53", dark: false },
  tennis: { label: "Court", kind: "photo", bg: "#A01423", dark: true },
  move: { label: "Movement", kind: "photo", bg: "#8FA596", dark: true },
  style: { label: "Style", kind: "photo", bg: "#C9B496", dark: true },
  camera: { label: "Studio", kind: "object", bg: "#B5CFF9", dark: false },
  scene: { label: "Film", kind: "object", bg: "#FBE4FA", dark: false },
  coast: { label: "Coast", kind: "photo", bg: "#6F6A5C", dark: true },
};

export const COVER_IDS = Object.keys(COURSE_COVERS) as CoverId[];
export const DEFAULT_COVER: CoverId = "scene";

export const isPresetCover = (v: string): v is CoverId => Object.hasOwn(COURSE_COVERS, v);
const UPLOAD = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
export const isCourseCover = (v: string) => isPresetCover(v) || UPLOAD.test(v);

/** A stored cover, or the default when it's missing or no longer known. */
export function readCover(v: string | null | undefined): string {
  return v && (isPresetCover(v) || v.startsWith("data:image/")) ? v : DEFAULT_COVER;
}

/** The same cover as a plain image, for the product that sells the course. */
export function coverImageUrl(cover: string | null | undefined) {
  const c = readCover(cover);
  return isPresetCover(c) ? `${PUBLIC_SITE_URL}/course-art/covers/${c}.jpg` : c;
}
