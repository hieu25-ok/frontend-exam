// The backend sends only { errorCode }, so the text for users lives here.
const messages = {
  // 400
  INVALID_INPUT: 'Some of the values are not valid. Please check them and try again.',
  // 401
  INVALID_CREDENTIALS: 'Incorrect username or password.',
  UNAUTHENTICATED: 'Your session has ended. Please sign in again.',
  // 403
  FORBIDDEN: 'You do not have permission to do this.',
  // 404
  NOT_FOUND: 'This item or loan could not be found.',
  // 409
  UNAVAILABLE: 'This equipment is no longer available. The last unit has already been borrowed.',
  ALREADY_RETURNED: 'This loan has already been returned.',
  // 413, 415
  BODY_TOO_LARGE: 'The data you sent is too large.',
  UNSUPPORTED_MEDIA_TYPE: 'The server could not read the request. Please try again.',
  // 500
  INTERNAL_ERROR: 'The server had a problem. Please try again later.',
  // Not from the backend: set by client.js when fetch fails
  NETWORK_ERROR: 'Cannot reach the server. Check that the backend is running.',
}

export function getErrorMessage(error) {
  return messages[error.code] ?? 'Something went wrong. Please try again.'
}
