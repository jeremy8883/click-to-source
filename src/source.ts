// Where a JSX tag was written, as the JSX transform reports it.
export interface Source {
  fileName: string
  lineNumber: number
  columnNumber: number
}

declare global {
  var __clickToSourceLocations: WeakMap<object, Source> | undefined
}
