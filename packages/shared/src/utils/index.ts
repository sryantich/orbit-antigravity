// Formatting utilities
export {
  formatDate,
  formatTime,
  formatDateTime,
  formatRelativeTime,
  formatNumber,
  formatCurrency,
  formatPercent,
  formatBytes,
  formatDuration,
  truncate,
  pluralize,
} from './format';

// Async utilities
export {
  retry,
  sleep,
  withTimeout,
  debounce,
  throttle,
  batch,
  allSettled,
  deferred,
  type RetryOptions,
} from './async';

// Result type for explicit error handling
export {
  ok,
  err,
  isOk,
  isErr,
  unwrap,
  unwrapOr,
  unwrapOrElse,
  map,
  mapErr,
  andThen,
  orElse,
  fromPromise,
  tryCatch,
  all,
  match,
  type Result,
  type Ok,
  type Err,
} from './result';

// Validation utilities
export {
  isEmpty,
  isValidEmail,
  isValidUrl,
  hasMinLength,
  hasMaxLength,
  isWithinLength,
  isRequired,
  isInRange,
  isPositive,
  isNonNegative,
  matchesPattern,
  isAlphanumeric,
  isValidSlug,
  validate,
  createValidator,
  isValidUUID,
  isValidCUID,
  isValidDateString,
  isValidJSON,
  isInteger,
  isSafeInteger,
  type ValidationResult,
} from './validation';

// ID generation utilities
export {
  randomString,
  nanoid,
  cuid,
  uuid,
  shortId,
  timestampId,
  prefixedId,
  extractCuidTimestamp,
  extractTimestampIdTime,
  extractIdPrefix,
  isUuidFormat,
  isCuidFormat,
  isNanoidFormat,
  isPrefixedIdFormat,
  instanceId,
  agentId,
  artifactId,
  sessionId,
  requestId,
} from './id';

// Error codes and utilities
export {
  ErrorCodes,
  ErrorMessages,
  ErrorHttpStatus,
  createError,
  createErrorWithCause,
  isAppError,
  getHttpStatus,
  getErrorMessage,
  createValidationError,
  createNotFoundError,
  createAuthError,
  type ErrorCode,
  type AppError,
} from './errors';

// Collection utilities for objects and arrays
export {
  pick,
  omit,
  clone,
  deepClone,
  isEmptyObject,
  get,
  set,
  merge,
  mapValues,
  filterObject,
  chunk,
  unique,
  uniqueBy,
  groupBy,
  partition,
  first,
  last,
  range,
  flatten,
  flattenDeep,
  zip,
  sortBy,
  countBy,
  sum,
  sumBy,
  average,
  min,
  max,
  shuffle,
  take,
  takeLast,
  compact,
} from './collections';

// Option type for handling nullable values
export {
  some,
  none,
  isSome,
  isNone,
  fromNullable,
  unwrapOption,
  unwrapOptionOr,
  unwrapOptionOrElse,
  mapOption,
  andThenOption,
  orOption,
  orElseOption,
  filterOption,
  toNullable,
  toUndefined,
  zipOption,
  allOptions,
  matchOption,
  contains,
  ifSome,
  ifNone,
  type Option,
  type Some,
  type None,
} from './option';

// URL manipulation utilities
export {
  parseUrl,
  isValidUrlString,
  getProtocol,
  getHostname,
  getPort,
  getPathname,
  getSearch,
  getHash,
  getOrigin,
  parseQueryString,
  buildQueryString,
  getQueryParam,
  getQueryParamAll,
  hasQueryParam,
  setQueryParam,
  setQueryParams,
  removeQueryParam,
  removeQueryParams,
  clearQueryParams,
  buildUrl,
  joinPath,
  joinUrl,
  encodeUrlComponent,
  decodeUrlComponent,
  encodeUrl,
  decodeUrl,
  isSameOrigin,
  isAbsoluteUrl,
  isRelativeUrl,
  normalizeUrl,
  areUrlsEqual,
  getPathSegments,
  getFilename,
  getFileExtension,
  extractUrls,
  type UrlComponents,
} from './url';

