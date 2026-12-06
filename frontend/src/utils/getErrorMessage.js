// turns an axios error into text that can be shown on the screen
function getErrorMessage(error) {
  if (!error.response) {
    return 'Cannot reach the server. Please try again';
  }

  const data = error.response.data;

  if (data && data.errors && data.errors.length > 0) {
    return data.errors.map(function (e) {
      return e.message;
    }).join('. ');
  }

  if (data && data.message) {
    return data.message;
  }

  return 'Something went wrong';
}

export default getErrorMessage;