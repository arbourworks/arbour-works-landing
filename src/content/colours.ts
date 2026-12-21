/**
 * The brand colours, for the files that set them outside a page: the browser's
 * theme colour, the web app manifest and the share card. globals.css holds the
 * same tokens for the page. These files are read where no stylesheet is
 * loaded, so they cannot take the colours from CSS.
 */
export const COLOUR = { ink: "#101010", ivory: "#f8f5ef", lemon: "#f4f000" } as const;