// Date and time utilities
export {
  toDate,
  now,
  today,
  tomorrow,
  yesterday,
  addMilliseconds,
  addSeconds,
  addMinutes,
  addHours,
  addDays,
  addWeeks,
  addMonths,
  addYears,
  subMilliseconds,
  subDays,
  subMonths,
  subYears,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  isSameDay,
  isSameMonth,
  isSameYear,
  isBefore,
  isAfter,
  isBetween,
  isToday,
  isPast,
  isFuture,
  isLeapYear,
  isWeekend,
  isWeekday,
  diffInMilliseconds,
  diffInSeconds,
  diffInMinutes,
  diffInHours,
  diffInDays,
  diffInWeeks,
  diffInMonths,
  diffInYears,
  getDay,
  getDayOfWeek,
  getDayOfYear,
  getWeekOfYear,
  getMonth,
  getYear,
  getDaysInMonth,
  getDaysInYear,
  eachDayOfInterval,
  minDate,
  maxDate,
  clampDate,
  getTimezoneOffset,
  toUTC,
  toISOString,
  toUnixTimestamp,
  fromUnixTimestamp,
} from './date';

// Rate limiter utilities
export {
  FixedWindowRateLimiter,
  SlidingWindowRateLimiter,
  TokenBucketRateLimiter,
  createFixedWindowLimiter,
  createSlidingWindowLimiter,
  createTokenBucketLimiter,
  withRateLimit,
  withRateLimitAsync,
  formatRateLimitHeaders,
  parseRateLimit,
  type RateLimiterOptions,
  type RateLimitResult,
  type RateLimiterState,
  type TokenBucketOptions,
} from './rate-limiter';

// Circuit breaker utilities
export {
  CircuitBreaker,
  CircuitBreakerRegistry,
  CircuitOpenError,
  CircuitTimeoutError,
  createCircuitBreaker,
  createCircuitBreakerRegistry,
  withCircuitBreaker,
  withCircuitBreakerSync,
  isCircuitOpenError,
  isCircuitTimeoutError,
  excludeErrors,
  httpStatusFailure,
  type CircuitState,
  type CircuitBreakerOptions,
  type CircuitBreakerStats,
} from './circuit-breaker';

// Retry policy utilities
export {
  RetryPolicy,
  RetryExhaustedError,
  RetryTimeoutError,
  createRetryPolicy,
  createExponentialBackoff,
  createExponentialBackoffWithJitter,
  createFixedRetry,
  createLinearBackoff,
  withRetryPolicy,
  withExponentialBackoff,
  fixedBackoff,
  linearBackoff,
  exponentialBackoff,
  fibonacciBackoff,
  applyJitter,
  applyFullJitter,
  applyEqualJitter,
  applyDecorrelatedJitter,
  calculateDelay,
  isRetryExhaustedError,
  isRetryTimeoutError,
  retryableHttpStatuses,
  retryableErrors,
  nonRetryableErrors,
  allRetryable,
  anyRetryable,
  limitedRetries,
  type BackoffStrategy,
  type RetryPolicyOptions,
  type RetryResult,
  type RetryAttempt,
} from './retry-policy';

// Concurrency utilities
export {
  Semaphore,
  Mutex,
  ReadWriteLock,
  Barrier,
  CountDownLatch,
  Pool,
  TimeoutError,
  SemaphoreAcquireError,
  createSemaphore,
  createMutex,
  createReadWriteLock,
  createBarrier,
  createCountDownLatch,
  createPool,
  mapWithConcurrency,
  sequence,
  rateLimit,
  type SemaphoreOptions,
  type SemaphoreStats,
  type MutexOptions,
  type PoolOptions,
} from './concurrency';

// Stream utilities
export {
  fromArray,
  fromPromise as fromPromiseStream,
  interval,
  fromEventPattern,
  empty as emptyStream,
  throwError as throwErrorStream,
  range as streamRange,
  map as mapStream,
  filter as filterStream,
  take as takeStream,
  skip as skipStream,
  takeWhile,
  skipWhile,
  flatten as flattenStream,
  flatMap as flatMapStream,
  chunk as chunkStream,
  buffer as bufferStream,
  delay as delayStream,
  throttle as throttleStream,
  debounce as debounceStream,
  distinct,
  unique as uniqueStream,
  tap as tapStream,
  scan as scanStream,
  zip as zipStream,
  concat as concatStream,
  merge as mergeStream,
  collect,
  reduce as reduceStream,
  first as firstStream,
  last as lastStream,
  count as countStream,
  some as someStream,
  every as everyStream,
  find as findStream,
  findIndex as findIndexStream,
  forEach as forEachStream,
  join as joinStream,
  isAsyncIterable,
  isIterable,
  toAsyncIterable,
  tee,
  pipeline,
  StreamAbortedError,
  StreamTimeoutError,
  type AsyncIterableInput,
  type StreamOptions,
  type BufferedStreamOptions,
  type ChunkOptions,
} from './stream';

