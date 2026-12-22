/**
 * Removes a matching pair of quotes around the whole value. Some environments
 * (e.g. `docker run --env-file`) pass quotes through literally, and nodemailer
 * rejects a fully quoted address. `"Name" <a@b.org>` is left untouched.
 */
export const stripQuotes = (value?: string) =>
  value?.trim().replace(/^(["'])(.*)\1$/, '$2').trim();

export const MAIL_FROM_ADDRESS = stripQuotes(
  process.env.MAIL_FROM_ADDRESS || import.meta.env.MAIL_FROM_ADDRESS
);
