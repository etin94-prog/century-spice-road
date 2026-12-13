const cache = new Map();

export function secondArt(element, path, variable = '--component-art', ready = 'component-painted') {
  let image = cache.get(path);
  if (!image) {
    image = new Image();
    image.src = 'art/components/second/' + path + '.webp';
    cache.set(path, image);
  }
  const paint = () => {
    if (!image.naturalWidth) return;
    element.style.setProperty(variable, 'url("' + image.src + '")');
    element.classList.add(ready);
    globalThis.tableSurface?.(element,image,path,variable);
  };
  if (image.complete) paint();
  else image.addEventListener('load', paint, { once: true });
}

