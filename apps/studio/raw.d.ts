// Vite's `?raw` suffix imports a file as a string.
declare module '*?raw' {
  const content: string
  export default content
}