// Task queue utilities
export {
  TaskQueue,
  createTaskQueue,
  createFifoQueue,
  createPriorityTaskQueue,
  parallel,
  rateLimitedMap,
  retryWithBackoff,
  type Task,
  type TaskStatus,
  type TaskPriority,
  type QueueOptions,
  type TaskOptions,
  type QueueStats,
  type TaskHandler,
  type QueueEventType,
  type QueueEvent,
} from './queue';

// Hash and fingerprint utilities
export {
  djb2,
  fnv1a,
  murmur3,
  toHex,
  stringToHex,
  hexToString,
  serialize,
  fingerprint,
  strongFingerprint,
  fingerprintEquals,
  contentHash,
  contentKey,
  fileContentHash,
  checksum,
  xorChecksum,
  luhn,
  validateLuhn,
  randomHash,
  combineHashes,
  isValidHash,
  normalizeHash,
  hashEquals,
  structureFingerprint,
  sameStructure,
  type HashAlgorithm,
  type HashOptions,
  type FingerprintOptions,
} from './hash';

// Base64 encoding utilities
export {
  encode as base64Encode,
  decode as base64Decode,
  encodeUrlSafe,
  decodeUrlSafe,
  encodeBytes,
  decodeBytes,
  encodeBytesUrlSafe,
  decodeBytesUrlSafe,
  encodeJson,
  decodeJson,
  encodeJsonUrlSafe,
  decodeJsonUrlSafe,
  isValidBase64,
  isValidUrlSafeBase64,
  tryDecode as tryBase64Decode,
  tryDecodeUrlSafe,
  decodeJwtPayload,
  decodeJwtHeader,
  isJwtExpired,
  toDataUri,
  bytesToDataUri,
  parseDataUri,
  parseDataUriToBytes,
} from './base64';

// Assertion utilities
export {
  assert,
  assertDefined,
  assertNotNull,
  assertNotUndefined,
  assertNever,
  unreachable,
  assertString,
  assertNumber,
  assertFiniteNumber,
  assertInteger,
  assertBoolean,
  assertFunction,
  assertObject,
  assertArray,
  assertInRange,
  assertPositive,
  assertNonNegative,
  assertNonEmptyString,
  assertNonEmptyArray,
  assertMatches,
  assertHasProperty,
  invariant,
  precondition,
  postcondition,
  check,
  isDefined,
  isNullish,
  isAssertionError,
  withAssertions,
  createTypeAssertion,
  type AssertionError,
} from './assert';

// Functional programming utilities
export {
  pipe,
  flow,
  compose,
  curry2,
  curry3,
  curry4,
  curry,
  partial,
  partialRight,
  identity,
  constant,
  always,
  not as notPredicate,
  and as andPredicates,
  or as orPredicates,
  noop,
  flip,
  apply as applyFn,
  tap as tapFn,
  trace,
  when,
  unless,
  ifElse,
  cond,
  memoize as memoizeFn,
  memoizeBy,
  memoizeWithSize,
  once,
  times as callTimes,
  after,
  before,
  prop,
  path as pathFn,
  assoc,
  dissoc,
  equals as equalsFn,
  gt,
  gte,
  lt,
  lte,
  between as betweenFn,
  pipeAsync,
  flowAsync,
  tapAsync,
  compareBy,
  reverseComparator,
  combineComparators,
  type Fn,
  type UnaryFn,
  type Predicate,
  type Mapper,
  type Reducer,
  type Comparator,
} from './functional';

// JSON Pointer and path utilities
export {
  escapeToken,
  unescapeToken,
  parsePointer,
  compilePointer,
  getPointer,
  hasPointer,
  setPointer,
  removePointer,
  parseDotPath,
  getPath as getJsonPath,
  getPathOr as getJsonPathOr,
  setPath as setJsonPath,
  updatePath as updateJsonPath,
  removePath as removeJsonPath,
  hasPath as hasJsonPath,
  flatten as flattenObject,
  unflatten as unflattenObject,
  applyPatch,
  applyPatches,
  createPatch,
  getAllPaths,
  getParentPointer,
  getLastToken,
  joinPointers,
  isChildPointer,
  type JsonValue,
  type JsonObject,
  type PatchOperation,
} from './json-pointer';

