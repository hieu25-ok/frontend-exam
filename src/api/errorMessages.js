const messages = {
  INVALID_CREDENTIALS: 'Incorrect username or password.',
  INVALID_INPUT: 'Please check the values you entered.',
  NETWORK_ERROR: 'Cannot reach the server. Check that the backend is running.',
}

export function getErrorMessage(error) {
  return messages[error.code] ?? 'Something went wrong. Please try again.'
}
