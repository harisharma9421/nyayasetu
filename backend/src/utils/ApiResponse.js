export class ApiResponse {
  static success(message = "OK", data = {}) {
    return {
      success: true,
      message,
      data
    };
  }

  static error(message = "Something went wrong", errorCode = "UNKNOWN_ERROR", details = []) {
    return {
      success: false,
      message,
      errorCode,
      details,
      // keep backwards-compatible field name for existing consumers
      errors: details
    };
  }
}