// Type coercion utilities
export {
  toString as coerceToString,
  toStringOrUndefined,
  toStringOr,
  toNumber as coerceToNumber,
  toNumberOrUndefined,
  toNumberOr,
  toInteger,
  toIntegerOrUndefined,
  toIntegerOr,
  toPositive,
  toNonNegative,
  toFinite,
  toBoolean as coerceToBoolean,
  parseBooleanStrict,
  toBooleanOr,
  toArray as coerceToArray,
  toStringArray,
  toNumberArray,
  toDate as coerceToDate,
  toDateOrUndefined,
  toDateOr,
  toUnixTimestamp as coerceToUnixTimestamp,
  toObject as coerceToObject,
  toObjectOr,
  parseJson as parseJsonSafe,
  parseJsonOr,
  toJson,
  toEnum,
  toEnumOr,
  toUrl as coerceToUrl,
  toRegExp,
  isNullish as isNullishValue,
  isValidNumber,
  isValidDate,
  isPlainObject,
  isEmptyString,
  isEmptyArray,
  isEmptyObject as isEmptyObjectValue,
} from './coerce';

// Schema validation utilities
export {
  string as schemaString,
  number as schemaNumber,
  integer as schemaInteger,
  boolean as schemaBoolean,
  array as schemaArray,
  object as schemaObject,
  enumOf,
  literal,
  optional as schemaOptional,
  nullable as schemaNullable,
  withDefault as schemaWithDefault,
  validate as validateSchema,
  validateOrThrow,
  isValid as isSchemaValid,
  applyDefaults as applySchemaDefaults,
  stripUnknown,
  formatErrors,
  getFirstError,
  email as schemaEmail,
  url as schemaUrl,
  uuid as schemaUuid,
  dateString as schemaDateString,
  nonEmptyString as schemaNonEmptyString,
  positiveInteger as schemaPositiveInteger,
  nonNegativeInteger as schemaNonNegativeInteger,
  oneOf,
  allOf,
  when as schemaWhen,
  type SchemaType,
  type ValidationError,
  type ValidationResult,
  type SchemaDefinition,
  type Schema,
} from './schema';

// Sorted array and binary search utilities
export {
  ascending,
  descending,
  stringAscending,
  stringAscendingIgnoreCase,
  compareBy as compareByKey,
  reverseComparator as reverseSortOrder,
  chainComparators,
  binarySearch,
  binarySearchBy,
  lowerBound,
  upperBound,
  equalRange,
  countEqual,
  isSorted,
  isStrictlySorted,
  sortedInsert,
  sortedInsertUnique,
  sortedRemove,
  sortedRemoveAll,
  sortedContains,
  sortedUnique,
  sortedMerge,
  sortedUnion,
  sortedIntersection,
  sortedDifference,
  sortedSymmetricDifference,
  sortedIsSubset,
  sortedEquals,
  sortedRange,
  sortedRangeCount,
  sortedNearest,
  SortedArray,
  createSortedArray,
  type Comparator as SortComparator,
  type KeyExtractor,
} from './sorted';

// Deep diff utilities
export {
  deepEqual,
  shallowEqual,
  diff as deepDiff,
  getChanges,
  hasDifferences,
  diffSummary,
  applyDiff,
  reverseDiff,
  formatDiff,
  filterDiff,
  filterDiffByPath,
  getChangedPaths,
  hasPathChanged,
  merge3Way,
  type DiffType,
  type DiffResult,
  type DiffOptions,
  type MergeConflict,
} from './diff';

// Color manipulation utilities
export {
  hexToRgb,
  hexToRgba,
  parseRgb,
  parseHsl,
  parseColor,
  rgbToHex,
  rgbaToHex,
  toRgbString,
  toRgbaString,
  toHslString,
  toHslaString,
  rgbToHsl,
  hslToRgb,
  lighten,
  darken,
  saturate,
  desaturate,
  adjustHue,
  setAlpha,
  mix,
  invert,
  grayscale,
  complement,
  luminance,
  contrast,
  isDark,
  isLight,
  readableTextColor,
  meetsContrastAA,
  meetsContrastAAA,
  analogous,
  triadic,
  tetradic,
  shades,
  tints,
  isValidColor,
  type RGB,
  type RGBA,
  type HSL,
  type HSLA,
} from './color';

// State machine utilities
export {
  createStateMachine,
  StateMachineBuilder,
  stateMachine,
  canTransition,
  findTransitionPath,
  getReachableStates,
  isTerminalState,
  getTerminalStates,
  toMermaidDiagram,
  toDotGraph,
  type StateTransition,
  type StateMachineConfig,
  type StateMachineInstance,
} from './state-machine';

