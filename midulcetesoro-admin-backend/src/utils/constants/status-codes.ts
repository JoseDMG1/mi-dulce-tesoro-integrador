export abstract class StatusCodes {
  static readonly OPERATION_SUCCESSFULL = 200
  static readonly RESOURCE_CREATED = 201
  static readonly BAD_REQUEST = 400
  static readonly UNAUTHORIZED_ERROR = 401
  static readonly NOT_FOUND = 404
  static readonly PROCESS_ERROR = 422
  static readonly UNCONTROLLER_ERROR = 500
  static readonly SERVICE_NOT_AVAILABLE = 503
}
