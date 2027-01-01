/** Raised when a server wants a (new) browser sign-in. */
export class NeedsLogin extends Error {
  constructor(message = 'Sign-in needed') { super(message) }
}