// Event emitter utilities
export {
  EventEmitter,
  createEventEmitter,
  EventBus,
  createEventBus,
  Subject,
  BehaviorSubject,
  ReplaySubject,
  createSubject,
  createBehaviorSubject,
  createReplaySubject,
  waitForEvent,
  eventIterator,
  type EventHandler,
  type UnsubscribeFn,
  type EventEmitterOptions,
} from './events';

// Caching utilities
export {
  Cache,
  createCache,
  memoize,
  memoizeAsync,
  memoizeMulti,
  LRUCache,
  createLRUCache,
  TTLMap,
  createTTLMap,
  type CacheOptions,
  type CacheEntry,
  type CacheStats,
} from './cache';

// Environment configuration utilities
export {
  parseString,
  parseInt,
  parseFloat,
  parseBoolean,
  parseJson,
  parseList,
  parseUrl as parseEnvUrl,
  createEnumParser,
  createRegexParser,
  createRangeValidator,
  createMinLengthValidator,
  createMaxLengthValidator,
  createPatternValidator,
  getEnvValue,
  isEnv,
  isDevelopment,
  isProduction,
  isTest,
  requireEnv,
  getEnv,
  getEnvOptional,
  requireEnvInt,
  getEnvInt,
  requireEnvBool,
  getEnvBool,
  requireEnvUrl,
  getEnvList,
  getEnvParsed,
  requireEnvParsed,
  validateEnv,
  formatEnvErrors,
  validateEnvOrThrow,
  envString,
  envStringOptional,
  envInt,
  envIntOptional,
  envBool,
  envBoolOptional,
  envUrl,
  envUrlOptional,
  envEnum,
  envEnumOptional,
  type EnvError,
  type EnvParser,
  type EnvOptions,
  type EnvSchema,
  type EnvValues,
} from './env';

// HTTP client utilities
export {
  HttpClient,
  createHttpClient,
  httpRequest,
  get as httpGet,
  post as httpPost,
  put as httpPut,
  del as httpDelete,
  createHttpError,
  isHttpError,
  getHttpErrorMessage,
  buildHeaders,
  serializeBody,
  parseHeaders,
  buildUrl as buildHttpUrl,
  addQueryParams,
  createTimeoutController,
  type HttpMethod,
  type HttpRequestOptions,
  type HttpResponse,
  type HttpError,
  type HttpErrorCode,
  type HttpClientOptions,
} from './http';

// Logger utilities
export {
  Logger,
  createLogger,
  createJsonLogger,
  createPrettyLogger,
  createSilentLogger,
  defaultTimestamp,
  formatJson,
  formatPretty,
  consoleOutput,
  silentOutput,
  extractErrorInfo,
  parseLogLevel,
  getLogLevelFromEnv,
  redactSensitive,
  createRequestContext,
  type LogLevel,
  type LogContext,
  type LogEntry,
  type ErrorInfo,
  type LoggerOptions,
  type LogFormatters,
  type LogOutput,
} from './logger';

// Math utilities
export {
  clamp,
  round,
  floor,
  ceil,
  truncateDecimals,
  randomInt,
  randomFloat,
  randomBool,
  randomPick,
  randomSample,
  lerp,
  inverseLerp,
  mapRange,
  percentage,
  fromPercentage,
  percentageChange,
  mean,
  median,
  mode,
  variance,
  standardDeviation,
  inRange,
  approximatelyEqual,
  isPowerOfTwo,
  isEven,
  isOdd,
  isWholeNumber,
  sign,
  gcd,
  lcm,
  factorial,
  fibonacci,
  degreesToRadians,
  radiansToDegrees,
  distance,
  manhattanDistance,
} from './math';

// String manipulation utilities
export {
  capitalize,
  uncapitalize,
  camelCase,
  pascalCase,
  kebabCase,
  snakeCase,
  constantCase,
  titleCase,
  sentenceCase,
  padStart,
  padEnd,
  trim,
  trimStart,
  trimEnd,
  normalizeWhitespace,
  repeat,
  reverse,
  countOccurrences,
  replaceAll,
  startsWith,
  endsWith,
  includes,
  isBlank,
  isNotBlank,
  isAscii,
  isDigits,
  isAlpha,
  words,
  initials,
  head,
  tail,
  between,
  slugify,
  sanitizeFilename,
  template,
  escapeHtml,
  unescapeHtml,
  escapeRegExp,
  equalsIgnoreCase,
  naturalCompare,
  levenshteinDistance,
  similarity,
} from './string';

