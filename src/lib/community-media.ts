// A gallery photo labelled "Entrada" is reserved for the visitor directions.
export function isEntrancePhoto(photo:{alt:string;caption:string}) {
  return /\bentrada\b/i.test(photo.alt+" "+photo.caption);
}
