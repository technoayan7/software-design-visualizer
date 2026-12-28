/** Cuts a text at its marks: `code`, **bold** and *emphasis*. The marks stay on their part. */
export const MARKS = /(`[^`]+`|\*\*(?:`[^`]+`|[^*`])+\*\*|\*[^*\s][^*]*\*)/g;
