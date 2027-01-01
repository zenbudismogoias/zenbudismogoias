// A gallery photo labelled "Entrada" is reserved for the visitor directions.
export function isEntrancePhoto(photo:{id?:string;alt:string;caption:string}) {
  return photo.id==="bundled-entrada" || /\bentrada\b/i.test(photo.alt+" "+photo.caption);
}
