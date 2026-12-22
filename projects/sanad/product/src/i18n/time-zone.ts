// Shared default time zone; kept in its own pure module so server-only test
// setup and database code can import it without pulling in next-intl/server.
export const DEFAULT_TIME_ZONE = 'Asia/Amman';
