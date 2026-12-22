/** GitHub Pages sirve la web dentro de /nombre-del-repositorio: los archivos de /public necesitan ese prefijo. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
