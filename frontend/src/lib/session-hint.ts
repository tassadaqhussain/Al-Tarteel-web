/**
 * The session cookies (`qp_access`, `qp_refresh`) are HttpOnly, so page scripts
 * cannot tell whether anyone is signed in. The proxy can, and mirrors their
 * presence into this readable flag. It only saves needless API calls and
 * carries no authority: the API still checks the real cookies.
 */
export const SESSION_HINT_COOKIE = 'qp_signed_in';
export const SESSION_COOKIES = ['qp_access', 'qp_refresh'] as const;

export function hasSessionHint(): boolean {
  return document.cookie.split('; ').includes(`${SESSION_HINT_COOKIE}=1`);
}
