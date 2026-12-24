/** Rules for the hotline form, shared by the page and by api/contact.ts. */

export interface ContactFields {
  name: string;
  email: string;
  message: string;
}

export const limits = { name: 100, email: 254, message: 5000 };

export function validate({ name, email, message }: ContactFields) {
  const errors: Partial<Record<keyof ContactFields, string>> = {};
  if (!name.trim()) errors.name = 'Please enter your name.';
  else if (name.length > limits.name) errors.name = `Please keep your name under ${limits.name} characters.`;

  if (!email.trim()) errors.email = 'Please enter your email address.';
  else if (email.length > limits.email || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;.]{2,}$/.test(email.trim()))
    errors.email = 'Please enter a full email address, such as name@example.com.';

  if (!message.trim()) errors.message = 'Please write a message.';
  else if (message.length > limits.message) errors.message = `Please keep your message under ${limits.message} characters.`;
  return errors;
}