// Pagination utilities
export {
  normalizePaginationParams,
  calculateOffset,
  calculateTotalPages,
  createPaginatedResult,
  createEmptyPaginatedResult,
  paginateArray,
  normalizeCursorParams,
  encodeCursor,
  decodeCursor,
  createCursorPaginatedResult,
  getPageNumbers,
  getItemRange,
  formatItemRange,
  parsePaginationFromQuery,
  buildPaginationQuery,
  parseCursorFromQuery,
  type PaginationParams,
  type PaginatedResult,
  type CursorPaginationParams,
  type CursorPaginatedResult,
} from './pagination';

// Type guards for runtime type checking

import {
  InstanceStatus,
  AgentStatus,
  ArtifactType,
  ArtifactStatus,
  type Instance,
  type Agent,
  type Artifact,
  type PlanContent,
  type DiffContent,
  type ScreenshotContent,
  type LogContent,
} from '../types';

// Status type guards
export function isInstanceStatus(value: string): value is InstanceStatus {
  return Object.values(InstanceStatus).includes(value as InstanceStatus);
}

export function isAgentStatus(value: string): value is AgentStatus {
  return Object.values(AgentStatus).includes(value as AgentStatus);
}

export function isArtifactType(value: string): value is ArtifactType {
  return Object.values(ArtifactType).includes(value as ArtifactType);
}

export function isArtifactStatus(value: string): value is ArtifactStatus {
  return Object.values(ArtifactStatus).includes(value as ArtifactStatus);
}

// Entity type guards
export function isInstance(obj: unknown): obj is Instance {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'name' in obj &&
    'status' in obj &&
    isInstanceStatus((obj as Instance).status)
  );
}

export function isAgent(obj: unknown): obj is Agent {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'name' in obj &&
    'prompt' in obj &&
    'status' in obj &&
    isAgentStatus((obj as Agent).status)
  );
}

export function isArtifact(obj: unknown): obj is Artifact {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'type' in obj &&
    'content' in obj &&
    'status' in obj &&
    isArtifactType((obj as Artifact).type)
  );
}

// Artifact content type guards
export function isPlanContent(content: unknown): content is PlanContent {
  return (
    typeof content === 'object' &&
    content !== null &&
    'title' in content &&
    'steps' in content &&
    Array.isArray((content as PlanContent).steps)
  );
}

export function isDiffContent(content: unknown): content is DiffContent {
  return (
    typeof content === 'object' &&
    content !== null &&
    'filePath' in content &&
    'hunks' in content &&
    'additions' in content &&
    'deletions' in content
  );
}

export function isScreenshotContent(content: unknown): content is ScreenshotContent {
  return (
    typeof content === 'object' && content !== null && 'url' in content && 'viewport' in content
  );
}

export function isLogContent(content: unknown): content is LogContent {
  return (
    typeof content === 'object' &&
    content !== null &&
    'entries' in content &&
    Array.isArray((content as LogContent).entries)
  );
}

// Status helpers
export function isTerminalAgentStatus(status: AgentStatus): boolean {
  return status === AgentStatus.COMPLETED || status === AgentStatus.FAILED;
}

export function isActiveAgentStatus(status: AgentStatus): boolean {
  return (
    status === AgentStatus.PENDING ||
    status === AgentStatus.RUNNING ||
    status === AgentStatus.AWAITING_APPROVAL
  );
}

export function isTerminalInstanceStatus(status: InstanceStatus): boolean {
  return status === InstanceStatus.STOPPED || status === InstanceStatus.ERROR;
}

// Display helpers
export function getStatusColor(status: InstanceStatus | AgentStatus | ArtifactStatus): string {
  const colors: Record<string, string> = {
    PROVISIONING: 'yellow',
    RUNNING: 'green',
    STOPPED: 'gray',
    ERROR: 'red',
    PENDING: 'blue',
    AWAITING_APPROVAL: 'orange',
    COMPLETED: 'green',
    FAILED: 'red',
    APPROVED: 'green',
    REJECTED: 'red',
  };
  return colors[status] || 'gray';
}

export function getStatusLabel(status: InstanceStatus | AgentStatus | ArtifactStatus): string {
  const labels: Record<string, string> = {
    PROVISIONING: 'Provisioning',
    RUNNING: 'Running',
    STOPPED: 'Stopped',
    ERROR: 'Error',
    PENDING: 'Pending',
    AWAITING_APPROVAL: 'Awaiting Approval',
    COMPLETED: 'Completed',
    FAILED: 'Failed',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
  };
  return labels[status] || status;
}
