/** Prepares a chosen photograph for sending. Runs in the browser. */

const longest = 3000;
const smallest = 1080;
/** The server accepts requests of up to 4.5 MB. */
const maxBytes = 4_000_000;

/**
 * Makes a JPG of at most 3000 pixels on the long side. Drawing the picture again
 * also drops the hidden data in the file, such as the place where it was taken.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  let picture: ImageBitmap;
  try {
    picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('Не можем да отворим този файл. Избери снимка във формат JPG или PNG.');
  }
  const side = Math.max(picture.width, picture.height);
  if (side < smallest) throw new Error(`Снимката е твърде малка (${picture.width} × ${picture.height}). Дългата страна трябва да е поне ${smallest} пиксела.`);
  for (const [size, quality] of [[longest, 0.92], [longest, 0.85], [2400, 0.85], [2000, 0.8]]) {
    const scale = Math.min(1, size / side);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const context = canvas.getContext('2d')!;
    // JPG has no transparency.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality));
    if (blob && blob.size <= maxBytes) return blob;
  }
  throw new Error('Снимката не може да бъде подготвена за изпращане. Опитай с по-малък файл.');
}
