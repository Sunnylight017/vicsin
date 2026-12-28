/** Marks the name in a heading that is set in capitals, so that it stays in small letters. For set:html. */
export const small = (text: string) => text.replaceAll('vicsin', '<span class="vicsin">vicsin</span>');
