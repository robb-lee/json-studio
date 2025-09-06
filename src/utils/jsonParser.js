export const formatJSON = (input) => {
  try {
    const parsed = JSON.parse(input);
    return {
      success: true,
      data: parsed,
      formatted: JSON.stringify(parsed, null, 2)
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      position: extractErrorPosition(error.message)
    };
  }
};

const extractErrorPosition = (errorMessage) => {
  const match = errorMessage.match(/position (\d+)/);
  return match ? parseInt(match[1]) : null;
};

export const validateJSON = (input) => {
  try {
    JSON.parse(input);
    return { valid: true };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};