export const createImage = url => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to open this image.'));
    image.src = url;
});
export default async function getCroppedImg(imageSrc, pixelCrop) {
    if (!pixelCrop || pixelCrop.width <= 0 || pixelCrop.height <= 0) throw new Error('Select a crop first.');
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    // Limit output dimensions to keep large source files manageable.
    const scale = Math.min(1, 1600 / Math.max(pixelCrop.width, pixelCrop.height));
    canvas.width = Math.max(1, Math.round(pixelCrop.width * scale));
    canvas.height = Math.max(1, Math.round(pixelCrop.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image cropping is not supported by this browser.');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Unable to create the cropped image.')), 'image/jpeg', 0.9));
}
